-- W20 security pass: a signed-out or revoked session stops working at once, and a device code
-- cannot be guessed more than its 5 tries by sending the guesses in parallel.
--
-- Access tokens are signed and live for an hour, so a token keeps its claims after its session
-- is signed out, revoked by a password change or reset, or ended by revoke_sessions(). The
-- session row in auth.sessions is the live state: strong_session() and the functions' guard now
-- require it (docs/SECURITY_REVIEW.md, F-01).

create or replace function public.strong_session()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r public.app_role := public.current_app_role();
  claims jsonb := coalesce(auth.jwt(), '{}'::jsonb);
  v_session text := coalesce(claims ->> 'session_id', '');
begin
  if r is null or v_session !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  if not exists (
    select 1 from auth.sessions s
    where s.id = v_session::uuid
      and s.user_id = (select auth.uid())
      and (s.not_after is null or s.not_after > now())
  ) then
    return false;
  end if;
  if r = 'kid' then
    return exists (
      select 1 from public.kid_sessions ks
      where ks.kid_id = (select auth.uid()) and ks.session_id = v_session::uuid
    );
  end if;
  return coalesce(claims ->> 'aal', '') = 'aal2';
end;
$$;

comment on function public.strong_session() is
  'True for a live session (in auth.sessions) that is aal2 for adults, or registered in kid_sessions for a kid.';

-- The same liveness check for the functions' shared guard, which runs with the service role.
create function public.session_is_active(p_user uuid, p_session uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.sessions s
    where s.id = p_session and s.user_id = p_user
      and (s.not_after is null or s.not_after > now())
  )
$$;

-- Takes one try of a device code before it is checked, in one statement, so parallel guesses
-- each use up a try. Null when the code is used, expired or out of tries.
create function public.claim_device_code_try(p_code uuid, p_max integer)
returns integer
language sql
volatile
security definer
set search_path = ''
as $$
  update public.device_codes c
  set attempts = c.attempts + 1
  where c.id = p_code and c.used_at is null and c.expires_at > now() and c.attempts < p_max
  returning c.attempts
$$;

revoke all on function
  public.session_is_active(uuid, uuid),
  public.claim_device_code_try(uuid, integer)
from public, anon, authenticated;
grant execute on function
  public.session_is_active(uuid, uuid),
  public.claim_device_code_try(uuid, integer)
to service_role;
