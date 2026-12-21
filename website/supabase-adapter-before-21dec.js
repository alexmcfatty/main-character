// Main character: Supabase adapters for the website version.
// Load after the hub page (index.html) and after supabase-js, once the person is signed in:
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//   <script src="supabase-adapter.js"></script>
//   connectMainCharacter(createClient(SUPABASE_URL, SUPABASE_ANON_KEY))
// The hub already exposes the two plug points it needs: window.MainCharacterSync and window.MainCharacterSocial.

async function connectMainCharacter(sb) {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Sign in first');
  const uid = user.id;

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
    },
    onChange(cb) {
      sb.channel('saves-' + uid)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'saves', filter: 'user_id=eq.' + uid },
            p => p.new && cb([{ key: p.new.key, value: p.new.value, at: Number(p.new.at) }]))
        .subscribe();
    },
  });

  // 1b. Watch data written by sync jobs (Strava, Garmin, Oura, Apple Health) merges into the Body data card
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
    const reqs = Object.entries(row.req || {}).map(([to, r]) => ({ from_uid: uid, to_uid: to, t: r.t || null, at: r.at }));
    if (reqs.length) { const { error } = await sb.from('connects').upsert(reqs, { onConflict: 'from_uid,to_uid' }); if (error) throw error; }
    if (row.ci || row.nd) { const { error } = await sb.from('checkins').upsert({ uid, data: row.ci || {}, nudges: row.nd || {} }); if (error) throw error; }
    for (const [k, posts] of Object.entries(row.gw || {})) {   // gw = {groupKey: [{t, at}]}
      const newPosts = (posts || []).filter(x => x.at > (gwUpTo[k] || 0)).map(x => ({ uid, grp: k, t: x.t, at: x.at }));
      if (newPosts.length) { const { error } = await sb.from('group_posts').insert(newPosts); if (error) throw error; gwUpTo[k] = Math.max(...newPosts.map(x => x.at)); }
    }
    const fresh = Object.entries(row.out || {}).flatMap(([to, a]) => (a || []).filter(m => m.at > sentUpTo).map(m => ({ from_uid: uid, to_uid: to, t: m.t, at: m.at })));
    if (fresh.length) { const { error } = await sb.from('messages').insert(fresh); if (error) throw error; sentUpTo = Math.max(...fresh.map(m => m.at)); }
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
    load();
    sb.channel('msgs-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'connects' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'checkins' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_posts' }, load).subscribe();
  }

  // 2. Social: players, feed, reacts, photos
  window.MainCharacterSocial(() => ({
    kind: 'supabase', me: uid, canUpload: true,
    put: async (table, row) => {
      if (table === 'msgs') return putMsgs(row);
      const { error } = await sb.from(table).upsert({ uid, data: { ...row, uid }, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    watch: (table, onRows, onErr) => {
      if (table === 'msgs') return watchMsgs(onRows, onErr);
      let rows = {};
      const emit = () => onRows(Object.values(rows));
      sb.from(table).select('uid,data').then(({ data, error }) => {
        if (error) return onErr && onErr(error);
        data.forEach(r => rows[r.uid] = { ...r.data, uid: r.uid }); emit();
      });
      sb.channel(table + '-all')
        .on('postgres_changes', { event: '*', schema: 'public', table }, p => {
          if (p.eventType === 'DELETE') delete rows[p.old.uid];
          else rows[p.new.uid] = { ...p.new.data, uid: p.new.uid };
          emit();
        }).subscribe();
      return () => sb.removeAllChannels();
    },
    upload: async blob => {
      const path = `${uid}/${Date.now().toString(36)}.jpg`;
      const { error } = await sb.storage.from('proof').upload(path, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      return { id: path.replace('/', '_') };            // ids stay a single safe segment
    },
    imgUrl: id => sb.storage.from('proof').getPublicUrl(id.replace('_', '/')).data.publicUrl,
  }));
}
