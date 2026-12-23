// Main character: Supabase adapters for the website version.
// Load after the hub page (index.html) and after supabase-js, once the person is signed in:
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//   <script src="supabase-adapter.js"></script>
//   connectMainCharacter(createClient(SUPABASE_URL, SUPABASE_ANON_KEY))
// The hub already exposes the two plug points it needs: window.MainCharacterSync and window.MainCharacterSocial.
//
// What the database decides, not the phone (see schema.sql):
//   * who can see friends-only posts and photos (people you've both connected with)
//   * XP, level, streak and weekly XP: the phone only says "I did X" via claim(); the server scores it
//   * one group per zone, 20 people per group

async function connectMainCharacter(sb) {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Sign in first');
  const uid = user.id;
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const lvOf = x => { let L = 1; while (75 * (L + 1) * L <= x) L++; return L; };   // same curve as the hub
  const debounce = (fn, ms = 400) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };

  // Asking the server for points. Each thing is sent once per session; the server dedupes and caps anyway.
  const claimed = new Set();
  async function claim(kind, ref = '') {
    const k = kind + '|' + ref;
    if (claimed.has(k)) return;
    claimed.add(k);
    const { error } = await sb.rpc('claim', { p_kind: kind, p_ref: ref });
    if (error) claimed.delete(k);
  }
  function claimTicks(key, raw) {
    let v; try { v = JSON.parse(raw); } catch (e) { return; }
    if (!v) return;
    const t = ymd(new Date());
    if (key === 'ds.v1') ((v.done || {})[t] || []).forEach(id => claim('tick_dojo', String(id)));
    if (key === 'sn.v1') ((v.done || {})[t] || []).forEach(id => claim('tick_sanctum', String(id)));
    if (key === 'hub.log.v1' && (((v.d || {})[t] || {}).sp || []).length) claim('tick_vault', 'spend');
  }

  // 1. Saves: every tool's data, key by key, newest wins
  window.MainCharacterSync.connect({
    async pull() {
      const { data, error } = await sb.from('saves').select('key,value,at').eq('user_id', uid);
      if (error) throw error;
      return data;
    },
    async push(rows) {
      const { error } = await sb.from('saves').upsert(
        rows.map(r => ({ user_id: uid, key: r.key, value: r.del ? null : r.value, at: r.at, updated_at: new Date().toISOString() })),
        { onConflict: 'user_id,key' });
      if (error) throw error;
      rows.forEach(r => { if (!r.del) claimTicks(r.key, r.value); });
    },
    onChange(cb) {
      sb.channel('saves-' + uid)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'saves', filter: 'user_id=eq.' + uid },
            p => p.new && cb([{ key: p.new.key, value: p.new.value, at: Number(p.new.at) }]))
        .subscribe();
    },
  });

  // 1b. Watch data written by the Garmin / Strava sync jobs merges into the Body data card (your own eyes only)
  try {
    const [{ data: acts }, { data: nights }] = await Promise.all([
      sb.from('activities').select('*').eq('user_id', uid),
      sb.from('sleep').select('*').eq('user_id', uid)]);
    const v = JSON.parse(localStorage.getItem('hub.vitals.v1') || '{}'), a = v.a || [], s = v.s || [];
    (acts || []).forEach(x => { if (!a.some(y => y.ext === x.ext_id)) a.push({ id: x.ext_id, ext: x.ext_id, date: x.date, type: x.type, min: x.min, km: x.km, hr: x.hr, src: x.src }); });
    (nights || []).forEach(x => { const i = s.findIndex(y => y.date === x.date); const row = { date: x.date, h: Number(x.h), sc: x.sc, src: x.src }; if (i < 0) s.push(row); else if (s[i].src !== 'manual') s[i] = row; });
    localStorage.setItem('hub.vitals.v1', JSON.stringify({ a, s }));
    window.MainCharacterSync.scan();
  } catch (e) { /* watch data is optional */ }

  // 1c. People: the hub speaks in outbox documents {uid, out:{to:[{t,at}]}, req:{to:{at,t}}}.
  // Here they become private rows (connects, messages) that only the two people involved can read.
  let sentUpTo = 0; const gwUpTo = {};
  async function putMsgs(row) {
    // Each section runs on its own, so one refusal (say, a friend request) never blocks messages, posts or check-ins.
    let firstErr = null; const step = async f => { try { await f(); } catch (e) { firstErr = firstErr || e; } };
    await step(async () => {
      // connects has no UPDATE policy, so a repeat upsert must skip rows that already exist instead of updating them
      const reqs = Object.entries(row.req || {}).map(([to, r]) => ({ from_uid: uid, to_uid: to, t: r.t || null, at: r.at }));
      if (reqs.length) { const { error } = await sb.from('connects').upsert(reqs, { onConflict: 'from_uid,to_uid', ignoreDuplicates: true }); if (error) throw error; }
    });
    await step(async () => {
      if (row.ci || row.nd) {
        const { error } = await sb.from('checkins').upsert({ uid, data: row.ci || {}, nudges: row.nd || {} }); if (error) throw error;
        if (row.ci && row.ci.w) claim('checkin', String(row.ci.w));
      }
    });
    for (const [k, posts] of Object.entries(row.gw || {})) {   // gw = {groupKey: [{t, at}]}
      await step(async () => {
        const newPosts = (posts || []).filter(x => x.at > (gwUpTo[k] || 0)).map(x => ({ uid, grp: k, t: x.t, at: x.at }));
        if (newPosts.length) { const { error } = await sb.from('group_posts').insert(newPosts); if (error) throw error; gwUpTo[k] = Math.max(...newPosts.map(x => x.at)); }
      });
    }
    await step(async () => {
      const fresh = Object.entries(row.out || {}).flatMap(([to, a]) => (a || []).filter(m => m.at > sentUpTo).map(m => ({ from_uid: uid, to_uid: to, t: m.t, at: m.at })));
      if (fresh.length) { const { error } = await sb.from('messages').insert(fresh); if (error) throw error; sentUpTo = Math.max(...fresh.map(m => m.at)); }
    });
    if (firstErr) throw firstErr;
  }
  function watchMsgs(onRows, onErr) {
    const load = async () => {
      const [{ data: cs, error: e1 }, { data: ms, error: e2 }, { data: ck }] = await Promise.all([
        sb.from('connects').select('*'), sb.from('messages').select('*').order('at').limit(2000), sb.from('checkins').select('*')]);
      const { data: gp } = await sb.from('group_posts').select('*').order('at', { ascending: false }).limit(200);
      if (e1 || e2) return onErr && onErr(e1 || e2);
      const docs = {}, doc = u => docs[u] = docs[u] || { uid: u, out: {}, req: {} };
      cs.forEach(c => doc(c.from_uid).req[c.to_uid] = { at: Number(c.at), t: c.t || '' });
      ms.forEach(m => { const o = doc(m.from_uid).out; (o[m.to_uid] = o[m.to_uid] || []).push({ t: m.t, at: Number(m.at) }); });
      (gp || []).reverse().forEach(x => { const d = doc(x.uid); d.gw = d.gw || {}; (d.gw[x.grp] = d.gw[x.grp] || []).push({ t: x.t, at: Number(x.at) }); if (x.uid === uid) gwUpTo[x.grp] = Math.max(gwUpTo[x.grp] || 0, Number(x.at)); });
      (ck || []).forEach(c => { const d = doc(c.uid); d.ci = c.data && c.data.w ? c.data : null; d.nd = c.nudges || {}; });
      sentUpTo = Math.max(sentUpTo, ...ms.filter(m => m.from_uid === uid).map(m => Number(m.at)), 0);
      onRows(Object.values(docs));
    };
    const go = debounce(load);
    load();
    const ch = sb.channel('msgs-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'connects' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'checkins' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_posts' }, go).subscribe();
    return () => sb.removeChannel(ch);
  }

  // 2a. Photos. Public posts: public bucket. Friends posts ('private' in the hub): private bucket, signed links.
  //     Image ids stay one safe segment: "<uid>_<file>" or "f_<uid>_<file>".
  const signed = {};                                  // id -> signed link, refreshed on every feed load
  const pathOf = id => id.startsWith('f_') ? id.slice(2).replace('_', '/') : id.replace('_', '/');
  const bucketOf = id => id.startsWith('f_') ? 'proof-friends' : 'proof';
  async function signAll(ids) {
    const need = ids.filter(id => id && id.startsWith('f_'));
    if (!need.length) return;
    const { data } = await sb.storage.from('proof-friends').createSignedUrls(need.map(pathOf), 3600);
    (data || []).forEach((x, i) => { if (x && x.signedUrl) signed[need[i]] = x.signedUrl; });
  }

  // 2b. Posts: the hub sends one document {tag, lv, posts:[...]}; here each post is its own row,
  //     and the database decides who can read it.
  let myPostIds = null;
  async function putFeed(row) {
    const posts = (row.posts || []).filter(p => p && p.id);
    const rows = posts.map(p => ({ uid, id: String(p.id), vis: p.vis === 'private' ? 'friends' : 'public', data: p }));
    if (rows.length) { const { error } = await sb.from('posts').upsert(rows, { onConflict: 'uid,id' }); if (error) throw error; }
    if (!myPostIds) { const { data } = await sb.from('posts').select('id').eq('uid', uid); myPostIds = new Set((data || []).map(x => x.id)); }
    const keep = new Set(rows.map(r => r.id)), gone = [...myPostIds].filter(id => !keep.has(id));
    if (gone.length) await sb.from('posts').delete().eq('uid', uid).in('id', gone);
    myPostIds = keep;
    // photo posts ask for points; the server checks the photo is real, fresh and theirs
    posts.forEach(p => { if (p.img && p.z && Date.now() - (p.proofAt || p.at || 0) < 6 * 36e5) claim('photo_' + p.z, pathOf(p.img)); });
  }
  function watchFeed(onRows, onErr) {
    const load = async () => {
      const [{ data: ps, error }, { data: pl }, { data: sc }] = await Promise.all([
        sb.from('posts').select('uid,id,vis,data').order('created_at', { ascending: false }).limit(1000),
        sb.from('players').select('uid,data'), sb.from('scores').select('user_id,xp')]);
      if (error) return onErr && onErr(error);
      const who = {}; (pl || []).forEach(r => who[r.uid] = r.data || {});
      const lv = {}; (sc || []).forEach(r => lv[r.user_id] = lvOf(r.xp || 0));   // level from the server, not the phone
      await signAll(ps.map(p => p.data && p.data.img));
      const docs = {};
      ps.reverse().forEach(p => {
        const d = docs[p.uid] = docs[p.uid] || { uid: p.uid, tag: (who[p.uid] || {}).tag, lv: lv[p.uid] || 1, posts: [] };
        d.posts.push({ ...p.data, id: p.id, vis: p.vis === 'friends' ? 'private' : 'public' });
      });
      onRows(Object.values(docs));
    };
    const go = debounce(load);
    load();
    const ch = sb.channel('posts-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, go).subscribe();
    return () => sb.removeChannel(ch);
  }

  // 2c. Players: the profile comes from the phone, but XP, level, streak, weekly XP and groups come from the server.
  let reloadPlayers = null;
  async function putPlayer(row) {
    const { error } = await sb.from('players').upsert({ uid, data: { ...row, uid }, updated_at: new Date().toISOString() });
    if (error) throw error;
    // groups: create the ones this person founded, then join one per zone (the database refuses a full group)
    const grps = row.grps || {}, zones = Object.keys(grps).filter(z => grps[z] && grps[z].k);
    for (const z of zones) {
      const g = grps[z];
      if (g.o === uid) await sb.from('groups').upsert({ k: g.k, zone: z, owner: uid, meta: { n: g.n, f: g.f, g: g.g, b: g.b, bn: g.bn } });
      const { error: je } = await sb.from('group_members').upsert({ user_id: uid, zone: z, k: g.k }, { onConflict: 'user_id,zone' });
      if (je) console.warn('Group not joined:', je.message);           // e.g. "That group is full (20 max)"
    }
    const { data: mine } = await sb.from('group_members').select('zone').eq('user_id', uid);
    const leave = (mine || []).map(m => m.zone).filter(z => !zones.includes(z));
    if (leave.length) await sb.from('group_members').delete().eq('user_id', uid).in('zone', leave);
    if (reloadPlayers) reloadPlayers();   // so your own row picks up the server's numbers straight away
  }
  function watchPlayers(onRows, onErr) {
    const load = async () => {
      const [{ data: pl, error }, { data: sc }, { data: gm }, { data: gs }] = await Promise.all([
        sb.from('players').select('uid,data'), sb.from('scores').select('*'),
        sb.from('group_members').select('*'), sb.from('groups').select('*')]);
      if (error) return onErr && onErr(error);
      const y = new Date(); y.setDate(y.getDate() - 1); const yday = ymd(y);
      const S = {}; (sc || []).forEach(r => S[r.user_id] = r);
      const G = {}; (gs || []).forEach(g => G[g.k] = g);
      const M = {}; (gm || []).forEach(m => { const g = G[m.k]; if (!g) return; (M[m.user_id] = M[m.user_id] || {})[m.zone] = { k: g.k, o: g.owner, ...g.meta }; });
      onRows(pl.map(r => {
        const s = S[r.uid] || {}, xp = s.xp || 0;
        const srv = { xp, lv: lvOf(xp), st: s.last_day >= yday ? (s.streak || 0) : 0, wk: s.wk || '', wkXP: s.wk_xp || 0, wz: s.wz || {}, grps: M[r.uid] || {} };
        return { ...r.data, ...srv, uid: r.uid, srv };
      }));
    };
    const go = debounce(load);
    reloadPlayers = go;
    load();
    const ch = sb.channel('players-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scores' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members' }, go)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'groups' }, go).subscribe();
    return () => sb.removeChannel(ch);
  }

  // 3. Plug it all into the hub
  window.MainCharacterSocial(() => ({
    kind: 'supabase', me: uid, canUpload: true,
    put: async (table, row) => {
      if (table === 'msgs') return putMsgs(row);
      if (table === 'feed') return putFeed(row);
      if (table === 'players') return putPlayer(row);
      const { error } = await sb.from(table).upsert({ uid, data: { ...row, uid }, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    watch: (table, onRows, onErr) => {
      if (table === 'msgs') return watchMsgs(onRows, onErr);
      if (table === 'feed') return watchFeed(onRows, onErr);
      if (table === 'players') return watchPlayers(onRows, onErr);
      let rows = {};
      const emit = () => onRows(Object.values(rows));
      sb.from(table).select('uid,data').then(({ data, error }) => {
        if (error) return onErr && onErr(error);
        data.forEach(r => rows[r.uid] = { ...r.data, uid: r.uid }); emit();
      });
      const ch = sb.channel(table + '-all')
        .on('postgres_changes', { event: '*', schema: 'public', table }, p => {
          if (p.eventType === 'DELETE') delete rows[p.old.uid];
          else rows[p.new.uid] = { ...p.new.data, uid: p.new.uid };
          emit();
        }).subscribe();
      return () => sb.removeChannel(ch);   // only this table's channel, not saves or messages
    },
    upload: async (blob, vis) => {
      const friends = vis === 'private', file = `${Date.now().toString(36)}.jpg`;
      const { error } = await sb.storage.from(friends ? 'proof-friends' : 'proof').upload(`${uid}/${file}`, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      return { id: (friends ? 'f_' : '') + uid + '_' + file };
    },
    imgUrl: id => id.startsWith('f_') ? (signed[id] || '') : sb.storage.from(bucketOf(id)).getPublicUrl(pathOf(id)).data.publicUrl,
  }));
}
