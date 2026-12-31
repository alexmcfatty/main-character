create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage; create schema extensions;grant usage on schema auth,storage,public to authenticated,anon;
create table auth.users(id uuid primary key,email text,created_at timestamptz default now(),raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
create function auth.role() returns text language sql stable as $$ select 'authenticated' $$;
create table storage.buckets(id text primary key,name text,public bool);create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text,owner uuid);alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;
create publication supabase_realtime;
alter default privileges in schema public grant all on tables to authenticated,anon,service_role;
