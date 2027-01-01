-- LIVE since 1 January 2027, with Alex's yes. Needs website/schema.sql (with follow.sql) first. Safe to run again.
-- 1. Word filter: slurs, threats and "kill yourself" are starred out before anyone else sees them, whichever app they came from.
--    Ordinary swearing is left alone. Already-saved posts are only cleaned when they're next saved.
--    Add a word:     insert into mc.words values ('word');       (a Postgres pattern, whole words only, at least 3 letters)
--    Take one out:   delete from mc.words where w = 'word';
create table if not exists mc.words (w text primary key);
insert into mc.words values
  ('n[i1!]gg(er|a|uh)(s|z)?'), ('f[a4@]gg?[o0]ts?'), ('f[a4@]gs?'), ('tr[a4]nn(y|ies)'), ('r[e3]t[a4]rd(s|ed)?'), ('k[i1]kes?'),
  ('sp[i1]cs?(?! and span)'), ('ch[i1]nks?(?! in )'), ('p[a4]k[i1]s?'), ('(?<!maine )c[o0]{2}ns?'), ('b[o0]{2}ngs?'), ('ab[o0]s?'), ('w[o0]gs?'),
  ('kys'), ('kill (yo)?ur ?self'), ('neck (yo)?ur ?self'), ('(i''ll|ill|i will|gonna|going to) (kill|rape) (you|u|her|him)'), ('child ?p[o0]rn')
  on conflict do nothing;

create or replace function mc.clean(t text) returns text language plpgsql stable security definer set search_path = '' as $$
declare rx text;
begin
  if t is null then return t; end if;
  select '\m(?:' || string_agg(w, '|') || ')\M' into rx from mc.words;
  return case when rx is null then t else regexp_replace(t, rx, '***', 'gi') end;     -- never longer than what it replaces, so length limits still hold
end $$;
-- the same for everything typed inside a saved record. Names of fields, links and photos are left alone
create or replace function mc.clean_json(j jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if jsonb_typeof(j) = 'string' then return case when j #>> '{}' ~* '^(https?:|data:|blob:)|^[^ ]*/[^ ]*$' then j else to_jsonb(mc.clean(j #>> '{}')) end;
  elsif jsonb_typeof(j) = 'array' then return (select coalesce(jsonb_agg(mc.clean_json(v) order by n), '[]') from jsonb_array_elements(j) with ordinality x(v, n));
  elsif jsonb_typeof(j) = 'object' then return (select coalesce(jsonb_object_agg(k, mc.clean_json(v)), '{}') from jsonb_each(j) x(k, v));
  end if;
  return j;
end $$;
create or replace function mc.clean_t()    returns trigger language plpgsql security definer set search_path = '' as $$ begin new.t := mc.clean(new.t); return new; end $$;
create or replace function mc.clean_data() returns trigger language plpgsql security definer set search_path = '' as $$ begin new.data := mc.clean_json(new.data); return new; end $$;
create or replace function mc.clean_meta() returns trigger language plpgsql security definer set search_path = '' as $$ begin new.meta := mc.clean_json(new.meta); return new; end $$;
do $$ declare x text[]; begin
  foreach x slice 1 in array array[['posts','data'],['players','data'],['reacts','data'],['groups','meta'],['messages','t'],['group_posts','t'],['connects','t']] loop
    execute format('drop trigger if exists clean_words on public.%I', x[1]);
    execute format('create trigger clean_words before insert or update of %I on public.%I for each row execute function mc.clean_%s()', x[2], x[1], x[2]);
  end loop;
end $$;

-- 2. A post three different people report is hidden from everyone but its owner, until you've looked at it.
--    See what's waiting:  select created_at, why, about_uid, post_id from public.reports order by created_at desc limit 50;
--    Put a post back:     insert into mc.cleared values ('<about_uid>', '<post_id>');
--    Take one down now:   insert into mc.taken_down values ('<about_uid>', '<post_id>');
create table if not exists mc.cleared    (uid uuid not null references auth.users on delete cascade, post_id text not null, primary key (uid, post_id));
create table if not exists mc.taken_down (uid uuid not null references auth.users on delete cascade, post_id text not null, primary key (uid, post_id));
create index if not exists reports_post on public.reports (about_uid, post_id);
create or replace function mc.hidden_post(u uuid, p text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from mc.taken_down d where d.uid = u and d.post_id = p)
      or ((select count(distinct r.from_uid) from public.reports r where r.about_uid = u and r.post_id = p and r.from_uid <> u) >= 3
          and not exists (select 1 from mc.cleared c where c.uid = u and c.post_id = p)) $$;
drop policy if exists "posts: not hidden" on public.posts;
create policy "posts: not hidden" on public.posts as restrictive for select to authenticated using (uid = auth.uid() or not mc.hidden_post(uid, id));

revoke all on mc.words, mc.cleared, mc.taken_down from public, anon, authenticated;
revoke execute on function mc.clean(text), mc.clean_json(jsonb), mc.clean_t(), mc.clean_data(), mc.clean_meta(), mc.hidden_post(uuid, text) from public, anon, authenticated;
grant execute on function mc.hidden_post(uuid, text) to authenticated;
