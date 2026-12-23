// Stay Delusional: Strava connection (Supabase Edge Function "strava").
// Paste this whole file into Supabase → Edge Functions → strava, then Deploy. Keep "Verify JWT" on.
//
// Secrets it needs (Edge Functions → Secrets): STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// The browser calls it with POST JSON {action, ...} and the signed-in person's Supabase token:
//   {action:'exchange', code, scope?}  swap the code Strava sent back for tokens, save them, return the athlete
//   {action:'activities', after?}      new activities since `after` (unix seconds; default the last 60 days)
//   {action:'status'}                  is Strava connected, and as whom
//   {action:'disconnect'}              revoke access at Strava and forget the tokens
// Tokens live in public.strava_links, which has row level security on and no policies,
// so only this function (service role) can read them. The browser never sees a token.

import { createClient } from 'npm:@supabase/supabase-js@2';

const CLIENT_ID = Deno.env.get('STRAVA_CLIENT_ID') ?? '';
const CLIENT_SECRET = Deno.env.get('STRAVA_CLIENT_SECRET') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const STRAVA = 'https://www.strava.com';
const DAY = 86400;
const FIRST_SYNC_DAYS = 60;   // how far back the first sync looks
const MAX_BACK_DAYS = 90;     // never look further back than this
const PER_PAGE = 100;
const MAX_PAGES = 5;          // up to 500 activities per call, well inside Strava's rate limits

const ALLOWED_ORIGINS = ['https://staydelusional.app', 'https://www.staydelusional.app', 'https://alexmcfatty.github.io'];
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('Origin') ?? '';
  const ok = ALLOWED_ORIGINS.includes(o) || LOCAL.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

class HttpError extends Error {
  constructor(public status: number, message: string, public code = 'error') { super(message); }
}

type Link = {
  user_id: string; athlete_id: number | null; athlete_name: string | null;
  access_token: string; refresh_token: string; expires_at: number;
};

type TokenReply = {
  access_token: string; refresh_token: string; expires_at: number;
  athlete?: { id: number; firstname?: string; lastname?: string };
};

async function stravaToken(params: Record<string, string>): Promise<TokenReply> {
  const r = await fetch(`${STRAVA}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, ...params }),
  });
  if (r.status === 429) throw new HttpError(429, 'Strava is busy right now. Try again in 15 minutes.', 'rate_limited');
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    // a used, expired or revoked code / refresh token
    if (r.status === 400 || r.status === 401) throw new HttpError(401, 'Strava said no. Connect Strava again.', 'strava_auth');
    throw new HttpError(502, 'Could not reach Strava. Try again shortly.', 'strava_down');
  }
  return j as TokenReply;
}

async function getLink(uid: string): Promise<Link | null> {
  const { data, error } = await admin.from('strava_links').select('*').eq('user_id', uid).maybeSingle();
  if (error) throw new HttpError(500, 'Could not read your Strava link. Has strava.sql been run?', 'db');
  return data as Link | null;
}

// a token that is good for at least another 2 minutes, refreshing (and saving) it if not
async function freshToken(link: Link): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (link.expires_at > now + 120) return link.access_token;
  const t = await stravaToken({ grant_type: 'refresh_token', refresh_token: link.refresh_token });
  const { error } = await admin.from('strava_links').update({
    access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at, updated_at: new Date().toISOString(),
  }).eq('user_id', link.user_id);
  if (error) throw new HttpError(500, 'Could not save the refreshed Strava token.', 'db');
  link.access_token = t.access_token; link.refresh_token = t.refresh_token; link.expires_at = t.expires_at;
  return t.access_token;
}

const num = (x: unknown): number | null => (typeof x === 'number' && isFinite(x) ? x : null);

// the trimmed activity the app keeps (no maps, no locations)
function trim(a: Record<string, unknown>) {
  return {
    id: a.id as number,
    type: String(a.type ?? ''),
    sport_type: String(a.sport_type ?? a.type ?? ''),
    start_date_local: String(a.start_date_local ?? ''),
    distance: num(a.distance) ?? 0,
    moving_time: num(a.moving_time) ?? 0,
    elapsed_time: num(a.elapsed_time) ?? 0,
    average_heartrate: num(a.average_heartrate),
    max_heartrate: num(a.max_heartrate),
    total_elevation_gain: num(a.total_elevation_gain),
    average_speed: num(a.average_speed),
    name: String(a.name ?? '').slice(0, 80),
    manual: !!a.manual,     // typed in by hand on Strava, so not GPS / device proof
    trainer: !!a.trainer,   // indoor (treadmill, turbo trainer)
  };
}
type Act = ReturnType<typeof trim>;

// the app's own activity types (the same list as public.activities.type)
function kind(sport: string): string {
  const s = sport.toLowerCase();
  if (/run/.test(s)) return 'run';
  if (/ride|bike|cycl|velomobile|handcycle/.test(s)) return 'ride';
  if (/swim/.test(s)) return 'swim';
  if (/walk|hike/.test(s)) return 'walk';
  if (/weight|workout|crossfit|hiit|yoga|pilates|elliptical|stair|rowing|rock|climb/.test(s)) return 'gym';
  if (/soccer|football|tennis|squash|badminton|basketball|volleyball|golf|cricket|rugby|hockey|pickleball|padel|racquet|table|skate|ski|snowboard|surf|kayak|canoe|paddle|sail|kite|wind/.test(s)) return 'sport';
  return 'other';
}

// Also record device-recorded sessions in public.activities, so the server's own scoring (score_activity trigger)
// counts them. Best effort: if that table isn't there, the app still works from the activities it gets back.
async function recordForScoring(uid: string, acts: Act[]) {
  const rows = acts.filter(a => !a.manual && a.start_date_local).map(a => ({
    user_id: uid, ext_id: 'strava:' + a.id, date: a.start_date_local.slice(0, 10), type: kind(a.sport_type),
    min: Math.round(a.moving_time / 60), km: Math.round(a.distance / 10) / 100,
    hr: a.average_heartrate != null ? Math.round(a.average_heartrate) : null, src: 'strava', name: a.name,
  }));
  if (!rows.length) return;
  const { error } = await admin.from('activities').upsert(rows, { onConflict: 'user_id,ext_id', ignoreDuplicates: true });
  if (error) console.warn('activities not recorded:', error.message);
}

async function handle(action: string, body: Record<string, unknown>, uid: string) {
  if (action === 'status') {
    const link = await getLink(uid);
    return link
      ? { connected: true, athlete: { id: link.athlete_id, name: link.athlete_name } }
      : { connected: false };
  }

  if (action === 'exchange') {
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!code || code.length > 200) throw new HttpError(400, 'Missing the Strava code.', 'bad_request');
    const scope = typeof body.scope === 'string' ? body.scope : '';
    if (scope && !/activity:read/.test(scope)) {
      throw new HttpError(400, 'Tick "View data about your activities" on Strava so workouts can sync.', 'scope');
    }
    const t = await stravaToken({ grant_type: 'authorization_code', code });
    const a: { id: number; firstname?: string; lastname?: string } = t.athlete ?? { id: 0 };
    const name = [a.firstname, a.lastname].filter(Boolean).join(' ').trim() || 'Strava athlete';
    const { error } = await admin.from('strava_links').upsert({
      user_id: uid, athlete_id: a.id || null, athlete_name: name,
      access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    if (error) throw new HttpError(500, 'Could not save your Strava link. Has strava.sql been run?', 'db');
    return { connected: true, athlete: { id: a.id || null, name } };
  }

  if (action === 'activities') {
    const link = await getLink(uid);
    if (!link) throw new HttpError(404, 'Strava is not connected.', 'not_connected');
    const now = Math.floor(Date.now() / 1000);
    const asked = Number(body.after);
    const after = Math.max(now - MAX_BACK_DAYS * DAY, Number.isFinite(asked) && asked > 0 ? Math.floor(asked) : now - FIRST_SYNC_DAYS * DAY);
    const token = await freshToken(link);
    const out: Act[] = [];
    let more = false;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const u = `${STRAVA}/api/v3/athlete/activities?after=${after}&per_page=${PER_PAGE}&page=${page}`;
      const r = await fetch(u, { headers: { Authorization: `Bearer ${token}` } });
      if (r.status === 429) throw new HttpError(429, 'Strava is busy right now. Try again in 15 minutes.', 'rate_limited');
      if (r.status === 401) throw new HttpError(401, 'Strava access was removed. Connect Strava again.', 'strava_auth');
      if (!r.ok) throw new HttpError(502, 'Could not reach Strava. Try again shortly.', 'strava_down');
      const list = await r.json();
      if (!Array.isArray(list)) break;
      list.forEach((a: Record<string, unknown>) => out.push(trim(a)));
      if (list.length < PER_PAGE) break;
      if (page === MAX_PAGES) more = true;
    }
    await recordForScoring(uid, out);
    return { athlete: { id: link.athlete_id, name: link.athlete_name }, after, more, activities: out };
  }

  if (action === 'disconnect') {
    const link = await getLink(uid);
    if (link) {
      try {
        const token = await freshToken(link);
        await fetch(`${STRAVA}/oauth/deauthorize`, {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ access_token: token }),
        });
      } catch (_e) { /* already revoked on Strava's side: still forget it here */ }
      const { error } = await admin.from('strava_links').delete().eq('user_id', uid);
      if (error) throw new HttpError(500, 'Could not remove your Strava link.', 'db');
      await admin.from('activities').delete().eq('user_id', uid).eq('src', 'strava');   // best effort
    }
    return { connected: false };
  }

  throw new HttpError(400, 'Unknown action.', 'bad_request');
}

Deno.serve(async (req: Request) => {
  const h = cors(req);
  const json = (status: number, data: unknown) =>
    new Response(JSON.stringify(data), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return json(405, { error: 'Use POST.', code: 'method' });
  try {
    if (!CLIENT_ID || !CLIENT_SECRET) throw new HttpError(500, 'Strava is not set up yet (missing secrets).', 'not_configured');
    if (!SUPABASE_URL || !SERVICE_KEY) throw new HttpError(500, 'Server is missing its Supabase settings.', 'not_configured');
    // who is calling: their own Supabase session token, checked with Supabase
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!jwt) throw new HttpError(401, 'Sign in first.', 'auth');
    const { data: { user }, error } = await admin.auth.getUser(jwt);
    if (error || !user) throw new HttpError(401, 'Your session ran out. Sign in again.', 'auth');
    let body: Record<string, unknown> = {};
    try { body = await req.json(); } catch (_e) { throw new HttpError(400, 'Send JSON.', 'bad_request'); }
    const action = typeof body.action === 'string' ? body.action : '';
    return json(200, await handle(action, body, user.id));
  } catch (e) {
    if (e instanceof HttpError) return json(e.status, { error: e.message, code: e.code });
    console.error(e);
    return json(500, { error: 'Something went wrong. Try again.', code: 'error' });
  }
});
