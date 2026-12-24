// Stay Delusional: reminders (Supabase Edge Function "reminders").
// Paste this whole file into Supabase → Edge Functions → new function "reminders", turn "Verify JWT" OFF, then Deploy.
// supabase/reminders.sql runs it every 15 minutes. It uses the same VAPID secrets as "strava-hook".
//
// Safe to call by anyone, any number of times: each nudge goes out at most once a day per person, only inside its own
// time window, and only if it's still true (nothing logged yet, session not done, …). Calling it early sends nothing extra.
//
// The app writes each person's push_plan row whenever it's open: time zone, switches, this week's planned sessions and
// times, today's ticks, foods logged per meal, streak and when the app was last open.

import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const env = (k: string) => Deno.env.get(k) ?? '';
const VAPID_PUB = env('VAPID_PUBLIC_KEY'), VAPID_PRIV = env('VAPID_PRIVATE_KEY'), VAPID_SUB = env('VAPID_SUBJECT') || 'https://alexmcfatty.github.io/main-character/';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
if (VAPID_PUB && VAPID_PRIV) webpush.setVapidDetails(VAPID_SUB, VAPID_PUB, VAPID_PRIV);

const QUIET_FROM = 21 * 60 + 45, QUIET_TO = 5 * 60 + 30; // nothing between 9:45 pm and 5:30 am
const GAP = 60;      // minutes between two reminders
const CAP = 8;       // reminders a day at most (Strava alerts don't count)
const RECENT = 30;   // app opened in the last 30 min: hold the nudge, they're already on it

type Day = { tr?: string; at?: string; done?: boolean };
type Row = {
  user_id: string; tz: string; prefs: Record<string, boolean>; days: Record<string, Day>;
  food: Record<string, number[]>; lab: boolean; opened_at: string | null;
  sent: { d?: string; k?: string[]; last?: string }; t?: Record<string, unknown>;
};

function local(tz: string) {
  let z = tz; try { new Intl.DateTimeFormat('en-AU', { timeZone: z }); } catch { z = 'Australia/Sydney'; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { d: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute, dow: String(p.weekday) };
}
const hm = (s?: string) => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
const h12 = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };

type Nudge = { k: string; from: number; to: number; ok: boolean; title: string; body: string; url: string };

function nudges(r: Row, d: string, dow: string): Nudge[] {
  const P = r.prefs || {}, on = (k: string) => P[k] !== false;
  const day = (r.days || {})[d] || {}, at = hm(day.at), T = (r.t || {}) as Record<string, unknown>;
  const today = T.d === d, q = (today && T.q && typeof T.q === 'object' ? T.q : {}) as Record<string, number>;
  const zones = (T.z && typeof T.z === 'object' ? T.z : {}) as Record<string, boolean>, z = (k: string) => zones[k] !== false;
  const meals = (r.food || {})[d] || [0, 0, 0, 0];
  const streak = today ? Number(T.streak) || 0 : 0, left = today ? Number(T.left) || 0 : 1;
  const L: Nudge[] = [];
  if (on('plan') && day.tr && !day.done && at != null) {
    const from = Math.max(QUIET_TO, Math.min(7 * 60, at - 45));
    L.push({ k: 'plan', from, to: at, ok: true, title: `Today: ${day.tr}`, body: `Planned for ${h12(at)}. Lock it in.`, url: './#forge' });
  }
  if (on('train') && day.tr && !day.done && at != null)
    L.push({ k: 'train', from: at + 120, to: QUIET_FROM, ok: true, title: 'Log today\'s session', body: `${day.tr} was on for ${h12(at)}. Done it? Tick it off. Skipped? Log that too, honest records only.`, url: './#forge' });
  if (on('meals') && r.lab !== false && z('lab')) {
    L.push({ k: 'brekkie', from: 10 * 60, to: 12 * 60, ok: !meals[0], title: 'Log your breakfast', body: 'Two taps now beats guessing tonight.', url: './#lab' });
    L.push({ k: 'lunch', from: 13 * 60 + 30, to: 16 * 60, ok: !meals[1], title: 'Lunch logged?', body: 'Get it in the Lab while you remember what it was.', url: './#lab' });
    L.push({ k: 'dinner', from: 19 * 60 + 45, to: QUIET_FROM, ok: !meals[3], title: 'Log dinner', body: 'Close out the day\'s food. Protein target is waiting.', url: './#lab' });
  }
  if (on('snap') && today && Number(T.ph) > 0)
    L.push({ k: 'snap', from: 18 * 60 + 30, to: QUIET_FROM, ok: true, title: 'Your XP needs a photo', body: Number(T.ph) > 1 ? `${Number(T.ph)} things today still need a photo to count.` : 'One photo and it counts. Takes ten seconds.', url: './#hq' });
  if (on('dojo') && z('dojo') && today && q.std === 0)
    L.push({ k: 'dojo', from: 20 * 60, to: QUIET_FROM, ok: true, title: 'Standards check', body: 'Tick off what you kept today in the Dojo.', url: './#dojo' });
  if (on('vault') && z('vault') && today && q.track === 0)
    L.push({ k: 'vault', from: 20 * 60 + 30, to: QUIET_FROM, ok: true, title: 'Log today\'s spending', body: 'Thirty seconds in the Vault. Know where it went.', url: './#vault' });
  if (on('sanctum') && z('sanctum') && today && q.sn === 0)
    L.push({ k: 'sanctum', from: 21 * 60, to: QUIET_FROM, ok: true, title: 'Before bed', body: 'Three gratitudes and a few lines in the Sanctum.', url: './#sanctum' });
  if (on('streak') && streak >= 2 && left > 0)
    L.push({ k: 'streak', from: 21 * 60 + 15, to: QUIET_FROM, ok: true, title: `${streak}-day streak on the line`, body: `${left} thing${left > 1 ? 's' : ''} left today. Don't hand it back.`, url: './#hq' });
  const ck = today && T.ck && typeof T.ck === 'object' ? T.ck as { n?: string; m?: number } : null;
  if (on('checkin') && ck)
    L.push({ k: 'checkin', from: 10 * 60, to: 20 * 60, ok: true, title: ck.m ? `Day ${ck.m} check-in` : 'Lock in where you started', body: ck.m ? `${ck.n || 'Progress'}: same photos, same numbers as day one. See how far you've come.` : `${ck.n || 'Day 3'}: thirty seconds now, and in a few months you'll see exactly how far you've come.`, url: './#hq' });
  if (on('weekly') && dow === 'Sun')
    L.push({ k: 'weekly', from: 18 * 60, to: 20 * 60 + 30, ok: true, title: 'Week\'s nearly done', body: 'See how you went and set up next week.', url: './#hq' });
  return L;
}

async function pushTo(uid: string, payload: Record<string, unknown>): Promise<number> {
  const { data } = await admin.from('push_subs').select('endpoint,p256dh,auth').eq('user_id', uid);
  let sent = 0;
  for (const s of data ?? []) {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3 * 3600, urgency: 'normal' }); sent++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await admin.from('push_subs').delete().eq('endpoint', s.endpoint); else console.warn('push failed', c, String((e as { body?: string }).body || e).slice(0, 200)); }
  }
  return sent;
}

async function run(): Promise<number> {
  if (!VAPID_PUB || !VAPID_PRIV) return 0;
  const { data: subs } = await admin.from('push_subs').select('user_id');
  const ids = [...new Set((subs ?? []).map(s => s.user_id))];
  if (!ids.length) return 0;
  const { data: rows } = await admin.from('push_plan').select('*').in('user_id', ids);
  let n = 0;
  for (const r of (rows ?? []) as Row[]) {
    const { d, min, dow } = local(r.tz);
    if (min >= QUIET_FROM || min < QUIET_TO) continue;
    const sent = r.sent && r.sent.d === d ? r.sent : { d, k: [] as string[], last: '' };
    const k = sent.k || [];
    if (k.length >= CAP) continue;
    if (sent.last && Date.now() - Date.parse(sent.last) < GAP * 60000) continue;
    if (r.opened_at && Date.now() - Date.parse(r.opened_at) < RECENT * 60000) continue;
    const due = nudges(r, d, dow).filter(x => x.ok && !k.includes(x.k) && min >= x.from && min < x.to);
    if (!due.length) continue;
    const x = due.sort((a, b) => a.to - b.to)[0];   // the one whose window closes soonest
    const got = await pushTo(r.user_id, { title: x.title, body: x.body, tag: 'mc-' + x.k, url: x.url });
    if (!got) continue; // nothing reached a phone: don't count it as sent, try again next time
    await admin.from('push_plan').update({ sent: { d, k: [...k, x.k], last: new Date().toISOString() } }).eq('user_id', r.user_id);
    n++;
  }
  return n;
}

Deno.serve(async () => {
  try { const n = await run(); return new Response(JSON.stringify({ ok: true, sent: n }), { headers: { 'Content-Type': 'application/json' } }); }
  catch (e) { console.error(e); return new Response(JSON.stringify({ ok: false }), { status: 500, headers: { 'Content-Type': 'application/json' } }); }
});
