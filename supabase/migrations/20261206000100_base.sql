-- W02 base: enums, the updated_at trigger, people, sessions, settings and function-only tables.

create type public.app_role as enum ('parent', 'kid', 'teacher', 'editor', 'admin');
create type public.lesson_status as enum ('draft', 'published');
create type public.video_status as enum ('uploading', 'ready', 'errored');
create type public.attachment_kind as enum ('file', 'link');
create type public.question_type as enum ('mcq', 'numeric', 'exact');
create type public.assessment_kind as enum ('quiz', 'exam');
create type public.attempt_status as enum ('in_progress', 'submitted', 'expired');
create type public.push_platform as enum ('ios', 'android');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- People ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'parent',
  display_name text check (char_length(display_name) <= 80),
  username text unique check (username ~ '^[a-z0-9][a-z0-9_.]{2,29}$'),
  parent_id uuid references public.profiles (id) on delete cascade,
  deactivated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_kid_has_parent check ((role = 'kid') = (parent_id is not null)),
  constraint profiles_kid_has_username check (role <> 'kid' or username is not null)
);
comment on table public.profiles is 'One row per auth user. A kid holds a username and a first name (display_name) only.';
create index profiles_parent_id_idx on public.profiles (parent_id);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Every new auth user gets a profile. Role, username and parent come only from
-- app_metadata, which only the service role can set; self sign-up is a parent.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
  user_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, role, display_name, username, parent_id)
  values (
    new.id,
    coalesce((meta ->> 'role')::public.app_role, 'parent'),
    left(coalesce(meta ->> 'display_name', user_meta ->> 'display_name', user_meta ->> 'full_name', user_meta ->> 'name'), 80),
    meta ->> 'username',
    (meta ->> 'parent_id')::uuid
  );
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kid_id uuid references public.profiles (id) on delete set null,
  text_version text not null check (char_length(text_version) between 1 and 40),
  accepted_at timestamptz not null default now()
);
comment on table public.consents is 'Guardian consent acceptances. create-kid requires one.';
create index consents_parent_id_idx on public.consents (parent_id);
create index consents_kid_id_idx on public.consents (kid_id);

-- Sign-in state (written by functions only) ----------------------------------

create table public.kid_sessions (
  kid_id uuid primary key references public.profiles (id) on delete cascade,
  device_id text not null check (char_length(device_id) between 1 and 200),
  session_id uuid not null,
  started_at timestamptz not null default now()
);
comment on table public.kid_sessions is 'The one registered device and auth session of each kid. Written by register-session.';

create table public.device_codes (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.profiles (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  attempts integer not null default 0 check (attempts >= 0),
  used_at timestamptz,
  created_at timestamptz not null default now()
);
comment on table public.device_codes is 'One-time codes for a kid on a new device. Hash only. Service role only.';
create index device_codes_kid_id_idx on public.device_codes (kid_id, created_at desc);
create index device_codes_created_by_idx on public.device_codes (created_by);

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);
comment on table public.rate_limits is 'Fixed-window counters for check_rate_limit(). Service role only.';

-- Settings and audit -----------------------------------------------------------

create table public.app_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_.]*$'),
  value jsonb not null,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
comment on table public.app_settings is 'Switches and settings. Public keys are readable by any signed-in user; feature switches are named feature.<name>.';
comment on column public.app_settings.is_public is 'Readable by every signed-in user, even before the second step.';
create trigger app_settings_updated_at before update on public.app_settings
  for each row execute function public.set_updated_at();

insert into public.app_settings (key, value, is_public) values ('free_period', 'true'::jsonb, true);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
comment on table public.audit_log is 'Privileged actions. actor_id has no foreign key so history survives account deletion.';
create index audit_log_entity_idx on public.audit_log (entity, entity_id);
create index audit_log_actor_idx on public.audit_log (actor_id);
create index audit_log_created_at_idx on public.audit_log (created_at desc);
