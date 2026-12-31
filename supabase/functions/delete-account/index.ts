// "Delete my account" in the iPhone app. Whoever is signed in can delete themselves and nobody else.
// Photos go first (they aren't tied to the account row), then the sign-in, which takes every table's rows with it (all are "on delete cascade", groups included, so those are handed on first).
// Not deployed yet. When it is: Verify JWT on.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
const env = (k: string) => Deno.env.get(k) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
const out = (status: number, b: unknown) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });

async function wipe(bucket: string, dir: string): Promise<void> {
  for (let guard = 0; guard < 200; guard++) {
    const { data, error } = await admin.storage.from(bucket).list(dir, { limit: 100 });
    if (error) throw error;
    if (!data?.length) return;
    const files = data.filter(f => f.id).map(f => `${dir}/${f.name}`), dirs = data.filter(f => !f.id);
    for (const d of dirs) await wipe(bucket, `${dir}/${d.name}`);
    if (files.length) { const r = await admin.storage.from(bucket).remove(files); if (r.error) throw r.error; } else if (!dirs.length) return;
  }
  throw new Error('too many files');
}

Deno.serve(async req => {
  if (req.method !== 'POST') return out(405, { error: 'POST only' });
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return out(401, { error: 'Sign in again first.' });
  const uid = data.user.id;
  try {
    for (const b of ['proof', 'proof-friends', 'start']) await wipe(b, uid);
    // a group they started carries on for everyone else, under someone who's still in it
    const g = await admin.from('groups').select('k').eq('owner', uid); if (g.error) throw g.error;
    for (const { k } of g.data ?? []) {
      const m = await admin.from('group_members').select('user_id').eq('k', k).neq('user_id', uid).limit(1); if (m.error) throw m.error;
      if (m.data?.length) { const u = await admin.from('groups').update({ owner: m.data[0].user_id }).eq('k', k).eq('owner', uid); if (u.error) throw u.error; }
    }
    // connections go while both people still exist, because removing one touches both sides
    const c = await admin.from('connects').delete().or(`from_uid.eq.${uid},to_uid.eq.${uid}`); if (c.error) throw c.error;
    const r = await admin.auth.admin.deleteUser(uid);
    if (r.error) throw r.error;
    return out(200, { ok: true });
  } catch (e) { console.error('delete-account', uid, e); return out(500, { error: "Couldn't finish deleting. Try again in a minute." }); }
});
