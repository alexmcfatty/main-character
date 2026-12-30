// Stay Delusional: Home Screen widget (Supabase Edge Function "widget").
// Paste this whole file into Supabase → Edge Functions → new function "widget", turn "Verify JWT" OFF, then Deploy.
// Needs supabase/widget.sql first. No secrets to add. Guide: docs/widget-setup.md
//
// The widget has no sign-in, so it holds its own secret and sends it as the x-widget-token header:
//   POST ?a=pair                                a new widget: {s:'pair', t:<secret>, c:<code>}. The code lasts an hour
//   GET  ?a=list&d=YYYY-MM-DD                   {s:'wait'} until the code is typed into the app, {s:'new'} when it isn't linked any more,
//                                               else {s:'ok', at:<ms the app last sent the plan>, days:{...}} from that day on
//   POST ?a=ate&d=YYYY-MM-DD {l:[{d,i,on,at}]}  meals eaten (on:true) or not after all. Answers like list
// The app calls it with POST and the signed-in person's Supabase token:
//   {action:'link', code} | {action:'status'} | {action:'unlink'}
// It never writes to anyone's saved data: taps wait in widget_taps until the app picks them up.

import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false, autoRefreshToken: false } });

const CODE_MIN = 60, MAX_WAITING = 200, MAX_WIDGETS = 5;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
const ORIGINS = ['https://staydelusional.app', 'https://www.staydelusional.app', 'https://alexmcfatty.github.io'];
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const cors = (req) => {
  const o = req.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) || LOCAL.test(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-widget-token',
    'Vary': 'Origin',
  };
};
const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
// even odds for every character: bytes past the last whole multiple of the alphabet are thrown away
function pick(n) {
  let s = '';
  while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 256 - 256 % ABC.length && s.length < n) s += ABC[b % ABC.length];
  return s;
}
const iso = (ms) => new Date(ms).toISOString();
const DAY = 864e5;
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !isNaN(Date.parse(s + 'T00:00:00Z'));

async function pair(req) {
  const now = Date.now();
  must(await admin.from('widget_links').delete().is('user_id', null).lt('code_until', iso(now)));
  const { count, error } = await admin.from('widget_links').select('token_hash', { count: 'exact', head: true }).is('user_id', null);
  if (error) throw new Error(error.message);
  if ((count ?? 0) >= MAX_WAITING) return json(req, { s: 'busy' });
  const t = pick(40), c = pick(6);
  must(await admin.from('widget_links').insert({ token_hash: await hash(t), code: c, code_until: iso(now + CODE_MIN * 6e4) }));
  return json(req, { s: 'pair', t, c });
}

const readPlan = async (uid) => must(await admin.from('widget_plan').select('data,updated_at').eq('user_id', uid).maybeSingle());

async function list(req, uid, d) {
  // the plan first, then the taps: the app sends the plan before it clears taps, so read the other way round a tap could go missing
  const taps = must(await admin.from('widget_taps').select('day,pk,eaten').eq('user_id', uid));
  const plan = await readPlan(uid), days = {};
  for (const [k, x] of Object.entries(plan?.data?.days ?? {}).filter(([k]) => isDay(k) && k >= d).sort().slice(0, 7)) {
    const m = (Array.isArray(x.m) ? x.m : []).map((y) => ({ ...y })), e = [Number(x.e?.[0]) || 0, Number(x.e?.[1]) || 0];
    for (const t of taps.filter((t) => t.day === k)) {
      const y = m.find((y) => y.i === t.pk);
      if (!y || !!y.z === t.eaten) continue;
      const s = t.eaten ? 1 : -1;
      e[0] = Math.max(0, e[0] + s * y.k); e[1] = Math.max(0, e[1] + s * y.p);
      if (t.eaten) y.z = 1; else delete y.z;
    }
    days[k] = { ...(x.g ? { g: x.g, e } : {}), m, r: Array.isArray(x.r) ? x.r : [] };
  }
  return json(req, { s: 'ok', at: plan ? Date.parse(plan.updated_at) : 0, days });
}

async function widget(req, url) {
  const a = url.searchParams.get('a');
  if (a === 'pair' && req.method === 'POST') return pair(req);
  const t = req.headers.get('x-widget-token') ?? '';
  const row = /^[A-Z0-9]{40}$/.test(t) ? must(await admin.from('widget_links').select('token_hash,user_id,code_until').eq('token_hash', await hash(t)).maybeSingle()) : null;
  if (!row || (!row.user_id && Date.parse(row.code_until) < Date.now())) return json(req, { s: 'new' });
  if (!row.user_id) return json(req, { s: 'wait' });
  const now = Date.now(), q = url.searchParams.get('d'), today = isDay(q) ? q : iso(now).slice(0, 10);
  if (a === 'ate' && req.method === 'POST') {
    const b = await req.json().catch(() => ({})), plan = await readPlan(row.user_id);
    for (const x of (Array.isArray(b.l) ? b.l : []).slice(0, 40)) {
      const meal = isDay(x?.d) && (plan?.data?.days?.[x.d]?.m ?? []).find((y) => y.i === x.i);
      if (!meal || typeof x.on !== 'boolean') continue;                      // the plan changed since: nothing to tick
      const at = Number(x.at) > now - 14 * DAY && Number(x.at) < now + 6e4 ? Number(x.at) : now;
      must(await admin.from('widget_taps').upsert({ user_id: row.user_id, day: x.d, pk: meal.i, eaten: x.on, at: iso(at), meal }, { onConflict: 'user_id,day,pk' }));
    }
    return list(req, row.user_id, today);
  }
  if (a === 'list' && req.method === 'GET') {
    must(await admin.from('widget_links').update({ seen_at: iso(now) }).eq('token_hash', row.token_hash));
    return list(req, row.user_id, today);
  }
  return json(req, { error: 'Unknown request' }, 400);
}

async function app(req) {
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data, error } = jwt ? await admin.auth.getUser(jwt) : { data: null, error: true };
  const uid = !error && data?.user?.id;
  if (!uid) return json(req, { error: 'Sign in first' }, 401);
  const b = await req.json().catch(() => ({}));
  const mine = async () => must(await admin.from('widget_links').select('token_hash,seen_at').eq('user_id', uid));
  if (b.action === 'status') return json(req, { linked: (await mine()).length > 0 });
  if (b.action === 'unlink') {
    for (const t of ['widget_links', 'widget_plan', 'widget_taps']) must(await admin.from(t).delete().eq('user_id', uid));
    return json(req, { linked: false });
  }
  if (b.action === 'link') {
    const code = String(b.code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return json(req, { error: 'The code is 6 letters and numbers' }, 400);
    if ((await mine()).length >= MAX_WIDGETS) return json(req, { error: 'Too many widgets linked. Unlink first' }, 400);
    const got = must(await admin.from('widget_links').update({ user_id: uid, code: null, code_until: null }).eq('code', code).is('user_id', null).gt('code_until', iso(Date.now())).select('token_hash'));
    if (!got.length) return json(req, { error: 'That code is wrong or has expired. Tap New code on the widget' }, 404);
    return json(req, { linked: true });
  }
  return json(req, { error: 'Unknown action' }, 400);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  try {
    const url = new URL(req.url);
    if (url.searchParams.has('a')) return await widget(req, url);
    if (req.method === 'POST') return await app(req);
    return json(req, { error: 'Not allowed' }, 405);
  } catch (e) {
    console.error('widget:', e instanceof Error ? e.message : e); // the details stay in the log
    return json(req, { error: 'Something went wrong. Try again shortly' }, 500);
  }
});
