-- Main character: Supabase schema
-- Run once in a new Supabase project (SQL editor). Everything is protected by row level security.

-- 1. Saves: every tool's local data, mirrored key by key (newest wins).
--    Keys match localStorage exactly: tb.v2, ds.v1, sn.v1, ml.*, hub.*, wfplan.v1
create table if not exists public.saves (
  user_id    uuid not null references auth.users on delete cascade,
  key        text not null check (key ~ '^(tb\.|ds\.|sn\.|ml\.|hub\.|wfplan)'),
  value      text,                      -- the exact localStorage string; null = deleted
  at         bigint not null,           -- ms timestamp of the change on the device
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.saves enable row level security;
create policy "own saves" on public.saves for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2. Social: one row per player in each table, same shape as the claude.ai version.
create table if not exists public.players (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {tag, nz, md, lv, xp, st, wk, wkXP, hist, zx, at}
  updated_at timestamptz not null default now()
);
create table if not exists public.feed (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {tag, lv, posts:[{id, qk, d, at, z, label, xp, cap, img, vis}]}
  updated_at timestamptz not null default now()
);
create table if not exists public.reacts (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {p:{"uid:postId":{t:"v"|"c",at}}, cm:{"uid:postId":[{id,t,at}]}}
  updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['players','feed','reacts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "everyone signed in reads" on public.%I for select to authenticated using (true)', t);
    execute format('create policy "write own row" on public.%I for all to authenticated using (auth.uid() = uid) with check (auth.uid() = uid)', t);
  end loop;
end $$;

-- Live updates for the feed, reactions and rivals board, and for saves on other devices
alter publication supabase_realtime add table public.players, public.feed, public.reacts, public.saves;

-- 3. Photos: a public-read bucket, each user writes only their own folder (<uid>/<file>)
insert into storage.buckets (id, name, public) values ('proof', 'proof', true) on conflict do nothing;
create policy "upload own proof" on storage.objects for insert to authenticated
  with check (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own proof" on storage.objects for delete to authenticated
  using (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4. Watch data, ready for Strava / Garmin / Oura / Apple Health sync jobs.
--    A server function (Edge Function) writes here; the site merges rows into hub.vitals.v1.
create table if not exists public.activities (
  user_id uuid not null references auth.users on delete cascade,
  ext_id  text not null,                -- e.g. 'strava:123456', dedupes repeat syncs
  date    date not null, type text not null check (type in ('run','ride','swim','walk','gym','sport','other')),
  min numeric, km numeric, hr numeric, src text not null,
  primary key (user_id, ext_id)
);
create table if not exists public.sleep (
  user_id uuid not null references auth.users on delete cascade,
  date date not null, h numeric not null, sc numeric, src text not null,
  primary key (user_id, date)
);
alter table public.activities enable row level security;
alter table public.sleep enable row level security;
create policy "own activities" on public.activities for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sleep" on public.sleep for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- People: connect requests and private messages.
-- On claude.ai the hub keeps each person's outbox in one shared document (readable by anyone with the hub).
-- Here every message is its own row and only the sender and the recipient can read it.
create table if not exists public.connects (
  from_uid uuid not null references auth.users on delete cascade,
  to_uid   uuid not null references auth.users on delete cascade,
  t        text check (char_length(t) <= 120),
  at       bigint not null,
  primary key (from_uid, to_uid)
);
create table if not exists public.messages (
  id       bigint generated always as identity primary key,
  from_uid uuid not null references auth.users on delete cascade,
  to_uid   uuid not null references auth.users on delete cascade,
  t        text not null check (char_length(t) <= 300),
  at       bigint not null
);
alter table public.connects enable row level security;
alter table public.messages enable row level security;
create policy "connects: parties read" on public.connects for select using (auth.uid() in (from_uid, to_uid));
create policy "connects: send own"     on public.connects for insert with check (auth.uid() = from_uid);
create policy "connects: withdraw own" on public.connects for delete using (auth.uid() = from_uid);
create policy "messages: parties read" on public.messages for select using (auth.uid() in (from_uid, to_uid));
-- messages only between people who have both connected
create policy "messages: send when mutual" on public.messages for insert with check (
  auth.uid() = from_uid
  and exists (select 1 from public.connects a where a.from_uid = from_uid and a.to_uid = to_uid)
  and exists (select 1 from public.connects b where b.from_uid = to_uid and b.to_uid = from_uid));
create index if not exists messages_to on public.messages (to_uid, at);
alter publication supabase_realtime add table public.connects, public.messages;

-- Weekly check-ins (the Monday debrief) and nudges: visible only to people you've mutually connected with.
create table if not exists public.checkins (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {w, hit, next, at}
  nudges jsonb not null default '{}'    -- {to_uid: week}
);
alter table public.checkins enable row level security;
create policy "checkins: own" on public.checkins for all using (auth.uid() = uid) with check (auth.uid() = uid);
create policy "checkins: mutual connections read" on public.checkins for select using (
  exists (select 1 from public.connects a where a.from_uid = auth.uid() and a.to_uid = checkins.uid)
  and exists (select 1 from public.connects b where b.from_uid = checkins.uid and b.to_uid = auth.uid()));
alter publication supabase_realtime add table public.checkins;

-- Groups: one per zone per person, up to 20 members each. Bands link one founder's groups across zones (b = founder uid ~ slug).
-- Group chat: one row per post, readable only by current members of that group.
create table if not exists public.group_posts (
  id   bigint generated always as identity primary key,
  uid  uuid not null references auth.users on delete cascade,
  grp  text not null,
  t    text not null check (char_length(t) <= 300),
  at   bigint not null
);
alter table public.group_posts enable row level security;
-- membership: the player's row lists one group per zone in data->'grps' = {zone: {k, n, f, g, o, b, bn}}
create or replace function public.in_group(g text) returns boolean language sql stable as $$
  select exists (select 1 from public.players p, jsonb_each(coalesce(p.data->'grps','{}'::jsonb)) e
                 where p.uid = auth.uid() and e.value->>'k' = g) $$;
create policy "group_posts: members read" on public.group_posts for select using (public.in_group(grp));
create policy "group_posts: members post" on public.group_posts for insert with check (auth.uid() = uid and public.in_group(grp));
create index if not exists group_posts_grp on public.group_posts (grp, at);
alter publication supabase_realtime add table public.group_posts;
