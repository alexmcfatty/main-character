// Stay Delusional: Garmin watch app (Supabase Edge Function "watch").
// Paste this whole file into Supabase → Edge Functions → new function "watch", turn "Verify JWT" OFF, then Deploy.
// Needs supabase/watch.sql first. No secrets to add. Guide: docs/watch-setup.md
//
// The watch calls it with GET. It has no sign-in, so it holds its own secret and sends it as the x-watch-token header:
//   ?a=pair              a new watch: {s:'pair', t:<secret>, c:<code>}. The code lasts 10 minutes
//   ?a=list&d=YYYY-MM-DD {s:'wait'} until the code is typed into the app, then {s:'ok', l:[{i,x:<version>,d:<day>,z?:1 (nothing to start),w:'TODAY',h:'5 km',n:'Easy run',p:'START to run it',c?:['Outside','Indoors']}]};
//                        {s:'new'} when the watch isn't known any more and should ask for a new code
//   ?a=gym&i=<id>        a gym session's exercises (q:1 in the list), for the watch app's own gym screens
//   ?a=fit&i=<id>&v=<n>  that session as a workout file. v picks one of its choices (c in the list), such as indoors
// The app calls it with POST and the signed-in person's Supabase token:
//   {action:'link', code} | {action:'status'} | {action:'unlink'}

import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false, autoRefreshToken: false } });

const CODE_MIN = 10, MAX_WAITING = 200, MAX_WATCHES = 5;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
const ORIGINS = ['https://staydelusional.app', 'https://www.staydelusional.app', 'https://alexmcfatty.github.io'];
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const cors = (req) => {
  const o = req.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) || LOCAL.test(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-watch-token',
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

const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !isNaN(Date.parse(s + 'T00:00:00Z'));
const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const WD = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], MO = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
function when(d, today, days) {
  if (!d) return 'NEXT UP';
  const n = Math.round((Date.parse(d) - Date.parse(today)) / 864e5), x = new Date(d + 'T00:00:00Z');
  return n === 0 ? 'TODAY' : n === 1 ? 'TOMORROW' : days ? (n === -1 ? 'YESTERDAY' : DAYS[x.getUTCDay()]) : `${WD[x.getUTCDay()]} ${x.getUTCDate()} ${MO[x.getUTCMonth()]}`;
}

async function pair(req) {
  const now = Date.now();
  must(await admin.from('watch_links').delete().is('user_id', null).lt('code_until', iso(now)));
  const { count, error } = await admin.from('watch_links').select('token_hash', { count: 'exact', head: true }).is('user_id', null);
  if (error) throw new Error(error.message);
  if ((count ?? 0) >= MAX_WAITING) return json(req, { s: 'busy' });
  const t = pick(40), c = pick(6);
  must(await admin.from('watch_links').insert({ token_hash: await hash(t), code: c, code_until: iso(now + CODE_MIN * 6e4) }));
  return json(req, { s: 'pair', t, c });
}

async function watch(req, url) {
  const a = url.searchParams.get('a');
  if (a === 'pair') return pair(req);
  const t = req.headers.get('x-watch-token') ?? '';
  const row = /^[A-Z0-9]{40}$/.test(t) ? must(await admin.from('watch_links').select('token_hash,user_id,code_until').eq('token_hash', await hash(t)).maybeSingle()) : null;
  if (!row || (!row.user_id && Date.parse(row.code_until) < Date.now())) return json(req, { s: 'new' });
  if (!row.user_id) return json(req, { s: 'wait' });
  const plan = must(await admin.from('watch_plan').select('runs').eq('user_id', row.user_id).maybeSingle());
  const runs = Array.isArray(plan?.runs) ? plan.runs : [];
  if (a === 'list') {
    must(await admin.from('watch_links').update({ seen_at: iso(Date.now()) }).eq('token_hash', row.token_hash));
    const d = url.searchParams.get('d'), today = isDay(d) ? d : iso(Date.now()).slice(0, 10);
    // 0.4 and later show a week by day: yesterday, rest days and finished sessions (z) too. Older ones only list what's still to do
    const days = (url.searchParams.get('r') ?? '') >= '0.4', from = days ? iso(Date.parse(today) - 864e5).slice(0, 10) : today;
    const L = runs.filter((r) => r && (!r.d || r.d >= from) && (days || !r.z)).slice(0, days ? 32 : 20);
    const X = await Promise.all(L.map(async (r) => (await hash(JSON.stringify(r.q ? [r.f, r.v, r.q] : [r.f, r.v]))).slice(0, 10)));   // changes whenever the workout itself does
    return json(req, { s: 'ok', l: L.map((r, n) => ({ i: String(r.id), x: X[n], w: when(r.d, today, days), ...(days ? { d: String(r.d ?? '') } : {}), ...(r.z ? { z: 1 } : {}), ...(Array.isArray(r.q) && r.q.length ? { q: 1 } : {}), h: String(r.h), n: String(r.n), p: String(r.p ?? 'START to begin'), b: LOOK.find((x) => x[0] === r.k)?.[1] ?? 'Look in Workouts', k: String(r.k ?? 'run'), o: COLOUR.find((x) => x[0] === r.k)?.[1] ?? 0xffaa00, ...(Array.isArray(r.v) && r.v.length > 1 ? { c: r.v.map((x) => String(x.n)) } : {}) })) });
  }
  // a gym session's exercises, for the watch app's own gym screens: [name, sets, target, load, last time, rest s, hold s, group, sides, note]
  if (a === 'gym') {
    const r = runs.find((x) => x && String(x.id) === url.searchParams.get('i'));
    if (!r || r.z || !Array.isArray(r.q)) return json(req, { error: 'That session has moved' }, 404);
    const t = (v) => String(v ?? ''), n = (v) => Math.max(0, Math.round(Number(v) || 0));   // the watch trusts these types
    return json(req, { q: r.q.slice(0, 24).map((e) => [t(e[0]), n(e[1]) || 1, t(e[2]), t(e[3]), t(e[4]), n(e[5]), n(e[6]), n(e[7]), n(e[8]) || 1, t(e[9])]) });
  }
  if (a === 'fit') {
    const r = runs.find((x) => x && String(x.id) === url.searchParams.get('i'));
    if (!r || r.z) return json(req, { error: 'That session has moved' }, 404);
    const v = Array.isArray(r.v) ? r.v[Number(url.searchParams.get('v')) || 0] : null; // outside or indoors, 25 m or 50 m pool
    return new Response(Uint8Array.from(atob(v?.f ?? r.f), (c) => c.charCodeAt(0)), { headers: { ...cors(req), 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' } });
  }
  return json(req, { error: 'Unknown request' }, 400);
}

async function app(req) {
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data, error } = jwt ? await admin.auth.getUser(jwt) : { data: null, error: true };
  const uid = !error && data?.user?.id;
  if (!uid) return json(req, { error: 'Sign in first' }, 401);
  const b = await req.json().catch(() => ({}));
  const mine = async () => must(await admin.from('watch_links').select('token_hash,seen_at').eq('user_id', uid));
  if (b.action === 'status') {
    const L = await mine();
    return json(req, { linked: L.length > 0, seen: L.map((x) => x.seen_at).filter(Boolean).sort().pop() ?? null });
  }
  if (b.action === 'unlink') {
    must(await admin.from('watch_links').delete().eq('user_id', uid));
    must(await admin.from('watch_plan').delete().eq('user_id', uid));
    return json(req, { linked: false });
  }
  if (b.action === 'link') {
    const code = String(b.code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return json(req, { error: 'The code is 6 letters and numbers' }, 400);
    if ((await mine()).length >= MAX_WATCHES) return json(req, { error: 'Too many watches linked. Unlink first' }, 400);
    const got = must(await admin.from('watch_links').update({ user_id: uid, code: null, code_until: null }).eq('code', code).is('user_id', null).gt('code_until', iso(Date.now())).select('token_hash'));
    if (!got.length) return json(req, { error: 'That code is wrong or has expired. Check your watch for the current one' }, 404);
    return json(req, { linked: true });
  }
  return json(req, { error: 'Unknown action' }, 400);
}

const COLOUR = [['run', 0xff0000], ['ride', 0x55ff55], ['swim', 0x00aaff], ['gym', 0xffaa00]]; // each sport's colour on the watch
// if a watch saves a session but won't let an app open it, this is where to find it
const LOOK = [['run', 'Open Run, Workouts'], ['ride', 'Open Bike, Workouts'], ['swim', 'Open Pool Swim, Workouts'], ['gym', 'Open Strength, Workouts']];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  try {
    if (req.method === 'GET') return await watch(req, new URL(req.url));
    if (req.method === 'POST') return await app(req);
    return json(req, { error: 'Not allowed' }, 405);
  } catch (e) {
    console.error('watch:', e instanceof Error ? e.message : e); // the details stay in the log
    return json(req, { error: 'Something went wrong. Try again shortly' }, 500);
  }
});
