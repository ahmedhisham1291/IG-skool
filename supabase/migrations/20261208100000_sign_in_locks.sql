-- W24 sign-in hardening: locks on wrong passwords and wrong second-step codes.
--
-- Supabase Auth calls these two Postgres hooks on every password check and every MFA code
-- check (config.jsonc, auth.hook). They count failures in public.rate_limits and lock:
--   * a password after 10 wrong tries in 15 minutes, for 15 minutes. The refusal is the same
--     "Invalid login credentials" answer as a wrong password or an unknown email, so a lock
--     never tells anyone that the account exists;
--   * a second-step factor (WhatsApp or authenticator app) after 5 wrong codes, for 10
--     minutes, the lifetime of a code. Auth then signs the user out of every session.
-- A right password or code while not locked clears the count. Only supabase_auth_admin (the
-- Auth server) may call the hooks. On the hosted project these hooks need the Team plan or
-- above (docs/SETUP.md); the local stack and CI always run them.

create function public.auth_lock_check(
  p_kind text,
  p_subject uuid,
  p_valid boolean,
  p_max integer,
  p_lock_s integer
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_fail_key text := 'auth-fail:' || p_kind || ':' || p_subject::text;
  v_lock_key text := 'auth-lock:' || p_kind || ':' || p_subject::text;
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_lock_s) * p_lock_s);
  v_failures integer;
begin
  -- A lock row's window_start is the moment the lock began.
  delete from public.rate_limits r
  where r.key = v_lock_key and r.window_start <= now() - make_interval(secs => p_lock_s);
  if exists (select 1 from public.rate_limits r where r.key = v_lock_key) then
    return false;
  end if;

  delete from public.rate_limits r where r.key = v_fail_key and r.window_start < v_window;
  if p_valid then
    delete from public.rate_limits r where r.key = v_fail_key;
    return true;
  end if;

  insert into public.rate_limits as r (key, window_start, count)
  values (v_fail_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_failures;

  if v_failures >= p_max then
    delete from public.rate_limits r where r.key = v_fail_key;
    insert into public.rate_limits (key, window_start, count) values (v_lock_key, now(), 1)
    on conflict (key, window_start) do nothing;
  end if;
  -- This try was wrong: Auth answers as for any wrong password or code.
  return true;
end;
$$;
comment on function public.auth_lock_check(text, uuid, boolean, integer, integer) is
  'Counts a failed sign-in step and locks after p_max failures for p_lock_s seconds. False while locked.';

create function public.hook_password_verification_attempt(event jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if public.auth_lock_check(
    'password',
    (event ->> 'user_id')::uuid,
    coalesce((event ->> 'valid')::boolean, false),
    10,
    900
  ) then
    return jsonb_build_object('decision', 'continue');
  end if;
  -- The exact words of Auth's wrong-password answer: a lock looks like any failed sign-in.
  return jsonb_build_object(
    'decision', 'reject',
    'message', 'Invalid login credentials',
    'should_logout_user', false
  );
end;
$$;

create function public.hook_mfa_verification_attempt(event jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if public.auth_lock_check(
    'mfa',
    (event ->> 'factor_id')::uuid,
    coalesce((event ->> 'valid')::boolean, false),
    5,
    600
  ) then
    return jsonb_build_object('decision', 'continue');
  end if;
  return jsonb_build_object(
    'decision', 'reject',
    'message', 'Too many wrong codes. Wait 10 minutes, then sign in again.'
  );
end;
$$;

revoke all on function
  public.auth_lock_check(text, uuid, boolean, integer, integer),
  public.hook_password_verification_attempt(jsonb),
  public.hook_mfa_verification_attempt(jsonb)
from public, anon, authenticated;

grant execute on function
  public.hook_password_verification_attempt(jsonb),
  public.hook_mfa_verification_attempt(jsonb)
to supabase_auth_admin;
grant execute on function public.auth_lock_check(text, uuid, boolean, integer, integer)
to service_role;
