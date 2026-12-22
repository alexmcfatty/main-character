-- Main character: Strava connection.
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
--
-- One row per person who connected Strava. Row level security is ON and there are NO policies,
-- so nobody can read or write this table from the browser, not even the owner. Only the "strava"
-- Edge Function (service role) touches it, which keeps the Strava tokens off people's phones.

create table if not exists public.strava_links (
  user_id       uuid primary key references auth.users on delete cascade,
  athlete_id    bigint,
  athlete_name  text,
  access_token  text,
  refresh_token text,
  expires_at    bigint,                      -- unix seconds, as Strava sends it
  updated_at    timestamptz default now()
);

alter table public.strava_links enable row level security;
revoke all on table public.strava_links from anon, authenticated;
