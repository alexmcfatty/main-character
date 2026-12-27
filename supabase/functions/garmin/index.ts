// Stay Delusional: Garmin connection for the app's OWNER ONLY (Supabase Edge Function "garmin").
// Paste this whole file into Supabase → Edge Functions → garmin, then Deploy. Guide: docs/garmin-setup.md
//
// Why owner-only: Garmin's Personal API key is for one person's own data. Garmin says it is "not intended for
// commercial applications serving multiple end users" and the key must not be shared. So this function answers
// exactly one Supabase user (OWNER_UID) and gives everyone else 403 {code:'not_owner'} with no data.
//
// Secrets (Edge Functions → Secrets):
//   GARMIN_PERSONAL_KEY   the personal API key from connect.garmin.com/app/settings/personalApiToken (never in the browser)
//   OWNER_UID             the owner's Supabase auth user id (Authentication → Users → copy UID)
//   GARMIN_KEY_EXPIRES    optional, YYYY-MM-DD: the day the key expires, so the app can warn you a few weeks before
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// The browser calls it with POST JSON {action, ...} and the signed-in person's Supabase token:
//   {action:'status'}             is the key set and working, token expiry, days left on the key (never the key or token)
//   {action:'sync', since?}       activities + daily wellness since `since` (YYYY-MM-DD); default since the last sync
//                                 (minus a day, for late watch uploads), or the last 14 days on the first run
//   {action:'probe'}              which Garmin endpoints answer, and the field names they send back (no values)
// The 24 h access token is cached in public.garmin_cache (RLS on, no policies: only this function can read it).

import { createClient } from 'npm:@supabase/supabase-js@2';

// ---------------------------------------------------------------------------------------------------------------
// GARMIN ENDPOINTS. Source: Garmin's official sample client github.com/garmin/connect-personal-api-python
// (src/garmin_personal_api/constants.py, auth.py, client.py), read 22 Dec 2026.
//   CONFIRMED from that repo: base URL, token URL, "Authorization: ApiKey <key>" for the exchange, the token reply
//   being the bare JWT as plain text (expiry = its "exp" claim), "Authorization: Bearer <token>" for data calls,
//   the paths below and their date parameters (YYYY-MM-DD).
//   ASSUMED (not published in the repo; the Swagger page didn't render): the RESPONSE FIELD NAMES the pickers
//   read. They follow Garmin Connect's usual names and try several spellings. Run {action:'probe'} with the real
//   key and compare its `keys` lists against trimActivity() and fetchWellness() below.
// ---------------------------------------------------------------------------------------------------------------
const BASE = 'https://personal.connectapi.garmin.com';                                            // CONFIRMED
const TOKEN_URL = BASE + '/personalapitoken-service/personal-api/personal-api-key/token';           // CONFIRMED
const EP = {
  activities:  '/activitylist-service/activities/search/activities',   // CONFIRMED path; ?start&limit&startDate&endDate
  dailies:     '/usersummary-service/v2/dailysummaries',               // CONFIRMED path; ?startDate&endDate
  steps:       '/usersummary-service/stats/steps/daily/{start}/{end}', // CONFIRMED path
  sleep:       '/sleep-service/sleep/dailySleepSummariesByDate',       // CONFIRMED path; ?startDate&endDate
  hrv:         '/hrv-service/hrv/daily/{start}/{end}',                 // CONFIRMED path
  heartRate:   '/wellness-service/wellness/dailyHeartRate',            // CONFIRMED path; ?date (one day). Resting HR fallback
  weight:      '/weight-service/weight/range/{start}/{end}',           // CONFIRMED path; ?includeAll=true
  stress:      '/usersummary-service/stats/stress/daily/{start}/{end}', // CONFIRMED path
  vo2:         '/metrics-service/metrics/maxmet/daily/{start}/{end}',   // CONFIRMED path; ?sport (optional)
  sleepNight:  '/sleep-service/sleep/dailySleep',                       // CONFIRMED path; ?date (one night). Stages fallback
  bodyBattery: '/wellness-service/wellness/bodyBattery/reports/daily', // CONFIRMED path; ?startDate&endDate
};
const RANGE_DAYS = 28;        // ASSUMED safe window per range call (Garmin publishes no maximum); longer spans are split
const FIRST_SYNC_DAYS = 14;
const MAX_BACK_DAYS = 90;
const PAGE = 100, MAX_PAGES = 5;
const TIMEOUT_MS = 20000;

const KEY = Deno.env.get('GARMIN_PERSONAL_KEY') ?? '';
const OWNER_UID = (Deno.env.get('OWNER_UID') ?? '').trim();
const KEY_EXPIRES = (Deno.env.get('GARMIN_KEY_EXPIRES') ?? '').trim();
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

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
  constructor(public status: number, message: string, public code = 'error', public extra: Record<string, unknown> = {}) { super(message); }
}

// ---------- dates ----------
const DAY_MS = 86400000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => ymd(new Date(Date.parse(s + 'T00:00:00Z') + n * DAY_MS));
const isYmd = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
function chunks(start: string, end: string, size = RANGE_DAYS): [string, string][] {
  const out: [string, string][] = [];
  for (let a = start; a <= end; a = addDays(a, size)) {
    const b = addDays(a, size - 1);
    out.push([a, b < end ? b : end]);
  }
  return out;
}

// ---------- token cache (public.garmin_cache, one row id=1) ----------
type Cache = { access_token: string | null; expires_at: number | null; issued_at: number | null; last_sync: string | null };
type Tok = { token: string; exp: number; iat: number };

async function readCache(): Promise<Cache | null> {
  const { data, error } = await admin.from('garmin_cache').select('access_token,expires_at,issued_at,last_sync').eq('id', 1).maybeSingle();
  if (error) throw new HttpError(500, 'Could not read the Garmin cache. Has supabase/garmin.sql been run?', 'db');
  return data as Cache | null;
}
async function writeCache(patch: Partial<Cache>) {
  const { error } = await admin.from('garmin_cache').upsert({ id: 1, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'id' });
  if (error) console.warn('garmin_cache not saved:', error.message);
}

// the JWT's payload, read without checking the signature (only to learn its expiry, as Garmin's own client does)
function jwtClaims(t: string): Record<string, unknown> {
  try {
    const p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(p + '='.repeat((4 - (p.length % 4)) % 4)));
  } catch (_e) { return {}; }
}

async function timed(url: string, init: RequestInit): Promise<Response> {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try { return await fetch(url, { ...init, signal: ac.signal }); }
  catch (_e) { throw new HttpError(502, 'Could not reach Garmin. Try again shortly.', 'garmin_down'); }
  finally { clearTimeout(t); }
}

const retryAfter = (r: Response) => { const n = Number(r.headers.get('Retry-After')); return Number.isFinite(n) && n > 0 ? n : 900; };
const rateLimited = (r: Response) => new HttpError(429, 'Garmin is rate limiting. Try again later.', 'rate_limited', { retryAfter: retryAfter(r) });

// swap the personal key for a 24 h access token. The reply is the bare JWT as text (CONFIRMED); JSON is handled too, just in case.
async function exchange(): Promise<Tok> {
  const r = await timed(TOKEN_URL, { method: 'POST', headers: { Authorization: `ApiKey ${KEY}`, Accept: '*/*' } });
  if (r.status === 429) throw rateLimited(r);
  if (r.status === 400 || r.status === 401 || r.status === 403) {
    await r.body?.cancel();
    throw new HttpError(401, 'Garmin rejected the personal API key. It may have expired: make a new one and update the secret.', 'key_invalid');
  }
  if (!r.ok) { await r.body?.cancel(); throw new HttpError(502, 'Garmin token service is down. Try again shortly.', 'garmin_down'); }
  const text = (await r.text()).trim();
  let token = text;
  let expiresIn = 0;
  if (text.startsWith('{')) {
    try { const j = JSON.parse(text); token = j.access_token ?? j.token ?? ''; expiresIn = Number(j.expires_in) || 0; } catch (_e) { token = ''; }
  }
  if (!token || token.split('.').length < 2) throw new HttpError(502, 'Garmin sent an unexpected token reply.', 'garmin_down');
  const c = jwtClaims(token);
  const now = Math.floor(Date.now() / 1000);
  const exp = Number(c.exp) || (expiresIn ? now + expiresIn : now + 23 * 3600);
  const iat = Number(c.iat) || now;
  await writeCache({ access_token: token, expires_at: exp, issued_at: iat });
  return { token, exp, iat };
}

// a token good for at least another hour (Garmin's own client refreshes inside that window)
async function getToken(force = false): Promise<Tok> {
  if (!force) {
    const c = await readCache();
    const now = Math.floor(Date.now() / 1000);
    if (c?.access_token && (c.expires_at ?? 0) > now + 3600) return { token: c.access_token, exp: c.expires_at!, iat: c.issued_at ?? 0 };
  }
  return exchange();
}

// one GET against Garmin, re-exchanging the key once on 401. Returns status + parsed body (null on failure).
let TOK: Tok | null = null;
async function gget(path: string, q: Record<string, string | number> = {}): Promise<{ status: number; body: unknown }> {
  const qs = new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)])).toString();
  const url = BASE + path + (qs ? '?' + qs : '');
  if (!TOK) TOK = await getToken();
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await timed(url, { headers: { Authorization: `Bearer ${TOK.token}`, Accept: 'application/json' } });
    if (r.status === 401 && attempt === 0) { await r.body?.cancel(); TOK = await getToken(true); continue; }
    if (r.status === 429) { await r.body?.cancel(); throw rateLimited(r); }
    let body: unknown = null;
    if (r.ok) { try { body = await r.json(); } catch (_e) { body = null; } } else { await r.body?.cancel(); }
    return { status: r.status, body };
  }
  return { status: 401, body: null };
}

// ---------- field pickers (ASSUMED names; see probe) ----------
type O = Record<string, unknown>;
const num = (x: unknown): number | null => (typeof x === 'number' && isFinite(x) ? x : typeof x === 'string' && x.trim() !== '' && isFinite(+x) ? +x : null);
const pick = (o: O | null | undefined, ...keys: string[]): unknown => {
  if (!o || typeof o !== 'object') return undefined;
  for (const k of keys) {
    const v = k.split('.').reduce<unknown>((a, p) => (a && typeof a === 'object' ? (a as O)[p] : undefined), o);
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
};
const pn = (o: O | null | undefined, ...k: string[]) => num(pick(o, ...k));
const r1 = (x: number | null) => (x == null ? null : Math.round(x * 10) / 10);
const dateOf = (o: O): string | null => {
  const v = pick(o, 'calendarDate', 'summaryDate', 'date', 'calendarDateLocal', 'startDate');
  if (typeof v === 'string' && isYmd(v.slice(0, 10))) return v.slice(0, 10);
  const ms = pn(o, 'date', 'timestampLocal');
  return ms && ms > 1e11 ? ymd(new Date(ms)) : null;
};
// every object in a reply that looks like a per-day record (a top-level array, or the first array one level down)
function records(body: unknown): O[] {
  if (Array.isArray(body)) return body.filter((x) => x && typeof x === 'object') as O[];
  if (body && typeof body === 'object') {
    const o = body as O;
    for (const v of Object.values(o)) if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') return records(v);
    if (dateOf(o)) return [o];
    for (const v of Object.values(o)) if (v && typeof v === 'object' && !Array.isArray(v) && dateOf(v as O)) return [o];
  }
  return [];
}

function trimActivity(a: O) {
  const type = String(pick(a, 'activityType.typeKey', 'activityTypeDTO.typeKey', 'activityType', 'sportType') ?? 'other');
  const start = String(pick(a, 'startTimeLocal', 'summaryDTO.startTimeLocal', 'startTime') ?? '').replace('T', ' ').slice(0, 19);
  const dist = pn(a, 'distance', 'summaryDTO.distance');                                     // metres
  const dur = pn(a, 'movingDuration', 'duration', 'elapsedDuration', 'summaryDTO.duration'); // seconds
  const speed = pn(a, 'averageSpeed', 'summaryDTO.averageSpeed');                            // m/s
  const isPace = /run|walk|hik/i.test(type);
  return {
    id: pick(a, 'activityId', 'id') as number | string | undefined,
    type,
    start,                                                     // local "YYYY-MM-DD HH:MM:SS"
    dur: dur == null ? 0 : Math.round(dur),
    dist: dist == null ? 0 : Math.round(dist),
    hr: pn(a, 'averageHR', 'averageHeartRate', 'summaryDTO.averageHR'),
    maxhr: pn(a, 'maxHR', 'maxHeartRate', 'summaryDTO.maxHR'),
    elev: r1(pn(a, 'elevationGain', 'totalElevationGain', 'summaryDTO.elevationGain')),
    pace: isPace && speed && speed > 0 ? Math.round(1000 / speed) : null,   // seconds per km, runs and walks only
    kcal: pn(a, 'calories', 'activeKilocalories', 'summaryDTO.calories'),
    name: String(pick(a, 'activityName', 'name') ?? '').slice(0, 60),
    manual: !!pick(a, 'manualActivity', 'manual'),             // typed in by hand: not device proof
    src: 'garmin',
  };
}
type Act = ReturnType<typeof trimActivity>;
// deep/light/rem/awake: minutes. bs/be: minutes after midnight you fell asleep and woke. hlo/hhi: Garmin's own HRV range for you.
// bbh/bbl: body battery high and low. im: intensity minutes (vigorous counts double, as Garmin does it).
type Day = { sleepMin?: number; sleepScore?: number; rhr?: number; hrv?: number; hrvStatus?: string; steps?: number; bb?: number; kg?: number;
  deep?: number; light?: number; rem?: number; awake?: number; bs?: number; be?: number; hlo?: number; hhi?: number; bbh?: number; bbl?: number;
  stress?: number; kcal?: number; akcal?: number; im?: number; floors?: number; resp?: number; spo2?: number; vo2?: number; fat?: number };

// field NAMES only (one level of nesting), never values
const fieldNames = (o: O): string[] => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? [k, ...Object.keys(v as O).slice(0, 20).map((s) => k + '.' + s)] : [k]).slice(0, 80);

async function fetchActivities(start: string, end: string): Promise<{ acts: Act[]; more: boolean }> {
  const acts: Act[] = [];
  let more = false;
  for (let p = 0; p < MAX_PAGES; p++) {
    const { status, body } = await gget(EP.activities, { start: p * PAGE, limit: PAGE, startDate: start, endDate: end });
    if (status >= 400) throw new HttpError(502, `Garmin activities failed (${status}).`, 'garmin_down');
    const list = records(body);
    list.forEach((a) => { const t = trimActivity(a); if (t.id != null && t.start.length >= 16) acts.push(t); });
    if (list.length < PAGE) break;
    if (p === MAX_PAGES - 1) more = true;
  }
  return { acts, more };
}

// each wellness source is optional: a failure is noted in `skipped` and the rest still sync
async function fetchWellness(start: string, end: string, skipped: string[]): Promise<Record<string, Day>> {
  const days: Record<string, Day> = {};
  let writes = 0;
  const set = (d: string | null, k: keyof Day, v: number | string | null | undefined) => {
    if (!d || v == null || v === '' || (typeof v === 'number' && !isFinite(v))) return;
    writes++;
    (days[d] ??= {} as Day)[k] = v as never;
  };
  const has = (d: string | null, k: keyof Day) => !!d && days[d]?.[k] != null;
  let limited: HttpError | null = null;
  const range = async (name: string, fn: (a: string, b: string) => Promise<{ status: number; body: unknown }>, each: (o: O) => void) => {
    try {
      let seen = 0, got = 0; let first: O | null = null;
      for (const [a, b] of chunks(start, end)) {
        if (limited) return;
        const { status, body } = await fn(a, b);
        if (status >= 400) { skipped.push(`${name} (${status})`); return; }
        const w = writes;   // the loop below never waits, so only this source's own writes are counted
        records(body).forEach((x) => { seen++; first ??= x; each({ ...((x.values && typeof x.values === 'object') ? x.values as O : {}), ...x }); });
        got += writes - w;
      }
      // Garmin answered but nothing was recognised: note the field NAMES (never values) in this function's log, so they can be added
      if (seen && first && !got && name !== 'steps') console.log('garmin fields not read:', name, fieldNames(first).join(' '));
    } catch (e) {
      if (e instanceof HttpError && e.code === 'rate_limited') { limited = e; return; }
      skipped.push(name);
    }
  };
  const path = (p: string, a: string, b: string) => p.replace('{start}', a).replace('{end}', b);
  const mins = (x: number | null) => (x == null ? null : Math.round(x / 60));
  // a local clock time, from epoch milliseconds already shifted to local, or an ISO string
  const clock = (v: unknown): number | null => {
    const n = num(v);
    if (n != null && n > 1e11) return Math.floor(n / 60000) % 1440;
    const m = typeof v === 'string' ? v.match(/T(\d\d):(\d\d)/) : null;
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const pos = (x: number | null) => (x != null && x > 0 ? x : null);   // Garmin uses -1 and -2 for "not enough data"
  const sleep = (o0: O) => {
    const dto = pick(o0, 'dailySleepDTO') as O | undefined;
    const o = dto ? { ...o0, ...dto } : o0;
    const d = dateOf(o) ?? dateOf(o0);
    set(d, 'sleepMin', mins(pos(pn(o, 'sleepTimeSeconds', 'totalSleepTimeInSeconds', 'sleepTimeInSeconds', 'totalSleepSeconds', 'durationInSeconds'))));
    set(d, 'sleepScore', pos(pn(o, 'sleepScores.overall.value', 'sleepScore', 'overallSleepScore.value', 'score')));
    set(d, 'deep', mins(pn(o, 'deepSleepSeconds', 'deepTime', 'deepSleepTimeInSeconds', 'deepSleepDurationInSeconds')));
    set(d, 'light', mins(pn(o, 'lightSleepSeconds', 'lightTime', 'lightSleepTimeInSeconds', 'lightSleepDurationInSeconds')));
    set(d, 'rem', mins(pn(o, 'remSleepSeconds', 'remTime', 'remSleepTimeInSeconds', 'remSleepInSeconds')));
    set(d, 'awake', mins(pn(o, 'awakeSleepSeconds', 'awakeTime', 'awakeTimeInSeconds', 'awakeDurationInSeconds')));
    set(d, 'bs', clock(pick(o, 'sleepStartTimestampLocal', 'localSleepStartTimeInMillis', 'sleepStartTimeLocal')));
    set(d, 'be', clock(pick(o, 'sleepEndTimestampLocal', 'localSleepEndTimeInMillis', 'sleepEndTimeLocal')));
    if (!has(d, 'rhr')) set(d, 'rhr', pos(pn(o, 'restingHeartRate')));
    if (!has(d, 'hrv')) set(d, 'hrv', pos(pn(o, 'avgOvernightHrv')));
    if (!has(d, 'resp')) set(d, 'resp', r1(pos(pn(o, 'averageRespirationValue', 'respiration'))));
    if (!has(d, 'spo2')) set(d, 'spo2', pos(pn(o, 'averageSpO2Value', 'spO2', 'averageSpo2')));
  };

  // every source at once. Each only fills its own fields, so the order they finish in doesn't matter
  await Promise.all([
    range('dailies', (a, b) => gget(EP.dailies, { startDate: a, endDate: b }), (o) => {
      const d = dateOf(o);
      set(d, 'steps', pn(o, 'totalSteps', 'steps'));
      const rh = pos(pn(o, 'restingHeartRate', 'restingHR')); if (rh != null) set(d, 'rhr', rh);
      set(d, 'bb', pos(pn(o, 'bodyBatteryMostRecentValue', 'bodyBatteryAtWakeTime')));
      set(d, 'bbh', pos(pn(o, 'bodyBatteryHighestValue', 'bodyBatteryHighest')));
      set(d, 'bbl', pos(pn(o, 'bodyBatteryLowestValue', 'bodyBatteryLowest')));
      if (!has(d, 'stress')) set(d, 'stress', pos(pn(o, 'averageStressLevel', 'avgStressLevel')));
      set(d, 'kcal', pos(pn(o, 'totalKilocalories', 'calories')));
      set(d, 'akcal', pos(pn(o, 'activeKilocalories', 'activeCalories')));
      set(d, 'floors', pn(o, 'floorsAscended', 'floorsClimbed'));
      const mo = pn(o, 'moderateIntensityMinutes'), vi = pn(o, 'vigorousIntensityMinutes');
      if (mo != null || vi != null) set(d, 'im', (mo ?? 0) + 2 * (vi ?? 0));
      if (!has(d, 'resp')) set(d, 'resp', r1(pos(pn(o, 'avgWakingRespirationValue'))));
      if (!has(d, 'spo2')) set(d, 'spo2', pos(pn(o, 'averageSpo2', 'averageSpO2')));
    }),
    range('steps', (a, b) => gget(path(EP.steps, a, b)), (o) => {
      const d = dateOf(o);
      if (!has(d, 'steps')) set(d, 'steps', pn(o, 'totalSteps', 'steps', 'value'));
    }),
    range('sleep', (a, b) => gget(EP.sleep, { startDate: a, endDate: b }), sleep),
    range('hrv', (a, b) => gget(path(EP.hrv, a, b)), (o) => {
      const d = dateOf(o);
      set(d, 'hrv', pos(pn(o, 'lastNightAvg', 'lastNight', 'hrvValue')));
      set(d, 'hlo', pos(pn(o, 'baseline.balancedLow'))); set(d, 'hhi', pos(pn(o, 'baseline.balancedUpper')));
      const st = pick(o, 'status', 'hrvStatus');
      if (typeof st === 'string') set(d, 'hrvStatus', st.toLowerCase().slice(0, 20));
    }),
    range('stress', (a, b) => gget(path(EP.stress, a, b)), (o) => {
      const v = pos(pn(o, 'overallStressLevel', 'averageStressLevel', 'avgStressLevel')); if (v != null) set(dateOf(o), 'stress', v);
    }),
    range('bodyBattery', (a, b) => gget(EP.bodyBattery, { startDate: a, endDate: b }), (o) => {
      const d = dateOf(o), va = pick(o, 'bodyBatteryValuesArray');
      // [[time, level], ...] or [[time, status, level], ...]: the level is the last number from 0 to 100
      const L = Array.isArray(va) ? va.map((x) => Array.isArray(x) ? x.slice(1).map(num).filter((n): n is number => n != null && n >= 0 && n <= 100).pop() : null).filter((n): n is number => n != null) : [];
      if (L.length) { if (!has(d, 'bbh')) set(d, 'bbh', Math.max(...L)); if (!has(d, 'bbl')) set(d, 'bbl', Math.min(...L)); if (!has(d, 'bb')) set(d, 'bb', L[L.length - 1]); }
    }),
    range('vo2', (a, b) => gget(path(EP.vo2, a, b)), (o) => {
      const g = (pick(o, 'generic') as O) ?? (pick(o, 'cycling') as O) ?? o;
      set(dateOf(g) ?? dateOf(o), 'vo2', r1(pos(pn(g, 'vo2MaxPreciseValue', 'vo2MaxValue', 'vo2Max'))));
    }),
    range('weight', (a, b) => gget(path(EP.weight, a, b), { includeAll: 'true' }), (o0) => {
      const o = (pick(o0, 'latestWeight') as O) ?? o0;
      const d = dateOf(o0) ?? dateOf(o);
      const w = pn(o, 'weight');                       // Garmin Connect usually reports grams
      if (w != null && w > 0) set(d, 'kg', w > 1000 ? r1(w / 1000) : r1(w));
      set(d, 'fat', r1(pos(pn(o, 'bodyFat'))));
    }),
  ]);
  // sleep stages for the last two nights, if the summaries left them out
  for (const d of [addDays(end, -1), addDays(end, -2)]) {
    if (limited || d < start || has(d, 'deep')) continue;
    try { const { status, body } = await gget(EP.sleepNight, { date: d }); if (status < 400 && body && typeof body === 'object') sleep(body as O); }
    catch (e) { if (e instanceof HttpError && e.code === 'rate_limited') limited = e; }
  }
  if (limited) { const l = limited as HttpError; l.extra.days = days; throw l; }
  // resting HR fallback, one call per recent day, only when the summaries didn't carry it (last 3 days at most)
  for (let d = end, i = 0; i < 3 && d >= start; d = addDays(d, -1), i++) {
    if (has(d, 'rhr')) continue;
    try {
      const { status, body } = await gget(EP.heartRate, { date: d });
      if (status < 400) set(d, 'rhr', pn(body as O, 'restingHeartRate'));
    } catch (e) { if (e instanceof HttpError && e.code === 'rate_limited') { e.extra.days = days; throw e; } }
  }
  return days;
}

function keyLife(t: Tok | null): { keyExpires: string | null; keyDaysLeft: number | null } {
  // 1) the optional secret; 2) inferred: a token cut short of its normal 24 h means the key ends when it does (FAQ:
  //    "valid for 24 hours or until the Personal API key expires, whichever occurs first")
  let exp: string | null = isYmd(KEY_EXPIRES) ? KEY_EXPIRES : null;
  if (!exp && t && t.iat && t.exp - t.iat < 23 * 3600) exp = ymd(new Date(t.exp * 1000));
  return { keyExpires: exp, keyDaysLeft: exp ? Math.ceil((Date.parse(exp + 'T00:00:00Z') - Date.now()) / DAY_MS) : null };
}

async function handle(action: string, body: O) {
  // status always answers 200 to the owner (a missing secret or table shows up in code/error), so the app can tell
  // "you are the owner, but something needs fixing" apart from "not the owner"
  if (action === 'status') {
    let c: Cache | null = null, reachable = false, error: string | null = null, code: string | null = null, t: Tok | null = null;
    try {
      if (!KEY) throw new HttpError(500, 'GARMIN_PERSONAL_KEY secret is not set.', 'not_configured');
      c = await readCache();
      t = await getToken(); reachable = true;
    } catch (e) { if (e instanceof HttpError) { error = e.message; code = e.code; } else throw e; }
    return { owner: true, connected: !!KEY, reachable, code, error, tokenExpiresAt: t ? t.exp * 1000 : null, lastSync: c?.last_sync ?? null, ...keyLife(t) };
  }

  if (action === 'sync') {
    // "today" for the owner: Australia runs ahead of UTC, so end a day later (a future end date is harmless)
    const end = addDays(ymd(new Date()), 1);
    const floor = addDays(end, -MAX_BACK_DAYS);
    const c = await readCache();
    let start = isYmd(body.since) ? body.since : c?.last_sync ? addDays(c.last_sync.slice(0, 10), -1) : addDays(end, -FIRST_SYNC_DAYS);
    if (start < floor) start = floor;
    if (start > end) start = end;
    const skipped: string[] = [];
    let limited = false, retry = 0;
    let acts: Act[] = [], more = false, days: Record<string, Day> = {};
    try {
      ({ acts, more } = await fetchActivities(start, end));
      days = await fetchWellness(start, end, skipped);
    } catch (e) {
      if (!(e instanceof HttpError && e.code === 'rate_limited')) throw e;
      if (!acts.length) throw e;      // nothing at all: the app backs off and tries later
      limited = true; retry = Number(e.extra.retryAfter) || 900;
      days = (e.extra.days as Record<string, Day>) ?? days;   // keep whatever arrived first
    }
    if (!limited) await writeCache({ last_sync: new Date().toISOString() });
    if (skipped.length) console.log('garmin skipped:', skipped.join(', '));
    return { schema: 2, since: start, until: end, more, rateLimited: limited, retryAfter: retry || undefined, skipped, activities: acts, days, ...keyLife(TOK) };
  }

  if (action === 'probe') {
    const out: { name: string; path: string; status: number | string; ok: boolean; records: number; keys: string[] }[] = [];
    let tokenOk = false, tokenErr: string | null = null;
    try { TOK = await getToken(true); tokenOk = true; } catch (e) { tokenErr = e instanceof HttpError ? e.code : 'error'; }
    if (tokenOk) {
      const end = ymd(new Date()), start = addDays(end, -6);
      const tries: [string, string, Record<string, string | number>][] = [
        ['activities', EP.activities, { start: 0, limit: 3, startDate: addDays(end, -30), endDate: end }],
        ['dailies', EP.dailies, { startDate: start, endDate: end }],
        ['steps', EP.steps.replace('{start}', start).replace('{end}', end), {}],
        ['sleep', EP.sleep, { startDate: start, endDate: end }],
        ['hrv', EP.hrv.replace('{start}', start).replace('{end}', end), {}],
        ['heartRate', EP.heartRate, { date: addDays(end, -1) }],
        ['weight', EP.weight.replace('{start}', addDays(end, -30)).replace('{end}', end), { includeAll: 'true' }],
        ['bodyBattery', EP.bodyBattery, { startDate: start, endDate: end }],
        ['stress', EP.stress.replace('{start}', start).replace('{end}', end), {}],
        ['vo2', EP.vo2.replace('{start}', addDays(end, -30)).replace('{end}', end), {}],
        ['sleepNight', EP.sleepNight, { date: addDays(end, -1) }],
      ];
      for (const [name, path, q] of tries) {
        try {
          const { status, body: b } = await gget(path, q);
          const recs = records(b);
          const first = recs[0] ?? (b && typeof b === 'object' && !Array.isArray(b) ? (b as O) : null);
          const keys = first ? fieldNames(first) : [];
          out.push({ name, path, status, ok: status < 400, records: recs.length, keys });
        } catch (e) {
          out.push({ name, path, status: e instanceof HttpError ? e.code : 'error', ok: false, records: 0, keys: [] });
          if (e instanceof HttpError && e.code === 'rate_limited') break;
        }
      }
    }
    return { tokenOk, tokenErr, base: BASE, endpoints: out };
  }

  throw new HttpError(400, 'Unknown action.', 'bad_request');
}

Deno.serve(async (req: Request) => {
  const h = cors(req);
  const json = (status: number, data: unknown) =>
    new Response(JSON.stringify(data), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return json(405, { error: 'Use POST.', code: 'method' });
  TOK = null;
  try {
    if (!SUPABASE_URL || !SERVICE_KEY) throw new HttpError(500, 'Server is missing its Supabase settings.', 'not_configured');
    // who is calling: their own Supabase session token, checked with Supabase
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!jwt) throw new HttpError(401, 'Sign in first.', 'auth');
    const { data: { user }, error } = await admin.auth.getUser(jwt);
    if (error || !user) throw new HttpError(401, 'Your session ran out. Sign in again.', 'auth');
    // owner only. Anyone else (or a missing OWNER_UID) gets the same bare 403, so nothing about the setup leaks.
    if (!OWNER_UID || user.id !== OWNER_UID) return json(403, { code: 'not_owner' });
    let body: O = {};
    try { body = await req.json(); } catch (_e) { throw new HttpError(400, 'Send JSON.', 'bad_request'); }
    const action = typeof body.action === 'string' ? body.action : '';
    if (!KEY && action !== 'status') throw new HttpError(500, 'GARMIN_PERSONAL_KEY secret is not set.', 'not_configured');
    return json(200, await handle(action, body));
  } catch (e) {
    if (e instanceof HttpError) return json(e.status, { error: e.message, code: e.code, ...e.extra });
    console.error(e);
    return json(500, { error: 'Something went wrong. Try again.', code: 'error' });
  }
});
