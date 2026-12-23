-- Main character: push notifications (e.g. "Run synced from Strava").
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
--
-- One row per phone or browser that turned notifications on. Each person can add, see and remove only their own rows.
-- The "strava-hook" Edge Function (service role) reads them to send the notification.

create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null references auth.users on delete cascade default auth.uid(),
  p256dh     text not null,
  auth       text not null,
  ua         text,
  created_at timestamptz default now()
);

alter table public.push_subs enable row level security;

drop policy if exists "own push subs read" on public.push_subs;
drop policy if exists "own push subs add" on public.push_subs;
drop policy if exists "own push subs update" on public.push_subs;
drop policy if exists "own push subs remove" on public.push_subs;
create policy "own push subs read"   on public.push_subs for select to authenticated using (user_id = auth.uid());
create policy "own push subs add"    on public.push_subs for insert to authenticated with check (user_id = auth.uid());
create policy "own push subs update" on public.push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own push subs remove" on public.push_subs for delete to authenticated using (user_id = auth.uid());

-- a light cap so one account can't store thousands of endpoints
create index if not exists push_subs_user on public.push_subs (user_id);
