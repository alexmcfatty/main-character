-- Stay Delusional: private backup for "Where you started" body photos.
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
--
-- A private storage bucket. Each person's photos sit in a folder named after their user id,
-- and only that person can read, add, replace or delete them. Nobody else (not other users, not the public link) can open them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('start', 'start', false, 3145728, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];

drop policy if exists "start photos read own"   on storage.objects;
drop policy if exists "start photos add own"    on storage.objects;
drop policy if exists "start photos update own" on storage.objects;
drop policy if exists "start photos delete own" on storage.objects;

create policy "start photos read own" on storage.objects for select to authenticated
  using (bucket_id = 'start' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "start photos add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'start' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "start photos update own" on storage.objects for update to authenticated
  using (bucket_id = 'start' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'start' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "start photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'start' and (storage.foldername(name))[1] = auth.uid()::text);
