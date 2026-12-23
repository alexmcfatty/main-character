// Stay Delusional: Strava webhook + push notifications (Supabase Edge Function "strava-hook").
// Paste this whole file into Supabase → Edge Functions → new function "strava-hook", then Deploy.
// Turn "Verify JWT" OFF for this one: Strava calls it directly and can't send a Supabase token. It checks callers itself.
//
// Secrets it needs (Edge Functions → Secrets):
//   STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET   (already there for the "strava" function)
//   STRAVA_VERIFY_TOKEN                      any long random word you make up; Strava echoes it back once at setup
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY      from tools/vapid-keys.html (the private one only ever goes here)
//   VAPID_SUBJECT (optional)                 the site's address; leave it out to use https://alexmcfatty.github.io/main-character/ (no email needed)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// What calls it:
//   GET  ?hub.mode=subscribe&hub.verify_token=…&hub.challenge=…   Strava checking the webhook once, at setup
//   POST {object_type:'activity', aspect_type:'create', owner_id, object_id, …}   Strava: a new activity
//   POST {action:'setup'} with a signed-in person's token   register this webhook with Strava (once per app)
//   POST {action:'test'}  with a signed-in person's token   send yourself a test notification
// Fake Strava events can't do anything: the activity is always fetched from Strava with the owner's own token.

import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const env = (k: string) => Deno.env.get(k) ?? '';
const CLIENT_ID = env('STRAVA_CLIENT_ID'), CLIENT_SECRET = env('STRAVA_CLIENT_SECRET'), VERIFY = env('STRAVA_VERIFY_TOKEN');
const VAPID_PUB = env('VAPID_PUBLIC_KEY'), VAPID_PRIV = env('VAPID_PRIVATE_KEY'), VAPID_SUB = env('VAPID_SUBJECT') || 'https://alexmcfatty.github.io/main-character/';
const SUPABASE_URL = env('SUPABASE_URL'), SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY');
const STRAVA = 'https://www.strava.com';
const HOOK_URL = `${SUPABASE_URL}/functions/v1/strava-hook`;
const ALLOWED_ORIGINS = ['https://staydelusional.app', 'https://www.staydelusional.app', 'https://alexmcfatty.github.io'];
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
if (VAPID_PUB && VAPID_PRIV) webpush.setVapidDetails(VAPID_SUB, VAPID_PUB, VAPID_PRIV);

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('Origin') ?? '';
  const ok = ALLOWED_ORIGINS.includes(o) || LOCAL.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
  };
}
const json = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

type Link = { user_id: string; access_token: string; refresh_token: string; expires_at: number };

async function freshToken(link: Link): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (link.expires_at > now + 120) return link.access_token;
  const r = await fetch(`${STRAVA}/oauth/token`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: link.refresh_token }),
  });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || !t.access_token) throw new Error('refresh failed');
  await admin.from('strava_links').update({ access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at, updated_at: new Date().toISOString() }).eq('user_id', link.user_id);
  return t.access_token;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
function describe(a: Record<string, unknown>): string {
  const km = (Number(a.distance) || 0) / 1000, mv = Number(a.moving_time) || 0, sport = String(a.sport_type || a.type || 'Activity');
  const kind = /run/i.test(sport) ? 'run' : /ride|bike|cycl/i.test(sport) ? 'ride' : /swim/i.test(sport) ? 'swim' : /walk|hike/i.test(sport) ? 'walk' : sport.toLowerCase();
  const head = km >= 0.1 ? `${km.toFixed(km < 10 ? 2 : 1).replace(/\.?0+$/, '')} km ${kind}` : kind;
  return mv ? `${head} · ${mmss(mv)}` : head;
}

async function pushTo(uid: string, payload: Record<string, unknown>): Promise<number> {
  if (!VAPID_PUB || !VAPID_PRIV) throw new Error('VAPID keys are not set');
  const { data } = await admin.from('push_subs').select('endpoint,p256dh,auth').eq('user_id', uid);
  let sent = 0;
  for (const s of data ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 6 * 3600, urgency: 'normal' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from('push_subs').delete().eq('endpoint', s.endpoint); // the phone turned it off
      else console.warn('push failed', code);
    }
  }
  return sent;
}

async function onActivity(ev: Record<string, unknown>) {
  if (ev.object_type !== 'activity' || ev.aspect_type !== 'create') return;
  const { data: link } = await admin.from('strava_links').select('user_id,access_token,refresh_token,expires_at').eq('athlete_id', Number(ev.owner_id)).maybeSingle();
  if (!link) return;
  const tok = await freshToken(link as Link);
  const r = await fetch(`${STRAVA}/api/v3/activities/${Number(ev.object_id)}`, { headers: { Authorization: `Bearer ${tok}` } });
  if (!r.ok) return;                       // not this athlete's activity, deleted, or private to them
  const a = await r.json();
  const uid = (link as Link).user_id;
  // tell the reminders job today's session is covered, so it won't nag "log your workout"
  const { data: plan } = await admin.from('push_plan').select('days,prefs').eq('user_id', uid).maybeSingle();
  const day = String(a.start_date_local || '').slice(0, 10);
  if (plan && /^\d{4}-\d\d-\d\d$/.test(day)) {
    const days = (plan.days && typeof plan.days === 'object') ? plan.days as Record<string, Record<string, unknown>> : {};
    days[day] = { ...(days[day] || {}), done: true };
    await admin.from('push_plan').update({ days }).eq('user_id', uid);
  }
  if (plan && plan.prefs && (plan.prefs as Record<string, unknown>).strava === false) return;
  await pushTo(uid, {
    title: 'Activity synced from Strava',
    body: `${describe(a)}. Open Stay Delusional and post a photo to bank it.`,
    tag: 'strava-' + a.id, url: './#hq',
  });
}

async function userFrom(req: Request): Promise<string | null> {
  const t = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  const { data } = await admin.auth.getUser(t);
  return data?.user?.id ?? null;
}

async function setup() {
  const q = new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET });
  const have = await fetch(`${STRAVA}/api/v3/push_subscriptions?${q}`).then(r => r.json()).catch(() => []);
  if (Array.isArray(have) && have.length) return { ok: true, already: true, callback: have[0].callback_url };
  const r = await fetch(`${STRAVA}/api/v3/push_subscriptions`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, callback_url: HOOK_URL, verify_token: VERIFY }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: j };
  return { ok: true, id: j.id };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  const url = new URL(req.url);
  if (req.method === 'GET') {
    // Strava's one-time check when the webhook is registered
    if (url.searchParams.get('hub.mode') === 'subscribe' && VERIFY && url.searchParams.get('hub.verify_token') === VERIFY)
      return new Response(JSON.stringify({ 'hub.challenge': url.searchParams.get('hub.challenge') }), { headers: { 'Content-Type': 'application/json' } });
    return new Response('forbidden', { status: 403 });
  }
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  if (body.action === 'setup' || body.action === 'test') {
    const uid = await userFrom(req);
    if (!uid) return json(req, 401, { error: 'Sign in first.' });
    try {
      if (body.action === 'setup') return json(req, 200, await setup());
      const n = await pushTo(uid, { title: 'Notifications are on', body: "You'll hear from Stay Delusional when a Strava activity syncs.", tag: 'mc-test', url: './#hq' });
      return json(req, 200, { ok: true, sent: n });
    } catch (e) { return json(req, 500, { error: String((e as Error).message || e) }); }
  }

  // A Strava event: answer within 2 seconds as Strava asks, then do the work.
  const work = onActivity(body).catch(e => console.warn('strava event failed', String(e)));
  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime;
  if (rt && typeof rt.waitUntil === 'function') rt.waitUntil(work); else await work;
  return new Response('ok', { status: 200 });
});
