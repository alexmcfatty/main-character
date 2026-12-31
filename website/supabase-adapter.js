// Main character: Supabase adapters for the website version.
// Load after the hub page (index.html) and after supabase-js, once the person is signed in:
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//   <script src="supabase-adapter.js"></script>
//   connectMainCharacter(createClient(SUPABASE_URL, SUPABASE_ANON_KEY))
// The hub already exposes the two plug points it needs: window.MainCharacterSync and window.MainCharacterSocial.
//
// What the database decides, not the phone (see schema.sql):
//   * who can see friends-only posts and photos (two people who follow each other), and a private account's posts
//   * who follows who, requests, blocks (see follow.sql). Before follow.sql is run, the app falls back to connect requests
//   * XP, level, streak and weekly XP: the phone only says "I did X" via claim(); the server scores it
//   * one group per zone, 20 people per group

async function connectMainCharacter(sb, known) {
  // auth.js already knows who's signed in, so there's no need to ask again (the database checks every request anyway)
  const user = known || (await sb.auth.getUser()).data.user;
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
      // first just the list of what's there, then only the saves that differ from this phone's copy
      const { data: list, error } = await sb.from('saves').select('key,at').eq('user_id', uid);
      if (error) throw error;
      const meta = window.MainCharacterSync.meta || {};
      const need = list.filter(r => { const m = meta[r.key]; return !m || m.dirty || Number(m.at) !== Number(r.at); }).map(r => r.key);
      if (!need.length) return [];
      const got = await Promise.all(Array.from({ length: Math.ceil(need.length / 40) }, (_, i) =>
        sb.from('saves').select('key,value,at').eq('user_id', uid).in('key', need.slice(i * 40, i * 40 + 40))));
      const bad = got.find(x => x.error); if (bad) throw bad.error;
      return got.flatMap(x => x.data);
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
        sb.from('connects').select('*'), sb.from('messages').select('*').order('at', { ascending: false }).limit(2000), sb.from('checkins').select('*')]);
      const { data: gp } = await sb.from('group_posts').select('*').order('at', { ascending: false }).limit(200);
      if (e1 || e2) return onErr && onErr(e1 || e2);
      ms.reverse();   // newest 2,000, oldest first
      const docs = {}, doc = u => docs[u] = docs[u] || { uid: u, out: {}, req: {} };
      cs.filter(c => c.ok !== false).forEach(c => doc(c.from_uid).req[c.to_uid] = { at: Number(c.at), t: c.t || '' });
      ms.forEach(m => { const o = doc(m.from_uid).out; (o[m.to_uid] = o[m.to_uid] || []).push({ t: m.t, at: Number(m.at) }); });
      (gp || []).reverse().forEach(x => { const d = doc(x.uid); d.gw = d.gw || {}; (d.gw[x.grp] = d.gw[x.grp] || []).push({ t: x.t, at: Number(x.at) }); if (x.uid === uid) gwUpTo[x.grp] = Math.max(gwUpTo[x.grp] || 0, Number(x.at)); });
      (ck || []).forEach(c => { const d = doc(c.uid); d.ci = c.data && c.data.w ? c.data : null; d.nd = c.nudges || {}; });
      sentUpTo = Math.max(sentUpTo, ...ms.filter(m => m.from_uid === uid).map(m => Number(m.at)), 0);
      onRows(Object.values(docs));
    };
    const go = debounce(load);
    reloadMsgs = go;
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
  const signed = {}, signedAt = {};                   // id -> signed link (good for an hour) and when it was made
  const pathOf = id => id.startsWith('f_') ? id.slice(2).replace('_', '/') : id.replace('_', '/');
  const bucketOf = id => id.startsWith('f_') ? 'proof-friends' : 'proof';
  async function signAll(ids) {
    // a new link means downloading the photo again, so keep each one until it's nearly run out
    const need = [...new Set(ids)].filter(id => id && id.startsWith('f_') && !(signed[id] && Date.now() - signedAt[id] < 45 * 60000));
    if (!need.length) return;
    const { data } = await sb.storage.from('proof-friends').createSignedUrls(need.map(pathOf), 3600);
    (data || []).forEach((x, i) => { if (x && x.signedUrl) { signed[need[i]] = x.signedUrl; signedAt[need[i]] = Date.now(); } });
  }

  // 2b. Posts: the hub sends one document {tag, lv, posts:[...]}; here each post is its own row,
  //     and the database decides who can read it.
  let myPostIds = null, reloadFeed = null, reloadMsgs = null, reloadReacts = null;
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
    reloadFeed = go;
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

  // 2d. Follows, requests, private accounts, blocks and reports (tables and rules in follow.sql).
  //     Each action throws an Error with a plain message if it didn't work, so the hub can undo it on screen.
  const gone = e => !!e && ['PGRST205', 'PGRST202', '42P01', '42883'].includes(e.code);   // follow.sql hasn't been run yet
  function fail(e) {
    const m = String((e && e.message) || e);
    if (/too fast/i.test(m)) throw new Error("That's a lot of follows in a short time. Try again in an hour.");
    if (/can't follow/i.test(m)) throw new Error("You can't follow this person.");
    if (/fetch|network|load failed/i.test(m)) throw new Error('Check your connection and try again.');
    throw new Error('Try again in a moment.');
  }
  const ok = r => { if (r.error) fail(r.error); return r.data; };
  let reloadFollow = null;
  function watchFollow(onRows, onErr) {
    let tries = 0, last = 0;
    const load = async () => {
      last = Date.now();
      const [pv, mine, theirs, bl] = await Promise.all([
        sb.from('accounts').select('uid').eq('private', true),
        sb.from('connects').select('*').eq('from_uid', uid).order('at', { ascending: false }).limit(1000),
        sb.from('connects').select('*').eq('to_uid', uid).order('at', { ascending: false }).limit(1000),
        sb.from('blocks').select('to_uid')]);
      const e = [pv, mine, theirs, bl].map(x => x.error).find(Boolean);
      if (e) {
        if (gone(e)) return onErr && onErr('missing');
        if (tries++ < 4) setTimeout(load, 3000 * tries);
        return;
      }
      tries = 0;
      const row = c => ({ ok: c.ok !== false, at: Number(c.at) || 0, okAt: Number(c.ok_at) || 0, t: c.t || '' });
      const out = {}, inn = {};
      mine.data.forEach(c => out[c.to_uid] = row(c));
      theirs.data.forEach(c => inn[c.from_uid] = row(c));
      onRows({ out, in: inn, priv: pv.data.map(x => x.uid), blocks: bl.data.map(x => x.to_uid) });
    };
    const go = debounce(load, 250);
    const all = () => { go(); [reloadFeed, reloadMsgs, reloadPlayers, reloadReacts].forEach(f => f && f()); };
    reloadFollow = go;
    load();
    // my own private bell: rings when someone follows me, accepts me, or a follow ends
    const ch = sb.channel('follow-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'follow_ping', filter: 'uid=eq.' + uid }, all).subscribe();
    const vis = () => { if (!document.hidden && Date.now() - last > 60000) all(); };
    document.addEventListener('visibilitychange', vis);
    return () => { document.removeEventListener('visibilitychange', vis); sb.removeChannel(ch); };
  }
  const fol = {
    watch: watchFollow,
    follow: async (to, t) => {
      const { data, error } = await sb.from('connects').insert({ from_uid: uid, to_uid: to, t: t ? String(t).slice(0, 120) : null, at: Date.now() }).select('ok,at,ok_at').single();
      if (error && error.code === '23505') { if (reloadFollow) reloadFollow(); return null; }   // already following: refresh and carry on
      if (error) fail(error);
      return { ok: data.ok !== false, at: Number(data.at) || Date.now(), okAt: Number(data.ok_at) || 0 };
    },
    unfollow: async to => { ok(await sb.from('connects').delete().eq('from_uid', uid).eq('to_uid', to)); },
    remove: async from => { ok(await sb.from('connects').delete().eq('from_uid', from).eq('to_uid', uid)); },   // also deletes a request
    accept: async from => { if (!ok(await sb.rpc('follow_accept', { p_from: from }))) { if (reloadFollow) reloadFollow(); } },
    setPrivate: async on => { ok(await sb.from('accounts').upsert({ uid, private: !!on, updated_at: new Date().toISOString() })); if (reloadFollow) reloadFollow(); },
    block: async to => { ok(await sb.from('blocks').upsert({ from_uid: uid, to_uid: to }, { onConflict: 'from_uid,to_uid', ignoreDuplicates: true })); },
    unblock: async to => { ok(await sb.from('blocks').delete().eq('from_uid', uid).eq('to_uid', to)); [reloadPlayers, reloadFeed, reloadMsgs].forEach(f => f && f()); },
    report: async r => { ok(await sb.from('reports').insert({ from_uid: uid, about_uid: r.u, why: String(r.why || '').slice(0, 300), post_id: r.post ? String(r.post).slice(0, 60) : null, msgs: r.msgs || [] })); },
    card: async u => { const c = (ok(await sb.rpc('follow_card', { p_uid: u })) || [])[0]; return c ? { followers: c.followers, following: c.following, posts: c.posts, priv: c.private, see: c.can_see } : null; },
    list: async (u, kind) => (ok(await sb.rpc('follow_list', { p_uid: u, p_kind: kind })) || []).map(x => x.uid),
    suggest: async () => ok(await sb.rpc('follow_suggest')) || [],
    posts: async u => {
      const d = ok(await sb.from('posts').select('id,vis,data').eq('uid', u).order('created_at', { ascending: false }).limit(60)) || [];
      await signAll(d.map(p => p.data && p.data.img));
      return d.map(p => ({ ...p.data, id: p.id, vis: p.vis === 'friends' ? 'private' : 'public' }));
    },
    // Going private: public photos have open links, so each one moves to the private bucket. Returns the photo's new id.
    lockPhoto: async id => {
      if (!id || id.startsWith('f_')) return id;
      const res = await fetch(sb.storage.from('proof').getPublicUrl(pathOf(id)).data.publicUrl); if (!res.ok) throw new Error('Photo not found');
      const { error } = await sb.storage.from('proof-friends').upload(pathOf(id), await res.blob(), { contentType: 'image/jpeg' });
      if (error && !/exists|duplicate/i.test(error.message || '')) fail(error);
      await signAll(['f_' + id]);
      return 'f_' + id;
    },
    dropPhotos: async ids => { const a = ids.filter(id => id && !id.startsWith('f_') && id.startsWith(uid + '_')).map(pathOf); if (a.length) ok(await sb.storage.from('proof').remove(a)); },
  };

  // 2e. Likes and comments: the server hands over only the ones on posts you can see.
  function watchReacts(onRows, onErr) {
    const load = async () => {
      let { data, error } = await sb.rpc('reactions');
      if (gone(error)) ({ data, error } = await sb.from('reacts').select('uid,data'));
      if (error) return onErr && onErr(error);
      onRows((data || []).map(r => ({ ...r.data, uid: r.uid })));
    };
    const go = debounce(load);
    reloadReacts = go;
    load();
    const ch = sb.channel('reacts-all').on('postgres_changes', { event: '*', schema: 'public', table: 'reacts' }, go).subscribe();
    return () => sb.removeChannel(ch);
  }

  // 3. Plug it all into the hub
  window.MainCharacterSocial(() => ({
    kind: 'supabase', me: uid, canUpload: true, fol,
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
      if (table === 'reacts') return watchReacts(onRows, onErr);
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
