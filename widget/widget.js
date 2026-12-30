// Stay Delusional: the next planned meal with "Ate it", what is left to eat today, and the day's session.
// The app sends 7 days ahead. A tap waits on the server until the app opens and writes it into the food log.
const API = "https://dfqnzshyxxysrmofgsfq.supabase.co/functions/v1/widget";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const GOLD = "#E3BC63", { t, second, main, quiet, round, root } = system({ ground: "#0B0B0D", well: "#1D1E22", ink: "#F5F2EB", gray: "#F5F2EBB3", accent: GOLD, muted: "#F5F2EB99" });
const INK = "#F5F2EB", EMPTY = { color: INK, opacity: 0.2 }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const base = { ...root, align: "leading", spacing: 0 };
const key = (ctx, add = 0) => { const d = new Date(ctx.now), x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 12); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const minute = ctx => { const d = new Date(ctx.now); return d.getHours() * 60 + d.getMinutes(); };
const clock = (ctx, m) => { const h = Math.floor(m / 60) % 24, q = String(m % 60).padStart(2, "0"); return ctx.units.hours === 24 ? h + ":" + q : (h % 12 || 12) + (m % 60 ? ":" + q : "") + (h < 12 ? " am" : " pm"); };
const num = (ctx, n) => Math.round(n).toLocaleString(ctx.locale);
// the day as it stands: what the server sent, with the taps that it has not had yet
const dayOf = (ctx, d = key(ctx)) => {
  const x = ctx.state.days?.[d]; if (!x) return null;
  const e = [...(x.e ?? [0, 0])], meals = (x.m ?? []).map(m => { const o = ctx.state.out.find(o => o.d === d && o.i === m.i); if (!o || o.on === !!m.z) return m; const s = o.on ? 1 : -1; e[0] += s * m.k; e[1] += s * m.p; return { ...m, z: o.on ? 1 : 0 }; });
  return { d, meals, runs: x.r ?? [], left: x.g ? [x.g[0] - e[0], x.g[1] - e[1]] : null };
};
const nextMeal = (ctx, day) => { const open = (day?.meals ?? []).filter(m => !m.z), now = minute(ctx); return open.find(m => m.t >= now - 90) ?? open.at(-1); };
const slot = m => m.s.split(",")[0];
// "Scrambled eggs, sourdough, orange, milk" in few letters: whole ingredients from the front
const brief = (s, max) => { if (s.length <= max) return s; let o = ""; for (const p of s.split(/(?=, | and )/)) { if ((o + p).length > max) break; o += p; } return o || s; };
const session = r => (r.k === "rest" ? "Rest day" : r.z ? r.n + " done" : r.n + (r.h && !r.n.includes(r.h) ? ", " + r.h : ""));
const ICON = { run: "person-simple-run", ride: "person-simple-bike", swim: "person-simple-swim", gym: "barbell", rest: "bed" };
const SAY = { run: "Run", ride: "Ride", swim: "Swim", gym: "Gym", rest: "Rest" };
const send = async (ctx, q, body) => {
  const r = await fetch(API + q, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(ctx.state.id ? { "x-widget-token": ctx.state.id } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!r.ok) throw new Error("HTTP " + r.status + " for the plan: " + (await r.text()).slice(0, 200));
  return r.json();
};
const take = (ctx, r) => {
  const s = ctx.state;
  if (r.s === "ok") Object.assign(s, { step: "on", code: "", days: Object.fromEntries(Object.entries(r.days ?? {}).slice(0, 7).map(([d, x]) => [d, { ...x, m: (x.m ?? []).slice(0, 8), r: (x.r ?? []).slice(0, 3) }])) });
  if (r.s === "new" && s.step !== "off") Object.assign(s, { step: "off", days: null, out: [], id: "", code: "" });
};
widget = {
  layout: 2,
  initialState: { step: "off", id: "", code: "", days: null, out: [] },
  refreshMinutes: 30,
  async load(ctx) {
    const s = ctx.state;                                                 // not linked yet: the server answers "new", and nothing changes
    const out = [...s.out], r = await send(ctx, out.length ? "?a=ate&d=" + key(ctx) : "?a=list&d=" + key(ctx), out.length ? { l: out } : null);
    take(ctx, r); if (r.s === "ok") s.out = s.out.filter(o => !out.some(x => x.at === o.at && x.i === o.i));
  },
  actions: {
    async pair(ctx) { const r = await send(ctx, "?a=pair", {}); if (r.s === "pair") Object.assign(ctx.state, { step: "code", id: r.t, code: r.c }); },
    async refresh(ctx) { await widget.load(ctx); },
    async ate(ctx, a) {
      const day = dayOf(ctx), i = a?.i ?? nextMeal(ctx, day)?.i, m = day?.meals.find(m => m.i === i), on = a?.on ?? true;
      if (!m || !!m.z === on) return;                                   // an old picture, or logged already
      ctx.state.out = [...ctx.state.out.filter(o => !(o.d === day.d && o.i === i)), { d: day.d, i, on, at: Date.now() }].slice(-40);
      try { await widget.load(ctx); } catch (e) {}                      // no signal: the tap is kept and sent at the next load
    },
  },
  timeline(ctx) {
    const at = m => { const d = new Date(ctx.now); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime() + 1000; };
    return [...(dayOf(ctx)?.meals ?? []).map(m => at(m.t + 90)), at(1440), at(2880)].filter(x => x > ctx.now).sort((a, b) => a - b).map(x => ({ at: x, state: {} }));
  },
  relevantNow(ctx) { const m = nextMeal(ctx, dayOf(ctx)); return !!m && Math.abs(minute(ctx) - m.t) <= 45; },
  leftOut: { small: ["refresh"] },   // it loads by itself, and with each tap
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, small = f === "small", big = f === "large" || f === "extraLarge", wide = f === "extraWide";
    const gap = () => Spacer({ minLength: 0 }), btn = (label, action, args, o = {}) => main(label, action, args, { height: small ? 36 : 40, background: GOLD, ...o });
    // Not linked yet: get a code, type it into the app, come back.
    if (s.step !== "on") {
      const code = s.step === "code", say = code ? (big || wide ? "App settings, Connections, Home Screen widget" : "App settings, Connections") : "Meals, protein and training";
      const words = VStack({ align: "leading", spacing: small ? 4 : 6 }, code ? t(s.code, small ? 20 : 34, "bold", { accentable: true }) : t("Stay Delusional", small ? 15 : 28, "bold"), second(say, small ? 13 : 15, { lineLimit: 2, ...LEFT }));
      const go = code ? btn("Done", "refresh", {}, small ? { maxWidth: "infinity" } : { width: 120 }) : btn("Get code", "pair", {}, small ? { maxWidth: "infinity" } : { width: 140 });
      const row = small ? HStack({ margin: -4 }, go) : HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, go, code ? quiet("New code", "pair", {}, { height: 40 }) : null);
      const art = big || wide ? ZStack({ ...FULL }, VStack({ spacing: 12 }, [1, 1, 0.3, 0.3].map(o => Capsule({ fill: { color: GOLD, opacity: o }, width: wide ? 420 : W - 40, height: wide ? 36 : f === "extraLarge" ? 52 : 28 })))) : gap();
      return VStack(base, f === "medium" ? HStack({ spacing: 12, maxWidth: "infinity" }, words, Icon("fork-knife", { font: 48, style: "fill", color: GOLD, label: "Meals" })) : words, art, row);
    }
    const day = dayOf(ctx), next = nextMeal(ctx, day), meals = day?.meals ?? [];
    const refresh = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "topTrailing" });
    // Nothing sent for this day: the app has not been opened for a week, or has no plan.
    if (!day || (!meals.length && !day.runs.length)) return VStack(base, t("No plan for today", small ? 15 : 20, "semibold", { ...LEFT, lineLimit: 2 }), second("Open Stay Delusional to send it", small ? 13 : 15, { ...LEFT, lineLimit: 3, padding: { top: 4 } }),
      big || wide ? ZStack(FULL, Icon("fork-knife", { font: 48, color: GOLD, label: "Meals" })) : gap(), HStack({ margin: { horizontal: -4, bottom: -4 } }, btn("Refresh", "refresh", {}, { width: small ? W - 32 : 120 })));
    const total = meals.reduce((a, m) => a + m.k, 0) || 1, n = meals.filter(m => m.z).length;
    // THE DAY BAR: a block for each meal, as wide as its share of the day's food, solid once eaten.
    const bar = (w, h) => { const room = w - 4 * (meals.length - 1); return HStack({ spacing: 4, label: n + " of " + meals.length + " meals eaten", privacy: true }, meals.map(m => RoundedRectangle({ radius: h / 3, fill: m.z ? GOLD : EMPTY, width: Math.max(8, Math.floor(room * m.k / total)), height: h }))); };
    const [kcal, protein] = day.left ?? [0, 0], kcalWords = kcal >= 0 ? num(ctx, kcal) + " kcal left" : num(ctx, -kcal) + " kcal over";
    const runs = day.runs;
    const sport = (r, font = 13) => HStack({ spacing: 6 }, Icon(ICON[r.k] ?? "barbell", { font: 17, color: GOLD, label: SAY[r.k] ?? "Session" }), t(brief(session(r), 32), font, "semibold"));
    const tick = m => Icon(m.z ? "check-circle" : "circle", { font: 20, style: m.z ? "fill" : "bold", color: m.z || m === next ? GOLD : { color: INK, opacity: 0.6 }, label: (m.z ? "Eaten, " : "Not eaten, ") + m.n, effect: { value: m.z ? 1 : 0 } });
    // The meal that is due comes first, then what is still to eat, then what is eaten.
    const order = [...meals].sort((a, b) => (b === next) - (a === next) || !!a.z - !!b.z || a.t - b.t);
    if (small) {
      const page = H - 64, cell = (top, name, ...foot) => VStack({ align: "leading", spacing: 0, height: page, maxWidth: "infinity" }, second(top, 13, { ...LEFT, minScale: 0.85 }), t(name, 15, "semibold", { ...LEFT, lineLimit: 2, lineGap: 0, padding: { top: 1 }, accentable: true }), gap(), ...foot);
      const eat = m => cell(m.z ? slot(m) + ", eaten" : slot(m) + ", " + clock(ctx, m.t), brief(m.n, 22), HStack({ margin: { horizontal: -4 } }, m.z ? quiet("Undo", "ate", { i: m.i, on: false }, { height: 36, maxWidth: "infinity", label: m.n }) : btn("Ate it", "ate", { i: m.i, on: true }, { maxWidth: "infinity", label: m.n })));
      const train = r => cell(r.z ? "Training" : "Today", brief(session(r), 24), Icon(ICON[r.k] ?? "barbell", { font: 28, color: GOLD, label: SAY[r.k] ?? "Session" }));
      return VStack({ ...base, padding: { horizontal: 4 } }, List({ id: "day", spacing: 0 }, Header({ height: 32 }, meals.length ? HStack({ maxWidth: "infinity", frameAlign: "leading" }, bar(64, 10)) : t("Today", 15, "semibold", LEFT)), order.map(eat), runs.map(train)));
    }
    if (f === "medium") { const lw = 122;
      const facts = VStack({ align: "leading", spacing: 0, width: lw, height: H - 40 },
        ZStack({ align: "topTrailing", width: lw }, HStack({ width: lw, frameAlign: "leading" }, t(protein > 0 ? num(ctx, protein) + " g" : "Done", 28, "bold", { accentable: true, privacy: true, contentTransition: "numericText" })), refresh),
        second(protein > 0 ? "protein left" : "protein", 15), second(kcalWords, 13, { privacy: true, padding: { top: 6 } }), gap(),
        runs.slice(0, 2).map(r => HStack({ spacing: 6, height: 20 }, Icon(ICON[r.k] ?? "barbell", { font: 17, color: GOLD, label: SAY[r.k] ?? "Session" }), t(r.k === "rest" ? "Rest day" : brief(r.n, 13), 13, "semibold"))));
      const rows = List({ id: "meals", spacing: 0 }, order.map(m => Button({ action: "ate", args: { i: m.i, on: !m.z } }, HStack({ spacing: 8, height: 32, maxWidth: "infinity" }, tick(m), t(brief(m.n, 17), 13, m === next ? "bold" : "regular", { ...LEFT, color: m.z ? "#F5F2EB99" : INK })))));
      return HStack({ ...base, spacing: 16, align: "center", padding: { horizontal: 4 } }, meals.length ? rows : VStack({ ...FULL }, second("No meals planned", 13)), facts);
    }
    // Large and up: the hero, the day bar, every meal as a row to tick.
    const w = wide ? (W - 72) / 2 : W - 40;
    const hero = VStack({ align: "leading", spacing: 0, height: 60 }, second(protein > 0 ? "Protein left today" : "Protein today", 15), HStack({ align: "baseline", spacing: 12, maxWidth: "infinity", frameAlign: "leading" }, t(protein > 0 ? num(ctx, protein) + " g" : "Done", 34, "bold", { contentTransition: "numericText", accentable: true, privacy: true }), second(kcalWords, 15, { privacy: true })));
    const top = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, ZStack({ align: "topTrailing", maxWidth: "infinity" }, HStack({ maxWidth: "infinity", frameAlign: "leading" }, hero), wide ? null : refresh), meals.length ? bar(w, 14) : null);
    const pitch = f === "large" ? 50 : 52;
    const row = m => Button({ action: "ate", args: { i: m.i, on: !m.z } }, HStack({ spacing: 12, height: pitch, maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, t(brief(m.n, 32), 15, m === next ? "bold" : "semibold", { ...LEFT, color: m.z ? "#F5F2EB99" : INK }), second(slot(m) + ", " + clock(ctx, m.t) + " · " + Math.round(m.p) + " g", 15, LEFT)),
tick(m)));
    const list = List({ id: "meals", spacing: 0 }, meals.map(row)), foot = VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading" }, runs.slice(0, 2).map(r => sport(r, 15)));
    // The week ahead, a day per line.
    const week = k => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, Array.from({ length: k }, (_, i) => dayOf(ctx, key(ctx, i + 1))).filter(d => d?.runs.length).map(d => HStack({ spacing: 8, height: wide ? 32 : 28, maxWidth: "infinity" },
      second(new Intl.DateTimeFormat(ctx.locale, { weekday: "short" }).format(new Date(d.d + "T12:00")), 13, { width: 34, frameAlign: "leading" }), Icon(ICON[d.runs[0].k] ?? "barbell", { font: 17, color: d.runs[0].k === "rest" ? { color: INK, opacity: 0.6 } : GOLD, label: SAY[d.runs[0].k] ?? "Session" }), t(d.runs.map(r => (r.k === "rest" ? "Rest day" : r.n)).join(" + "), 13, "semibold", LEFT))));
    if (wide) return HStack({ ...base, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 8, width: w, maxHeight: "infinity" }, top, list), VStack({ align: "leading", spacing: 12, width: w, maxHeight: "infinity" }, ZStack({ align: "topTrailing", maxWidth: "infinity" }, HStack({ maxWidth: "infinity", frameAlign: "topLeading" }, second("Today", 15)), refresh), foot, second("Next days", 15, { padding: { top: 4 } }), week(5), gap()));
    if (f === "extraLarge") return VStack({ ...base, spacing: 12 }, top, foot, week(5), list);
    return VStack({ ...base, spacing: 10 }, top, HStack({ maxWidth: "infinity", frameAlign: "leading" }, runs.length ? t(runs.slice(0, 2).map(r => (r.k === "rest" ? "Rest day" : r.n + (r.z ? " done" : ""))).join(" + "), 13, "semibold", { ...LEFT, color: GOLD }) : null), list);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const d = dayOf(ctx), g = ctx.state.days?.[key(ctx)]?.g?.[1]; return g ? Gauge({ value: Math.max(0, Math.min(g, g - d.left[1])), max: g, valueLabel: String(Math.max(0, Math.round(d.left[1]))), label: "g left", style: "circularCapacity", privacy: true }) : Icon("fork-knife", { font: 24, label: "Meals" }); },
    rectangular: ctx => { const d = dayOf(ctx), m = nextMeal(ctx, d), r = d?.runs.find(r => !r.z) ?? d?.runs[0], L = { font: 15, lineLimit: 1 };
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(m ? slot(m) + ", " + clock(ctx, m.t) : d?.meals.length ? "All meals eaten" : "Next meal", { ...L, weight: "semibold", minScale: 0.7 }), Text(m ? brief(m.n, 20) : d ? "Nothing left today" : "Open the widget", L), r ? Text(session(r), { ...L, color: "secondary" }) : null); },
    inline: ctx => { const d = dayOf(ctx); return Text(!d?.left ? "Stay Delusional" : d.left[1] > 0 ? Math.round(d.left[1]) + " g protein left" : "Protein done", { privacy: true }); },
  },
  control: ctx => { const m = nextMeal(ctx, dayOf(ctx)); return { title: "Ate it", value: m ? slot(m).slice(0, 14) : "Meals", icon: "fork-knife", action: "ate" }; },
};
