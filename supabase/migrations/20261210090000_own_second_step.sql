-- W28 the second step on our own functions (adr 0026).
--
-- The adults' second step leaves Supabase MFA: a WhatsApp code through Twilio Verify or a code
-- from an authenticator app, both checked by our Edge Functions. A session that passed is a row
-- in verified_sessions, and strong_session() asks for that row instead of the `aal` claim. The
-- three tables are reached only by the functions (service role): RLS on, no permissive policy.

create table public.whatsapp_steps (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  phone_e164 text check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  verified_at timestamptz,
  pending_phone_e164 text check (pending_phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  pending_expires_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint whatsapp_steps_verified check ((phone_e164 is null) = (verified_at is null)),
  constraint whatsapp_steps_pending check ((pending_phone_e164 is null) = (pending_expires_at is null))
);
comment on table public.whatsapp_steps is
  'The verified WhatsApp number of an adult''s second step, and a number being set up. Functions only.';

create table public.totp_steps (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  secret_enc text,
  confirmed_at timestamptz,
  last_step bigint,
  pending_secret_enc text,
  pending_expires_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint totp_steps_confirmed check ((secret_enc is null) = (confirmed_at is null)),
  constraint totp_steps_pending check ((pending_secret_enc is null) = (pending_expires_at is null))
);
comment on table public.totp_steps is
  'Authenticator app secrets, AES-256-GCM under SECOND_STEP_KEY; last_step is never accepted again. Functions only.';

create table public.verified_sessions (
  session_id uuid primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  method text not null check (method in ('whatsapp', 'totp')),
  verified_at timestamptz not null default now()
);
create index verified_sessions_user_id_idx on public.verified_sessions (user_id);
comment on table public.verified_sessions is
  'Adult sessions that passed the second step. Written only by the functions after a code was checked.';

alter table public.whatsapp_steps enable row level security;
alter table public.totp_steps enable row level security;
alter table public.verified_sessions enable row level security;
revoke all on public.whatsapp_steps, public.totp_steps, public.verified_sessions from anon, authenticated;
create policy strong_session on public.whatsapp_steps as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.totp_steps as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.verified_sessions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The one rule --------------------------------------------------------------------------------

-- How strong a session is: null when the user has no active profile or the session is not live
-- in auth.sessions (signed out, revoked, past its time box); 'strong' for a kid's registered
-- session or an adult session in verified_sessions; else 'weak'. Primary-key probes only.
-- strong_session() and the functions' guard both use it.
create function public.session_strength(p_user uuid, p_session uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p.role is null then null
    when not exists (
      select 1 from auth.sessions s
      where s.id = p_session and s.user_id = p_user
        and (s.not_after is null or s.not_after > now())
    ) then null
    when p.role = 'kid' then
      case when exists (
        select 1 from public.kid_sessions ks where ks.kid_id = p_user and ks.session_id = p_session
      ) then 'strong' else 'weak' end
    else
      case when exists (
        select 1 from public.verified_sessions v where v.session_id = p_session and v.user_id = p_user
      ) then 'strong' else 'weak' end
  end
  from (
    select (select pr.role from public.profiles pr where pr.id = p_user and pr.deactivated_at is null) as role
  ) p
$$;
comment on function public.session_strength(uuid, uuid) is
  'null: no live session of an active user; strong: registered kid session or verified adult session; else weak.';

-- Policies call it as `(select public.strong_session())`, an init plan evaluated once per statement.
create or replace function public.strong_session()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_session text := coalesce(auth.jwt() ->> 'session_id', '');
begin
  if v_session !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return coalesce(public.session_strength((select auth.uid()), v_session::uuid) = 'strong', false);
end;
$$;
comment on function public.strong_session() is
  'True for a live session that is in verified_sessions for adults, or registered in kid_sessions for a kid. The aal claim is not used.';

-- What the web panel's route guard needs, in its one database call per request: the caller's
-- role, whether this session is strong and whether a second step is set up. Own row only.
create function public.my_access()
returns table (role public.app_role, strong boolean, has_second_step boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select p.role,
    public.strong_session(),
    exists (select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null)
      or exists (select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null)
  from public.profiles p
  where p.id = (select auth.uid()) and p.deactivated_at is null
$$;

-- Sessions ------------------------------------------------------------------------------------

-- Signing out everywhere also forgets which sessions passed the second step.
create or replace function public.revoke_sessions(p_user uuid, p_keep uuid default null)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from public.verified_sessions v
  where v.user_id = p_user and (p_keep is null or v.session_id <> p_keep);
  delete from auth.sessions s
  where s.user_id = p_user and (p_keep is null or s.id <> p_keep);
  get diagnostics removed = row_count;
  return removed;
end;
$$;

-- Signs one session out (a method locked by wrong codes).
create function public.end_session(p_user uuid, p_session uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.verified_sessions v where v.session_id = p_session and v.user_id = p_user;
  delete from auth.sessions s where s.id = p_session and s.user_id = p_user;
$$;

-- Locks: 5 wrong codes for one user and method lock that method for 10 minutes ----------------

create function public.second_step_locked(p_user uuid, p_method text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.rate_limits r
    where r.key = 'auth-lock:step-' || p_method || ':' || p_user::text
      and r.window_start > now() - interval '10 minutes'
  )
$$;

-- Counts one checked code: 'ok', 'wrong', or 'locked' (locked before, or by this wrong code).
create function public.second_step_try(p_user uuid, p_method text, p_valid boolean)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_method not in ('whatsapp', 'totp') then
    raise exception 'unknown method' using errcode = '22023';
  end if;
  if not public.auth_lock_check('step-' || p_method, p_user, p_valid, 5, 600) then
    return 'locked';
  end if;
  if p_valid then
    return 'ok';
  end if;
  if public.second_step_locked(p_user, p_method) then
    return 'locked';
  end if;
  return 'wrong';
end;
$$;

-- Set-up and removal, serialized per user on the profile row ----------------------------------

-- Makes the pending number or secret the confirmed one. With p_first_only, only while the user
-- has no confirmed method at all (a first-step session sets up the first method only).
-- False when there is nothing pending, it expired, or the rule refuses.
create function public.confirm_second_step(
  p_user uuid, p_method text, p_first_only boolean, p_last_step bigint default null
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  if p_first_only and (
    exists (select 1 from public.whatsapp_steps w where w.user_id = p_user and w.verified_at is not null)
    or exists (select 1 from public.totp_steps t where t.user_id = p_user and t.confirmed_at is not null)
  ) then
    return false;
  end if;
  if p_method = 'whatsapp' then
    update public.whatsapp_steps w
    set phone_e164 = w.pending_phone_e164, verified_at = now(),
        pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
    where w.user_id = p_user and w.pending_phone_e164 is not null and w.pending_expires_at > now();
  elsif p_method = 'totp' then
    update public.totp_steps t
    set secret_enc = t.pending_secret_enc, confirmed_at = now(), last_step = p_last_step,
        pending_secret_enc = null, pending_expires_at = null, updated_at = now()
    where t.user_id = p_user and t.pending_secret_enc is not null and t.pending_expires_at > now();
  else
    raise exception 'unknown method' using errcode = '22023';
  end if;
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

-- Removes a confirmed method, never the last one. False when it is the last or not there.
create function public.remove_second_step(p_user uuid, p_method text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_has_whatsapp boolean;
  v_has_totp boolean;
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  v_has_whatsapp := exists (
    select 1 from public.whatsapp_steps w where w.user_id = p_user and w.verified_at is not null);
  v_has_totp := exists (
    select 1 from public.totp_steps t where t.user_id = p_user and t.confirmed_at is not null);
  if not (v_has_whatsapp and v_has_totp) then
    return false;
  end if;
  if p_method = 'whatsapp' then
    delete from public.whatsapp_steps w where w.user_id = p_user;
  elsif p_method = 'totp' then
    delete from public.totp_steps t where t.user_id = p_user;
  else
    raise exception 'unknown method' using errcode = '22023';
  end if;
  return true;
end;
$$;

-- Marks an authenticator step used; false when it (or a later one) was used already.
create function public.use_totp_step(p_user uuid, p_step bigint)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.totp_steps t
  set last_step = p_step, updated_at = now()
  where t.user_id = p_user and t.confirmed_at is not null
    and (t.last_step is null or t.last_step < p_step);
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

-- Daily clean-up: verified sessions whose Auth session is gone, and abandoned set-ups ---------

create function public.prune_second_steps()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.verified_sessions v
  where not exists (select 1 from auth.sessions s where s.id = v.session_id);
  update public.whatsapp_steps w
  set pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
  where w.pending_expires_at < now();
  delete from public.whatsapp_steps w where w.verified_at is null and w.pending_phone_e164 is null;
  update public.totp_steps t
  set pending_secret_enc = null, pending_expires_at = null, updated_at = now()
  where t.pending_expires_at < now();
  delete from public.totp_steps t where t.confirmed_at is null and t.pending_secret_enc is null;
$$;

select cron.schedule('prune-second-steps', '17 3 * * *', 'select public.prune_second_steps()');

-- Supabase MFA is off (config.jsonc): its hook goes.
drop function public.hook_mfa_verification_attempt(jsonb);

revoke all on function
  public.session_strength(uuid, uuid),
  public.my_access(),
  public.end_session(uuid, uuid),
  public.second_step_locked(uuid, text),
  public.second_step_try(uuid, text, boolean),
  public.confirm_second_step(uuid, text, boolean, bigint),
  public.remove_second_step(uuid, text),
  public.use_totp_step(uuid, bigint),
  public.prune_second_steps()
from public, anon, authenticated;
grant execute on function public.my_access() to authenticated;
grant execute on function
  public.session_strength(uuid, uuid),
  public.end_session(uuid, uuid),
  public.second_step_locked(uuid, text),
  public.second_step_try(uuid, text, boolean),
  public.confirm_second_step(uuid, text, boolean, bigint),
  public.remove_second_step(uuid, text),
  public.use_totp_step(uuid, bigint)
to service_role;
