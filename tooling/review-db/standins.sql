-- Stand-ins for what Supabase creates around the public schema, loaded before
-- supabase/schema/public.sql. Only what the schema, supabase/seed.sql or supabase/tests use,
-- and only the columns they name; see README.md.

-- The API roles the grants and policies name. service_role bypasses RLS as on Supabase;
-- supabase_auth_admin receives one grant (the access token hook).
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin noinherit bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then create role supabase_auth_admin nologin noinherit; end if;
end $$;
grant anon, authenticated, service_role to postgres;

-- Extensions live in their own schema as on Supabase (tests call extensions.crypt, and
-- 130_security_pass checks that public holds no function anon may call).
create schema if not exists extensions;
grant usage on schema extensions to anon, authenticated, service_role;
alter role postgres set search_path = "$user", public, extensions;
create extension if not exists pgcrypto with schema extensions;
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pgtap') then
    create extension if not exists pgtap with schema extensions;
  end if;
end $$;

-- Supabase Auth: the columns the schema and the test helpers read or write, and the JWT
-- helpers, which read the request settings that PostgREST sets.
create schema if not exists auth;
create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  instance_id uuid, aud text, role text, email text, encrypted_password text, phone text,
  email_confirmed_at timestamptz, confirmation_sent_at timestamptz, last_sign_in_at timestamptz, banned_until timestamptz,
  invited_at timestamptz, email_change text, phone_change text, confirmation_token text, recovery_token text,
  email_change_token_new text,
  raw_app_meta_data jsonb default '{}'::jsonb, raw_user_meta_data jsonb default '{}'::jsonb,
  created_at timestamptz default now(), updated_at timestamptz
);
create table if not exists auth.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz default now(), updated_at timestamptz, not_after timestamptz,
  aal text, ip inet, user_agent text
);
-- How a session began (session_proved_email()).
create table if not exists auth.mfa_amr_claims (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references auth.sessions (id) on delete cascade,
  created_at timestamptz default now(), updated_at timestamptz default now(),
  authentication_method text not null
);
create table if not exists auth.audit_log_entries (
  id uuid primary key default gen_random_uuid(), payload json, created_at timestamptz default now()
);
create table if not exists auth.identities (
  id uuid primary key default gen_random_uuid(), provider_id text, provider text,
  user_id uuid not null references auth.users (id) on delete cascade, identity_data jsonb,
  last_sign_in_at timestamptz, created_at timestamptz default now(), updated_at timestamptz
);
create or replace function auth.uid() returns uuid language sql stable as $f$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid
$f$;
create or replace function auth.jwt() returns jsonb language sql stable as $f$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$f$;
create or replace function auth.role() returns text language sql stable as $f$
  select auth.jwt() ->> 'role'
$f$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
grant all on all tables in schema auth to service_role;

-- Supabase Storage: the two tables with its grants and RLS on, without its functions or API.
-- The policies on storage.objects come from the migrations (migration-extras.mjs).
create schema if not exists storage;
create table if not exists storage.buckets (
  id text primary key, name text, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now()
);
create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
  name text, owner uuid, metadata jsonb, created_at timestamptz default now(), updated_at timestamptz
);
alter table storage.buckets enable row level security;
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated, service_role;
grant all on all tables in schema storage to anon, authenticated, service_role;

-- pg_cron: the job table that cron.schedule() fills, and the log of runs; nothing runs.
create schema if not exists cron;
create table if not exists cron.job (
  jobid bigserial primary key, jobname text unique, schedule text not null, command text not null,
  active boolean default true
);
create table if not exists cron.job_run_details (
  jobid bigint, runid bigserial primary key, job_pid integer, database text, username text,
  command text, status text, return_message text, start_time timestamptz, end_time timestamptz
);
create or replace function cron.schedule(job_name text, schedule text, command text)
  returns bigint language sql as $f$
  insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
  on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
  returning jobid
$f$;
create or replace function cron.unschedule(job_name text) returns boolean language sql as $f$
  with d as (delete from cron.job where jobname = job_name returning 1) select exists (select from d)
$f$;

-- Vault and pg_net, read by public.invoke_scheduled_function(): no secrets, and a request
-- that goes nowhere.
create schema if not exists vault;
create table if not exists vault.decrypted_secrets (name text, decrypted_secret text);
create schema if not exists net;
create or replace function net.http_post(url text, body jsonb default '{}'::jsonb,
  params jsonb default '{}'::jsonb, headers jsonb default '{}'::jsonb,
  timeout_milliseconds integer default 5000) returns bigint
  language sql as $f$ select 0::bigint $f$;
