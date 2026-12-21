-- Main character: Supabase schema
-- Run once in a new Supabase project (SQL editor). Everything is protected by row level security.
-- Rules the database enforces, whatever a phone sends:
--   * Friends-only posts and photos are readable only by the owner and people they've both connected with.
--   * Scores (XP, weekly XP, streak, level) are worked out here from actions the server can check. Phones can't set them.
--   * One group per zone per person, 20 people per group.
--   * Messages only between people who've both connected.

-- 1. Saves: every tool's local data, mirrored key by key (newest wins).
--    Keys match localStorage exactly: tb.v2, ds.v1, sn.v1, ml.*, hub.*, wfplan.v1
create table if not exists public.saves (
  user_id    uuid not null references auth.users on delete cascade,
  key        text not null check (key ~ '^(tb\.|ds\.|sn\.|ml\.|hub\.|wfplan|sg\.)'),
  value      text,                      -- the exact localStorage string; null = deleted
  at         bigint not null,           -- ms timestamp of the change on the device
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.saves enable row level security;
create policy "own saves" on public.saves for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2. People: connect requests and private messages. "Friends" = both have connected.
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

create or replace function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from connects a where a.from_uid = auth.uid() and a.to_uid = other)
     and exists (select 1 from connects b where b.from_uid = other and b.to_uid = auth.uid()) $$;

create policy "messages: parties read" on public.messages for select using (auth.uid() in (from_uid, to_uid));
create policy "messages: send to friends" on public.messages for insert
  with check (auth.uid() = from_uid and public.is_friend(to_uid));
create index if not exists messages_to on public.messages (to_uid, at);

-- Weekly check-ins (the Monday debrief) and nudges: only friends can read them.
create table if not exists public.checkins (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {w, hit, next, at}
  nudges jsonb not null default '{}'    -- {to_uid: week}
);
alter table public.checkins enable row level security;
create policy "checkins: own" on public.checkins for all using (auth.uid() = uid) with check (auth.uid() = uid);
create policy "checkins: friends read" on public.checkins for select using (public.is_friend(uid));

-- 3. Players and reactions: one row per player.
--    XP, level, streak and weekly XP on the player row are ignored by the site: it reads them from public.scores.
--    Group membership on the player row is ignored too: it comes from public.group_members.
create table if not exists public.players (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {tag, nz, md, pf, fz, ev, la, ...}
  updated_at timestamptz not null default now()
);
create table if not exists public.reacts (
  uid  uuid primary key references auth.users on delete cascade,
  data jsonb not null,                  -- {p:{"uid:postId":{t:"v"|"c",at}}, cm:{"uid:postId":[{id,t,at}]}}
  updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['players','reacts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "everyone signed in reads" on public.%I for select to authenticated using (true)', t);
    execute format('create policy "write own row" on public.%I for all to authenticated using (auth.uid() = uid) with check (auth.uid() = uid)', t);
  end loop;
end $$;

-- 4. Posts: one row per post. Public posts: everyone signed in. Friends posts: the owner and their friends only.
create table if not exists public.posts (
  uid  uuid not null references auth.users on delete cascade,
  id   text not null,
  vis  text not null check (vis in ('public','friends')),
  data jsonb not null,                  -- {d, at, z, label, xp, cap, img, qk, proofAt, ...}
  created_at timestamptz not null default now(),
  primary key (uid, id)
);
alter table public.posts enable row level security;
create policy "posts: who can see" on public.posts for select to authenticated
  using (vis = 'public' or uid = auth.uid() or public.is_friend(uid));
create policy "posts: write own" on public.posts for all to authenticated
  using (auth.uid() = uid) with check (auth.uid() = uid);

-- Photos. proof = public posts (public link). proof-friends = private bucket: only the owner and their friends
-- can get a short-lived signed link. Each person writes only to their own folder: <uid>/<file>.
insert into storage.buckets (id, name, public) values ('proof', 'proof', true), ('proof-friends', 'proof-friends', false)
  on conflict do nothing;
create policy "upload own proof" on storage.objects for insert to authenticated
  with check (bucket_id in ('proof','proof-friends') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own proof" on storage.objects for delete to authenticated
  using (bucket_id in ('proof','proof-friends') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "friends photos: owner and friends" on storage.objects for select to authenticated
  using (bucket_id = 'proof-friends' and ((storage.foldername(name))[1] = auth.uid()::text
         or public.is_friend(((storage.foldername(name))[1])::uuid)));

-- 5. Watch data from Garmin / Strava sync jobs.
--    Only the server (Edge Functions, service role) writes here, so a "synced" session can't be faked from the browser.
--    People can read only their own rows: Strava's terms allow showing Strava data to its owner only.
create table if not exists public.activities (
  user_id uuid not null references auth.users on delete cascade,
  ext_id  text not null,                -- e.g. 'strava:123456', dedupes repeat syncs
  date    date not null, type text not null check (type in ('run','ride','swim','walk','gym','sport','other')),
  min numeric, km numeric, hr numeric, src text not null check (src in ('garmin','strava','manual')),
  name text,                            -- the activity title, for the owner's own log
  primary key (user_id, ext_id)
);
create table if not exists public.sleep (
  user_id uuid not null references auth.users on delete cascade,
  date date not null, h numeric not null, sc numeric, src text not null,
  primary key (user_id, date)
);
alter table public.activities enable row level security;
alter table public.sleep enable row level security;
create policy "own activities: read" on public.activities for select using (auth.uid() = user_id);
create policy "own sleep: read" on public.sleep for select using (auth.uid() = user_id);

-- Linked Garmin / Strava accounts. Tokens live in oauth_tokens, which has no policies at all,
-- so only the server can read them. linked_accounts just tells the page what's connected.
create table if not exists public.oauth_tokens (
  user_id  uuid not null references auth.users on delete cascade,
  provider text not null check (provider in ('garmin','strava')),
  ext_user text not null,               -- their Garmin / Strava athlete id, to route webhooks
  access_token text not null, refresh_token text, expires_at timestamptz,
  primary key (user_id, provider)
);
alter table public.oauth_tokens enable row level security;
create table if not exists public.linked_accounts (
  user_id  uuid not null references auth.users on delete cascade,
  provider text not null check (provider in ('garmin','strava')),
  linked_at timestamptz not null default now(),
  primary key (user_id, provider)
);
alter table public.linked_accounts enable row level security;
create policy "linked: own read" on public.linked_accounts for select using (auth.uid() = user_id);
create policy "linked: own unlink" on public.linked_accounts for delete using (auth.uid() = user_id);

-- 6. Scores, worked out by the server.
--    A phone can only say "I did X" through claim(). The server decides the points, uses its own clock
--    (Australia/Sydney day, so nothing can be backdated), caps each kind per day, and for photo kinds
--    checks that a fresh photo really was uploaded. Synced Garmin / Strava sessions score automatically.
create table if not exists public.score_rules (
  kind  text primary key,
  zone  text not null check (zone in ('forge','lab','dojo','vault','sanctum')),
  pts   int  not null,
  grp   text not null,                  -- kinds in the same grp share the daily cap
  cap   int  not null,                  -- per day (per week for the check-in)
  needs text not null check (needs in ('tick','photo','synced'))
);
insert into public.score_rules (kind, zone, pts, grp, cap, needs) values
  ('synced_forge', 'forge',   150, 'train',   2, 'synced'),  -- watch session, 20+ minutes
  ('photo_forge',  'forge',   150, 'train',   2, 'photo'),   -- training post with a live photo
  ('photo_lab',    'lab',      40, 'meal',    3, 'photo'),   -- meal post with a live photo
  ('photo_dojo',   'dojo',     25, 'dojo_p',  2, 'photo'),
  ('photo_vault',  'vault',    25, 'vault_p', 1, 'photo'),
  ('photo_sanctum','sanctum',  25, 'sanc_p',  1, 'photo'),
  ('tick_dojo',    'dojo',     25, 'dojo_t',  4, 'tick'),    -- a daily standard ticked off
  ('tick_sanctum', 'sanctum',  25, 'sanc_t',  3, 'tick'),    -- a practice ticked off
  ('tick_vault',   'vault',    25, 'vault_t', 1, 'tick'),    -- spending logged
  ('checkin',      'dojo',    100, 'checkin', 1, 'tick')     -- the weekly debrief, once a week
on conflict (kind) do update set zone = excluded.zone, pts = excluded.pts, grp = excluded.grp, cap = excluded.cap, needs = excluded.needs;
alter table public.score_rules enable row level security;
create policy "rules: everyone reads" on public.score_rules for select to authenticated using (true);

create table if not exists public.score_events (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind    text not null references public.score_rules,
  zone    text not null,
  pts     int  not null,
  ref     text not null,                -- what it was for; each thing scores once
  day     date not null,
  at      timestamptz not null default now(),
  unique (user_id, kind, ref)
);
alter table public.score_events enable row level security;
create policy "score events: own read" on public.score_events for select using (auth.uid() = user_id);
-- no insert policy: only claim() and the activities trigger add rows

create table if not exists public.scores (
  user_id  uuid primary key references auth.users on delete cascade,
  xp       int  not null default 0,     -- all time
  wk       date,                        -- Monday of the week wk_xp and wz belong to
  wk_xp    int  not null default 0,
  wz       jsonb not null default '{}', -- this week's XP by zone, for group targets
  last_day date,
  streak   int  not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.scores enable row level security;
create policy "scores: everyone signed in reads" on public.scores for select to authenticated using (true);
-- no write policies: only the trigger below changes scores

create or replace function public.au_day() returns date language sql stable as $$
  select (now() at time zone 'Australia/Sydney')::date $$;

create or replace function public.apply_score() returns trigger
language plpgsql security definer set search_path = public as $$
declare w date := new.day - (extract(isodow from new.day)::int - 1); s public.scores%rowtype;
begin
  insert into scores (user_id) values (new.user_id) on conflict do nothing;
  select * into s from scores where user_id = new.user_id for update;
  s.xp := s.xp + new.pts;
  if s.wk is null or w > s.wk then s.wk := w; s.wk_xp := 0; s.wz := '{}'; end if;
  if w = s.wk then
    s.wk_xp := s.wk_xp + new.pts;
    s.wz := jsonb_set(s.wz, array[new.zone], to_jsonb(coalesce((s.wz ->> new.zone)::int, 0) + new.pts));
  end if;
  if s.last_day is null or new.day > s.last_day then
    s.streak := case when s.last_day = new.day - 1 then s.streak + 1 else 1 end;
    s.last_day := new.day;
  end if;
  update scores set xp = s.xp, wk = s.wk, wk_xp = s.wk_xp, wz = s.wz, last_day = s.last_day, streak = s.streak, updated_at = now()
   where user_id = new.user_id;
  return null;
end $$;
drop trigger if exists score_events_apply on public.score_events;
create trigger score_events_apply after insert on public.score_events for each row execute function public.apply_score();

-- The only way a phone can earn points. Returns the points given (0 if refused or already counted).
create or replace function public.claim(p_kind text, p_ref text default '') returns int
language plpgsql security definer set search_path = public as $$
declare r public.score_rules%rowtype; me uuid := auth.uid(); d date := public.au_day(); n int; v_ref text;
begin
  if me is null then return 0; end if;
  select * into r from score_rules where kind = p_kind;
  if not found or r.needs = 'synced' then return 0; end if;
  if r.needs = 'photo' then
    -- a photo this person uploaded in the last 6 hours, and each photo scores once
    if not exists (select 1 from storage.objects o
                   where o.bucket_id in ('proof','proof-friends') and o.name = p_ref
                     and (storage.foldername(o.name))[1] = me::text and o.created_at > now() - interval '6 hours')
       or exists (select 1 from score_events e where e.user_id = me and e.ref = p_ref) then
      return 0;
    end if;
    v_ref := p_ref;
  elsif p_kind = 'checkin' then
    v_ref := (d - (extract(isodow from d)::int - 1))::text;            -- once per week
  else
    v_ref := d::text || ':' || left(coalesce(p_ref, ''), 60);          -- once per thing per day
  end if;
  select count(*) into n from score_events e join score_rules x on x.kind = e.kind
   where e.user_id = me and x.grp = r.grp and (case when p_kind = 'checkin' then e.ref = v_ref else e.day = d end);
  if n >= r.cap then return 0; end if;
  insert into score_events (user_id, kind, zone, pts, ref, day) values (me, r.kind, r.zone, r.pts, v_ref, d)
    on conflict do nothing;
  get diagnostics n = row_count;
  return case when n = 1 then r.pts else 0 end;
end $$;
revoke execute on function public.claim(text, text) from public, anon;
grant execute on function public.claim(text, text) to authenticated;

-- Synced sessions score themselves (sessions from the last 2 days only, 20+ minutes, shared cap with photo training).
create or replace function public.score_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare r public.score_rules%rowtype; n int;
begin
  if new.src = 'manual' or coalesce(new.min, 0) < 20 or new.date < public.au_day() - 2 then return null; end if;
  select * into r from score_rules where kind = 'synced_forge';
  select count(*) into n from score_events e join score_rules x on x.kind = e.kind
   where e.user_id = new.user_id and x.grp = r.grp and e.day = new.date;
  if n < r.cap then
    insert into score_events (user_id, kind, zone, pts, ref, day) values (new.user_id, r.kind, r.zone, r.pts, new.ext_id, new.date)
      on conflict do nothing;
  end if;
  return null;
end $$;
drop trigger if exists activities_score on public.activities;
create trigger activities_score after insert on public.activities for each row execute function public.score_activity();

-- 7. Groups: one per zone per person (the primary key makes a second one impossible), 20 people max.
--    Bands link one founder's groups across zones (meta.b = founder uid ~ slug).
create table if not exists public.groups (
  k     text primary key check (k ~ '^[A-Za-z0-9_.~-]{3,80}$'),
  zone  text not null check (zone in ('forge','lab','dojo','vault','sanctum')),
  owner uuid not null references auth.users on delete cascade,
  meta  jsonb not null default '{}',    -- {n, f, g, b, bn}: name, focus, goal, band
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  user_id uuid not null references auth.users on delete cascade,
  zone    text not null,
  k       text not null references public.groups on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (user_id, zone)           -- one group per zone
);
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
create policy "groups: everyone signed in reads" on public.groups for select to authenticated using (true);
create policy "groups: create own" on public.groups for insert to authenticated with check (owner = auth.uid());
create policy "groups: owner edits" on public.groups for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "groups: owner deletes" on public.groups for delete to authenticated using (owner = auth.uid());
create policy "members: everyone signed in reads" on public.group_members for select to authenticated using (true);
create policy "members: join own" on public.group_members for insert to authenticated with check (user_id = auth.uid());
create policy "members: switch own" on public.group_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "members: leave own" on public.group_members for delete to authenticated using (user_id = auth.uid());

create or replace function public.check_join() returns trigger
language plpgsql security definer set search_path = public as $$
declare z text; n int;
begin
  select zone into z from groups where k = new.k for update;      -- lock the group so two people can't both take spot 20
  if z is null then raise exception 'No such group'; end if;
  if z <> new.zone then raise exception 'That group is for another zone'; end if;
  select count(*) into n from group_members where k = new.k and user_id <> new.user_id;
  if n >= 20 then raise exception 'That group is full (20 max)'; end if;
  return new;
end $$;
drop trigger if exists group_join on public.group_members;
create trigger group_join before insert or update on public.group_members for each row execute function public.check_join();

-- Group chat: one row per post, readable only by current members of that group.
create table if not exists public.group_posts (
  id   bigint generated always as identity primary key,
  uid  uuid not null references auth.users on delete cascade,
  grp  text not null,
  t    text not null check (char_length(t) <= 300),
  at   bigint not null
);
alter table public.group_posts enable row level security;
create or replace function public.in_group(g text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_members m where m.user_id = auth.uid() and m.k = g) $$;
create policy "group_posts: members read" on public.group_posts for select using (public.in_group(grp));
create policy "group_posts: members post" on public.group_posts for insert with check (auth.uid() = uid and public.in_group(grp));
create index if not exists group_posts_grp on public.group_posts (grp, at);

-- Live updates
alter publication supabase_realtime add table
  public.saves, public.players, public.reacts, public.posts, public.scores,
  public.connects, public.messages, public.checkins, public.groups, public.group_members, public.group_posts;
