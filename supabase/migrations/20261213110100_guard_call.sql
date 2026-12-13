-- W36: the shared guard of the Edge Functions in one round trip. guard_call() runs the checks the
-- guard used to make in three to four calls, in the same order and with the same outcomes: an
-- active profile, a live session and its strength (session_strength()), the role, a strong
-- session unless the function allows a weak one, then each rate-limit window (check_rate_limit(),
-- which counts the call). A refused call stops at its first failed check, as before, so only an
-- authorized call counts against the limits.

create function public.guard_call(
  p_user uuid,
  p_session uuid,
  p_roles public.app_role[],
  p_allow_weak boolean,
  p_key text,
  p_limits jsonb
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
  v_strength text;
  v_limit jsonb;
begin
  if jsonb_typeof(p_limits) is distinct from 'array' or jsonb_array_length(p_limits) > 5 then
    raise exception 'p_limits must be an array of at most 5 windows' using errcode = '22023';
  end if;
  select * into v_profile from public.profiles p where p.id = p_user;
  if not found or v_profile.deactivated_at is not null then
    return jsonb_build_object('outcome', 'unauthenticated');
  end if;
  v_strength := public.session_strength(p_user, p_session);
  if v_strength is null then
    return jsonb_build_object('outcome', 'unauthenticated');
  end if;
  if not (v_profile.role = any (p_roles)) then
    return jsonb_build_object('outcome', 'forbidden');
  end if;
  if v_strength <> 'strong' and not p_allow_weak then
    return jsonb_build_object('outcome', 'weak_session');
  end if;
  for v_limit in select e from jsonb_array_elements(p_limits) as e loop
    if not public.check_rate_limit(
      p_key || ':' || (v_limit ->> 'window_s'),
      (v_limit ->> 'max')::integer,
      (v_limit ->> 'window_s')::integer
    ) then
      return jsonb_build_object('outcome', 'rate_limited');
    end if;
  end loop;
  return jsonb_build_object(
    'outcome', 'ok',
    'strong', v_strength = 'strong',
    'role', v_profile.role,
    'display_name', v_profile.display_name,
    'username', v_profile.username
  );
end;
$$;

revoke all on function public.guard_call(uuid, uuid, public.app_role[], boolean, text, jsonb)
from public, anon, authenticated;
grant execute on function public.guard_call(uuid, uuid, public.app_role[], boolean, text, jsonb)
to service_role;
