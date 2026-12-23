-- Stay Delusional: follow people, like Instagram.
-- Run in Supabase → SQL Editor → New query → paste everything → Run. Safe to run more than once.
--
-- What it does, in plain words:
--   * A "connect" you already sent becomes a follow. If you both connected, you both follow each other, so you're still friends.
--     Nobody loses a friend, a message or a group, and no rows are deleted.
--   * Everyone starts with a public account, which is how the app works today. Anyone can switch to private in Settings.
--   * Public account: a follow counts straight away. Private account: a follow is a request until they accept it.
--   * Friends = two people who follow each other. Friends posts, check-ins and messages still need that, same as before.
--   * Private account: its public posts are readable only by followers it accepted.
--   * Block: both follows go, and neither person can see, follow or message the other. The blocked person isn't told.
--   * These rules live in the database, so changing the app on a phone can't get around them.
--
-- It all happens in one go: if any line fails, nothing changes.

begin;

-- ---------- 1. New tables ----------

-- Public or private. No row means public.
create table if not exists public.accounts (
  uid        uuid primary key references auth.users on delete cascade,
  private    boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Who blocked who. Only the person who blocked can see the row.
create table if not exists public.blocks (
  from_uid uuid not null references auth.users on delete cascade,
  to_uid   uuid not null references auth.users on delete cascade,
  at       timestamptz not null default now(),
  primary key (from_uid, to_uid),
  check (from_uid <> to_uid)
);
create index if not exists blocks_to on public.blocks (to_uid);

-- Reports. People can send one, nobody can read them through the app. Read them in Supabase → Table Editor → reports.
create table if not exists public.reports (
  id         bigint generated always as identity primary key,
  from_uid   uuid not null references auth.users on delete cascade,
  about_uid  uuid references auth.users on delete set null,
  why        text check (char_length(why) <= 300),
  post_id    text check (char_length(post_id) <= 60),
  msgs       jsonb check (octet_length(msgs::text) <= 8000),   -- the last few messages between the two of them
  created_at timestamptz not null default now()
);

-- A private "something changed" bell for each person, so their app refreshes when someone follows them.
create table if not exists public.follow_ping (
  uid uuid primary key references auth.users on delete cascade,
  at  timestamptz not null default now()
);

-- A follow is a row in connects: from_uid follows to_uid. ok = false means it's still a request.
-- Every connect that exists today gets ok = true, because every account starts public.
alter table public.connects add column if not exists ok    boolean not null default true;
alter table public.connects add column if not exists ok_at bigint;      -- when it was accepted (ms)
create index if not exists connects_to on public.connects (to_uid);

-- Helpers live in their own drawer (schema "mc"), which the app's web address can't call directly.
create schema if not exists mc;
revoke all on schema mc from public;
grant usage on schema mc to authenticated, service_role;
create table if not exists mc.follow_log (uid uuid not null references auth.users on delete cascade, at timestamptz not null default now());  -- counts follows, for the speed limit
create index if not exists follow_log_uid on mc.follow_log (uid, at);
create table if not exists mc.done (k text primary key, at timestamptz not null default now());       -- one-time jobs already done
revoke all on mc.follow_log, mc.done from public, anon, authenticated;

-- ---------- 2. Questions the rules ask. Each one only ever answers for the person who's signed in ----------

create or replace function mc.hidden() returns setof uuid          -- anyone I blocked, or who blocked me
language sql stable security definer set search_path = public, pg_temp as $$
  select to_uid from blocks where from_uid = auth.uid() union select from_uid from blocks where to_uid = auth.uid() $$;

create or replace function mc.private_uids() returns setof uuid    -- private accounts
language sql stable security definer set search_path = public, pg_temp as $$
  select uid from accounts where private $$;

create or replace function mc.following() returns setof uuid       -- people I follow (accepted)
language sql stable security definer set search_path = public, pg_temp as $$
  select to_uid from connects where from_uid = auth.uid() and ok
  except select mc.hidden() $$;

create or replace function mc.friends() returns setof uuid         -- people who follow me and I follow back
language sql stable security definer set search_path = public, pg_temp as $$
  select a.to_uid from connects a join connects b on b.from_uid = a.to_uid and b.to_uid = a.from_uid
   where a.from_uid = auth.uid() and a.ok and b.ok
  except select mc.hidden() $$;

create or replace function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select other in (select mc.friends()) $$;

-- can I see this post? (u = whose it is, v = 'public' or 'friends')
create or replace function mc.can_see(u uuid, v text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select u = auth.uid() or (u not in (select mc.hidden()) and (
    (v = 'public' and (u not in (select mc.private_uids()) or u in (select mc.following())))
    or (v = 'friends' and u in (select mc.friends())))) $$;

-- can I open this photo in the private photo bucket? Yes if it's mine, a friend's, or on a post I can see.
create or replace function mc.photo_ok(n text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select case when split_part(n, '/', 1) !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then false else
    split_part(n, '/', 1)::uuid = auth.uid()
    or split_part(n, '/', 1)::uuid in (select mc.friends())
    or exists (select 1 from posts p where p.uid = split_part(n, '/', 1)::uuid
                and p.data ->> 'img' = 'f_' || replace(n, '/', '_') and mc.can_see(p.uid, p.vis)) end $$;

-- reactions are keyed "owner:post". Is this one on my post, or on a post I can see?
create or replace function mc.key_ok(k text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select case when k !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}:' then false else
    left(k, 36)::uuid = auth.uid()
    or exists (select 1 from posts p where p.uid = left(k, 36)::uuid and p.id = substr(k, 38) and mc.can_see(p.uid, p.vis)) end $$;

create or replace function mc.only_ok(d jsonb) returns jsonb       -- keep only the reactions I'm allowed to see
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
    from jsonb_each(case when jsonb_typeof(d) = 'object' then d else '{}'::jsonb end) e where mc.key_ok(e.key) $$;

create or replace function mc.all_ok(d jsonb) returns boolean      -- true if there's nothing in there I shouldn't see
language sql stable security definer set search_path = public, pg_temp as $$
  select not exists (select 1 from jsonb_object_keys(case when jsonb_typeof(d) = 'object' then d else '{}'::jsonb end) k
                      where not mc.key_ok(k)) $$;

create or replace function mc.reports_today() returns bigint
language sql stable security definer set search_path = public, pg_temp as $$
  select count(*) from reports where from_uid = auth.uid() and created_at > now() - interval '1 day' $$;

revoke execute on all functions in schema mc from public, anon;
grant execute on all functions in schema mc to authenticated, service_role;

-- ---------- 3. Blocks people already made in the app carry over (once) ----------
-- Until now a block was only remembered in that person's own save, so their app hid people but the database didn't.
do $$ declare r record; b text; begin
  if exists (select 1 from mc.done where k = 'blocks-from-saves') then return; end if;
  for r in select user_id, value from public.saves where key = 'hub.game.v1' and value like '%"blocked"%' loop
    begin
      for b in select jsonb_array_elements_text(case when jsonb_typeof(r.value::jsonb -> 'blocked') = 'array' then r.value::jsonb -> 'blocked' else '[]'::jsonb end) loop
        insert into public.blocks (from_uid, to_uid)
          select r.user_id, u.id from auth.users u where u.id::text = b and u.id <> r.user_id
          on conflict do nothing;
      end loop;
    exception when others then null;   -- a save that can't be read is skipped
    end;
  end loop;
  insert into mc.done (k) values ('blocks-from-saves');
end $$;

-- ---------- 4. What happens when someone follows, blocks or changes their privacy ----------

create or replace function mc.ping(u uuid) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into follow_ping (uid, at) select u, clock_timestamp() where exists (select 1 from auth.users where id = u)
  on conflict (uid) do update set at = excluded.at $$;
revoke execute on function mc.ping(uuid) from public, anon, authenticated;

-- A new follow. The database decides if it counts now or is a request, whatever the phone says,
-- and stops anyone following more than 60 people an hour or 200 a day.
create or replace function mc.on_follow() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare hr int; dy int; ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if new.from_uid = new.to_uid then raise exception 'You can''t follow yourself'; end if;
  if exists (select 1 from blocks where (from_uid = new.from_uid and to_uid = new.to_uid) or (from_uid = new.to_uid and to_uid = new.from_uid)) then
    raise exception 'You can''t follow this person';
  end if;
  new.ok := not exists (select 1 from accounts where uid = new.to_uid and private);
  new.ok_at := case when new.ok then ms end;
  new.at := ms;
  -- a second tap on someone you already follow is skipped by the table, so it doesn't count towards the limit
  if exists (select 1 from connects where from_uid = new.from_uid and to_uid = new.to_uid) then return new; end if;
  perform pg_advisory_xact_lock(hashtext('follow:' || new.from_uid::text));
  delete from mc.follow_log where uid = new.from_uid and at < now() - interval '1 day';
  select count(*) filter (where at > now() - interval '1 hour'), count(*) into hr, dy from mc.follow_log where uid = new.from_uid;
  if hr >= 60 or dy >= 200 then raise exception 'You''re following people too fast'; end if;
  insert into mc.follow_log (uid) values (new.from_uid);
  return new;
end $$;
drop trigger if exists follow_in on public.connects;
create trigger follow_in before insert on public.connects for each row execute function mc.on_follow();

create or replace function mc.on_follow_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'DELETE' then perform mc.ping(old.from_uid); perform mc.ping(old.to_uid);
  else perform mc.ping(new.from_uid); perform mc.ping(new.to_uid); end if;
  return null;
end $$;
drop trigger if exists follow_changed on public.connects;
create trigger follow_changed after insert or update or delete on public.connects for each row execute function mc.on_follow_change();

-- A block removes both follows. It stays that way after an unblock: you'd each have to follow again.
create or replace function mc.on_block() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from connects where (from_uid = new.from_uid and to_uid = new.to_uid) or (from_uid = new.to_uid and to_uid = new.from_uid);
  perform mc.ping(new.from_uid); perform mc.ping(new.to_uid);
  return null;
end $$;
drop trigger if exists block_in on public.blocks;
create trigger block_in after insert on public.blocks for each row execute function mc.on_block();

-- Going from private back to public accepts everyone who was waiting.
create or replace function mc.on_public() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if old.private and not new.private then
    update connects set ok = true, ok_at = (extract(epoch from clock_timestamp()) * 1000)::bigint where to_uid = new.uid and not ok;
  end if;
  return null;
end $$;
drop trigger if exists went_public on public.accounts;
create trigger went_public after update on public.accounts for each row execute function mc.on_public();

revoke execute on function mc.on_follow(), mc.on_follow_change(), mc.on_block(), mc.on_public() from public, anon, authenticated;

-- ---------- 5. The rules: who can read, add, change and remove each row ----------

alter table public.accounts    enable row level security;
alter table public.blocks      enable row level security;
alter table public.reports     enable row level security;
alter table public.follow_ping enable row level security;
alter table mc.follow_log      enable row level security;
alter table mc.done            enable row level security;

revoke all on public.accounts, public.blocks, public.reports, public.follow_ping from anon, authenticated;
grant select, insert, update on public.accounts to authenticated;
grant select, insert, delete on public.blocks   to authenticated;
grant insert                 on public.reports  to authenticated;
grant select                 on public.follow_ping to authenticated;

-- accounts: anyone signed in can see who's private (for the padlock). You change only your own.
drop policy if exists "accounts: read" on public.accounts;
drop policy if exists "accounts: add own" on public.accounts;
drop policy if exists "accounts: change own" on public.accounts;
create policy "accounts: read" on public.accounts for select to authenticated using (uid not in (select mc.hidden()));
create policy "accounts: add own" on public.accounts for insert to authenticated with check (uid = auth.uid());
create policy "accounts: change own" on public.accounts for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());

-- blocks: your own list only.
drop policy if exists "blocks: read own" on public.blocks;
drop policy if exists "blocks: add own" on public.blocks;
drop policy if exists "blocks: remove own" on public.blocks;
create policy "blocks: read own" on public.blocks for select to authenticated using (from_uid = auth.uid());
create policy "blocks: add own" on public.blocks for insert to authenticated with check (from_uid = auth.uid());
create policy "blocks: remove own" on public.blocks for delete to authenticated using (from_uid = auth.uid());

-- reports: send only, up to 20 a day.
drop policy if exists "reports: send" on public.reports;
create policy "reports: send" on public.reports for insert to authenticated
  with check (from_uid = auth.uid() and mc.reports_today() < 20);

drop policy if exists "ping: own" on public.follow_ping;
create policy "ping: own" on public.follow_ping for select to authenticated using (uid = auth.uid());

-- connects (follows): only the two people see the row itself. The follower can add it, and either one can remove it
-- (unfollow, delete a request, remove a follower). Nobody can edit one: accepting goes through follow_accept() below.
drop policy if exists "connects: parties read" on public.connects;
drop policy if exists "connects: send own" on public.connects;
drop policy if exists "connects: withdraw own" on public.connects;
drop policy if exists "connects: remove own" on public.connects;
create policy "connects: parties read" on public.connects for select to authenticated using (auth.uid() in (from_uid, to_uid));
create policy "connects: send own" on public.connects for insert to authenticated with check (auth.uid() = from_uid);
create policy "connects: remove own" on public.connects for delete to authenticated using (auth.uid() in (from_uid, to_uid));

-- messages: friends only to send, as before. A block hides the old ones both ways (they come back if it's undone).
drop policy if exists "messages: parties read" on public.messages;
create policy "messages: parties read" on public.messages for select to authenticated
  using (auth.uid() in (from_uid, to_uid) and from_uid not in (select mc.hidden()) and to_uid not in (select mc.hidden()));

-- people, scores and group chat: same as before, minus anyone on either side of a block.
drop policy if exists "everyone signed in reads" on public.players;
create policy "everyone signed in reads" on public.players for select to authenticated using (uid not in (select mc.hidden()));
drop policy if exists "scores: everyone signed in reads" on public.scores;
create policy "scores: everyone signed in reads" on public.scores for select to authenticated using (user_id not in (select mc.hidden()));
drop policy if exists "group_posts: members read" on public.group_posts;
create policy "group_posts: members read" on public.group_posts for select to authenticated
  using (public.in_group(grp) and uid not in (select mc.hidden()));

-- posts: public posts are for everyone signed in, or accepted followers only if the account is private.
-- Friends posts are for people who follow each other. (Written as lists so it stays quick with lots of posts.)
drop policy if exists "posts: who can see" on public.posts;
create policy "posts: who can see" on public.posts for select to authenticated using (
  uid = auth.uid() or (uid not in (select mc.hidden()) and (
    (vis = 'public' and (uid not in (select mc.private_uids()) or uid in (select mc.following())))
    or (vis = 'friends' and uid in (select mc.friends())))));

-- likes and comments: a person's row holds all their reactions, so it's readable only if every post in it is one you can see.
-- The app reads through reactions() below, which hands over just the parts you're allowed to see.
drop policy if exists "everyone signed in reads" on public.reacts;
create policy "everyone signed in reads" on public.reacts for select to authenticated using (
  uid = auth.uid() or (uid not in (select mc.hidden()) and mc.all_ok(data -> 'p') and mc.all_ok(data -> 'cm')));

-- photos: the private bucket opens to whoever can see the post the photo is on. You can always see (so you can delete) your own.
drop policy if exists "friends photos: owner and friends" on storage.objects;
create policy "friends photos: owner and friends" on storage.objects for select to authenticated
  using (bucket_id = 'proof-friends' and mc.photo_ok(name));
drop policy if exists "proof photos: see own" on storage.objects;
create policy "proof photos: see own" on storage.objects for select to authenticated
  using (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- 6. Things the app asks for ----------

-- accept a request someone sent me
create or replace function public.follow_accept(p_from uuid) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update connects set ok = true, ok_at = (extract(epoch from clock_timestamp()) * 1000)::bigint
   where from_uid = p_from and to_uid = auth.uid() and not ok;
  return found;
end $$;

-- the numbers on a profile. Counts show for private accounts too (like Instagram); nothing comes back if there's a block.
create or replace function public.follow_card(p_uid uuid)
returns table (followers int, following int, posts int, private boolean, can_see boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  select (select count(*) from connects c where c.to_uid = p_uid and c.ok)::int,
         (select count(*) from connects c where c.from_uid = p_uid and c.ok)::int,
         (select count(*) from posts p where p.uid = p_uid and (p.vis = 'public' or mc.can_see(p.uid, p.vis)))::int,
         p_uid in (select mc.private_uids()),
         mc.can_see(p_uid, 'public')
   where auth.uid() is not null and p_uid not in (select mc.hidden()) $$;

-- who follows them, or who they follow. For a private account, only its accepted followers (and the owner) get a list.
create or replace function public.follow_list(p_uid uuid, p_kind text) returns table (uid uuid)
language sql stable security definer set search_path = public, pg_temp as $$
  select x.u from (
    select case when p_kind = 'followers' then c.from_uid else c.to_uid end as u, coalesce(c.ok_at, c.at) as at
      from connects c
     where c.ok and ((p_kind = 'followers' and c.to_uid = p_uid) or (p_kind = 'following' and c.from_uid = p_uid))) x
   where auth.uid() is not null and mc.can_see(p_uid, 'public') and x.u not in (select mc.hidden())
   order by x.at desc limit 1000 $$;

-- people followed by people I follow. Leaves out anyone who chose "Hide me".
create or replace function public.follow_suggest() returns table (uid uuid, n int, via uuid)
language sql stable security definer set search_path = public, pg_temp as $$
  select c.to_uid, count(*)::int, (array_agg(c.from_uid order by c.ok_at desc nulls last))[1]
    from connects c
   where auth.uid() is not null and c.ok and c.from_uid in (select mc.following()) and c.to_uid <> auth.uid()
     and c.to_uid not in (select to_uid from connects where from_uid = auth.uid())
     and c.to_uid not in (select mc.hidden())
     and exists (select 1 from players p where p.uid = c.to_uid and coalesce(p.data ->> 'tag', '') <> '' and coalesce(p.data ->> 'hid', '') = '')
   group by c.to_uid order by 2 desc limit 30 $$;

-- likes and comments, trimmed to posts I can see (and everything on my own posts)
create or replace function public.reactions() returns table (uid uuid, data jsonb)
language sql stable security definer set search_path = public, pg_temp as $$
  select r.uid, case when r.uid = auth.uid() then r.data
                     else jsonb_build_object('uid', r.uid, 'p', mc.only_ok(r.data -> 'p'), 'cm', mc.only_ok(r.data -> 'cm')) end
    from reacts r where auth.uid() is not null and r.uid not in (select mc.hidden()) $$;

revoke execute on function public.follow_accept(uuid), public.follow_card(uuid), public.follow_list(uuid, text), public.follow_suggest(), public.reactions() from public, anon;
grant  execute on function public.follow_accept(uuid), public.follow_card(uuid), public.follow_list(uuid, text), public.follow_suggest(), public.reactions() to authenticated;

-- ---------- 7. Live updates ----------
-- When a row is deleted, live updates tell everyone listening which row it was, and for connects that's the two people's ids.
-- So connects stops broadcasting, and each person gets their own private bell (follow_ping) instead.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'connects') then
      alter publication supabase_realtime drop table public.connects;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'follow_ping') then
      alter publication supabase_realtime add table public.follow_ping;
    end if;
  end if;
end $$;

commit;

-- tell the website's address book about the new tables and functions
notify pgrst, 'reload schema';
