// iPhone app only: window.SDN is how the hub talks to the phone (ios/App/Bridge.swift). The website never loads this.
(function () {
  const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sd;
  if (!h) return;
  const ask = (m, a) => h.postMessage({ m, a: a || {} });
  const hm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const h12 = n => { const x = Math.floor(n / 60), m = n % 60; return `${x % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${x < 12 ? 'am' : 'pm'}`; };
  const LATE = 21 * 60 + 45, EARLY = 5 * 60 + 30;
  // The same reminders, times and wording as supabase/functions/reminders, worked out for the next seven days.
  // Today knows what's already done. Later days only get the ones that don't depend on it, and are redone each time the app opens.
  function nudges(p, now = Date.now()) {
    const on = k => (p.prefs || {})[k] !== false, T = p.t || {}, z = k => (T.z || {})[k] !== false, L = [];
    const day0 = T.d || Object.keys(p.days || {}).sort()[0]; if (!day0) return L;
    for (let i = 0; i < 7; i++) {
      const [Y, M, D] = day0.split('-').map(Number), base = new Date(Y, M - 1, D + i);
      const d = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
      const today = i === 0, x = (p.days || {})[d] || {}, at = hm(x.at), q = today ? T.q || {} : {}, m = (p.food || {})[d] || [0, 0, 0, 0], A = [];
      const add = (k, min, title, body, zone) => { if (min >= EARLY && min < LATE) A.push({ id: d + k, k, min, title, body, zone, at: new Date(base.getFullYear(), base.getMonth(), base.getDate(), Math.floor(min / 60), min % 60).getTime() }); };
      if (x.tr && !x.done && at != null) {
        if (on('plan')) add('plan', Math.max(EARLY, Math.min(420, at - 45)), `Today: ${x.tr}`, `Planned for ${h12(at)}. Lock it in.`, 'forge');
        if (on('train')) add('train', at + 120, "Log today's session", `${x.tr} was on for ${h12(at)}. Done it? Tick it off. Skipped? Log that too, honest records only.`, 'forge');
      }
      if (on('meals') && p.lab !== false && z('lab')) {
        if (!m[0]) add('brekkie', 600, 'Log your breakfast', 'Two taps now beats guessing tonight.', 'lab');
        if (!m[1]) add('lunch', 810, 'Lunch logged?', 'Get it in the Lab while you remember what it was.', 'lab');
        if (!m[3]) add('dinner', 1185, 'Log dinner', "Close out the day's food. Protein target is waiting.", 'lab');
      }
      if (today) {
        if (on('snap') && +T.ph > 0) add('snap', 1110, 'Your XP needs a photo', +T.ph > 1 ? `${+T.ph} things today still need a photo to count.` : 'One photo and it counts. Takes ten seconds.', 'hq');
        if (on('dojo') && z('dojo') && q.std === 0) add('dojo', 1200, 'Standards check', 'Tick off what you kept today in the Dojo.', 'dojo');
        if (on('vault') && z('vault') && q.track === 0) add('vault', 1230, "Log today's spending", 'Thirty seconds in the Vault. Know where it went.', 'vault');
        if (on('sanctum') && z('sanctum') && q.sn === 0) add('sanctum', 1260, 'Before bed', 'Three gratitudes and a few lines in the Dojo.', 'sanctum');
        if (on('streak') && +T.streak >= 2 && +T.left > 0) add('streak', 1275, `${+T.streak}-day streak on the line`, `${+T.left} thing${+T.left > 1 ? 's' : ''} left today. Don't hand it back.`, 'hq');
        const c = T.ck; if (on('checkin') && c) add('checkin', 600, c.m ? `Day ${c.m} check-in` : 'Lock in where you started', c.m ? `${c.n || 'Progress'}: same photos, same numbers as day one. See how far you've come.` : `${c.n || 'Day 3'}: thirty seconds now, and in a few months you'll see exactly how far you've come.`, 'hq');
      }
      if (on('weekly') && base.getDay() === 0) add('weekly', 1080, "Week's nearly done", 'See how you went and set up next week.', 'hq');
      // at least an hour apart, eight a day at most. When two clash, the one that matters more stays
      const rank = ['streak', 'checkin', 'train', 'plan', 'snap', 'weekly', 'dinner', 'sanctum', 'vault', 'dojo', 'lunch', 'brekkie'], keep = [];
      A.sort((a, b) => rank.indexOf(a.k) - rank.indexOf(b.k)).forEach(a => { if (keep.length < 8 && keep.every(b => Math.abs(a.min - b.min) >= 60)) keep.push(a); });
      L.push(...keep);
    }
    return L.filter(a => a.at > now + 6e4).sort((a, b) => a.at - b.at).slice(0, 60);
  }
  window.SDN = {
    strava: 'staydelusional://alexmcfatty.github.io/strava',
    notif: k => ask('notif', { k }), settings: () => ask('settings'), plan: list => ask('plan', { list }), nudges,
    healthAsk: () => ask('healthAsk'), health: days => ask('health', { days: Math.round(days) }),
  };
  // Siege plays sideways, so the phone turns for it and turns back after. Haven, its other half, stays upright
  const root = document.documentElement, her = () => { try { return !!HER; } catch (e) { return false; } };
  new MutationObserver(() => ask('turn', { on: root.dataset.zone === 'siege' && !her() }).catch(() => {})).observe(root, { attributes: true, attributeFilter: ['data-zone'] });
  // The server functions only answer the website's address, so those calls go through the phone
  const FN = ((window.MC_CONFIG || {}).SUPABASE_URL || '') + '/functions/v1/', real = window.fetch.bind(window);
  window.fetch = (u, o = {}) => {
    const s = typeof u === 'string' ? u : u && u.url || String(u);
    if (FN.length < 20 || !s.startsWith(FN)) return real(u, o);
    return ask('call', { url: s, method: o.method || 'GET', body: typeof o.body === 'string' ? o.body : '', headers: Object.fromEntries(new Headers(o.headers || {})) })
      .then(r => new Response(r.status === 204 ? null : r.body, { status: r.status || 502, headers: { 'Content-Type': 'application/json' } }), () => { throw new TypeError('Load failed'); });
  };
})();
