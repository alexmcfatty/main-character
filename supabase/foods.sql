-- Stay Delusional: food labels added from a scan, shared so the next person's scan finds them.
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
-- Holds the barcode, name, brand and nutrition panel. Nobody can see who added one.
create table if not exists public.shared_foods (
  code  text not null check (code ~ '^[0-9]{8,14}$'),
  by    uuid not null references auth.users on delete cascade default auth.uid(),
  name  text not null check (char_length(name) between 1 and 60),
  brand text not null default '' check (char_length(brand) <= 30),
  org   boolean not null default false,
  v     jsonb not null check (jsonb_typeof(v) = 'array' and jsonb_array_length(v) = 9),  -- kcal, protein, carbs, fat, fibre, sugars, sat fat, sodium, serve g
  at    timestamptz not null default now(),
  primary key (code, by)
);
alter table public.shared_foods enable row level security;
drop policy if exists "own foods" on public.shared_foods;
create policy "own foods" on public.shared_foods for all to authenticated
  using (by = auth.uid()) with check (by = auth.uid());

-- The entry closest to what most people typed for that barcode, without who typed it.
create or replace function public.find_food(c text)
returns table (name text, brand text, org boolean, v jsonb)
language sql stable security definer set search_path = '' as $$
  with e as (select s.name, s.brand, s.org, s.v, s.at,
                    case when jsonb_typeof(s.v->0) = 'number' then (s.v->>0)::numeric end as k
             from public.shared_foods s where s.code = c),
       m as (select percentile_disc(0.5) within group (order by e.k) as mid from e where e.k is not null)
  select e.name, e.brand, e.org, e.v from e, m where e.k is not null
  order by abs(e.k - m.mid), e.at desc limit 1
$$;
revoke all on function public.find_food(text) from public, anon;
grant execute on function public.find_food(text) to authenticated;
