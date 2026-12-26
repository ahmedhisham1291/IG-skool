-- W247 (docs/adr/0129): an admin disables a parent or a kid found abusing the service, and enables
-- them again. It builds on profiles.deactivated_at and admin_set_deactivated(). New here: one rule
-- of who is active, which also stops the kids of a disabled parent without touching their own
-- rows; a reason; no admin as the target; an answer of its own for a disabled person who signs in.

-- The one rule: not disabled, and for a kid the parent not disabled either.
create function public.account_active(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    left join public.profiles parent on parent.id = p.parent_id
    where p.id = p_user and p.deactivated_at is null and parent.deactivated_at is null)
$$;
revoke all on function public.account_active(uuid) from public, anon, authenticated;
grant execute on function public.account_active(uuid) to service_role;

-- strong_session() and guard_call() both rest on session_strength(): with no strength, every table
-- policy and every function refuses, also with a token made before.
create or replace function public.session_strength(p_user uuid, p_session uuid) returns text
language sql stable security definer
set search_path = ''
as $$
  select case
    when p.role is null then null
    when not exists (
      select 1 from auth.sessions s
      where s.id = p_session and s.user_id = p_user
        and (s.not_after is null or s.not_after > now())
    ) then null
    when exists (
      select 1 from public.panel_sessions ps
      where ps.session_id = p_session and ps.seen_at <= now() - public.panel_idle_limit()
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
    select (select pr.role from public.profiles pr where pr.id = p_user and public.account_active(pr.id)) as role
  ) p
$$;

create or replace function public.current_app_role() returns public.app_role
language sql stable security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid()) and public.account_active(p.id)
$$;

create or replace function public.my_access() returns table(role public.app_role, strong boolean, has_second_step boolean)
language sql stable security definer
set search_path = ''
as $$
  select p.role,
    public.strong_session(),
    exists (select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null)
      or exists (select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null)
  from public.profiles p
  where p.id = (select auth.uid()) and public.account_active(p.id)
$$;

-- A disabled person with a live session (the right password, after they were signed out) is told
-- that the account is not available; anyone else gets the answer of a dead session.
create or replace function public.guard_call(p_user uuid, p_session uuid, p_roles public.app_role[], p_allow_weak boolean, p_key text, p_limits jsonb) returns jsonb
language plpgsql security definer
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
  if not found then
    return jsonb_build_object('outcome', 'unauthenticated');
  end if;
  if not public.account_active(p_user) then
    return jsonb_build_object('outcome', case when exists (
      select 1 from auth.sessions s where s.id = p_session and s.user_id = p_user
        and (s.not_after is null or s.not_after > now())
    ) then 'account_disabled' else 'unauthenticated' end);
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

-- Kids of a disabled parent get no notification either.
create or replace function public.notification_audience(p_kind text, p_entity uuid) returns table(user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql stable security definer
set search_path = ''
as $$
  with kids as (
    select k.id, k.display_name, k.parent_id, false as with_parent
    from public.profiles k
    where p_kind = 'lesson_published'
      and k.role = 'kid' and public.account_active(k.id)
      and public.lesson_completable(p_entity)
      and public.can_access_lesson(k.id, p_entity)
    union all
    select k.id, k.display_name, k.parent_id, a.kid_id is not null
    from public.attachments a
    join public.profiles k on k.role = 'kid' and public.account_active(k.id)
    where p_kind = 'attachment_added' and a.id = p_entity
      and public.can_access_lesson(k.id, a.lesson_id)
      and (
        (a.kid_id is not null and k.id = a.kid_id)
        or (a.kid_id is null and a.class_id is not null and exists (
          select 1 from public.class_members m where m.class_id = a.class_id and m.kid_id = k.id))
        or (a.kid_id is null and a.class_id is null)
      )
    union all
    select k.id, k.display_name, k.parent_id, true
    from public.attempts t
    join public.assessments s on s.id = t.assessment_id and s.kind = 'exam'
    join public.profiles k on k.id = t.kid_id and k.role = 'kid' and public.account_active(k.id)
    where p_kind = 'exam_result' and t.id = p_entity and t.status = 'submitted'
  )
  select kids.id, 'kid', kids.id, kids.display_name from kids
  union all
  select p.id, 'parent', kids.id, kids.display_name
  from kids
  join public.profiles p on p.id = kids.parent_id and p.role = 'parent' and p.deactivated_at is null
  where kids.with_parent
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and public.account_active(k.id)
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.profiles k
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where k.role = 'kid' and public.account_active(k.id) and (
    (p_kind = 'kid_added' and k.id = p_entity)
    or (p_kind = 'kid_code_made' and k.id::text = (
      select a.entity_id from public.audit_log a
      where a.id = p_entity and a.action = 'device_code.create_for_parent')));
$$;

drop function public.admin_set_deactivated(uuid, boolean);
create function public.admin_set_deactivated(p_user uuid, p_deactivated boolean, p_reason text default null)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before public.profiles;
  v_at timestamptz;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_member uuid;
begin
  perform public.require_admin();
  if not public.check_rate_limit('admin_set_deactivated:' || auth.uid()::text, 60, 3600) then
    raise exception 'rate limited' using errcode = 'PT429';
  end if;
  if p_user is null or p_deactivated is null then
    raise exception 'user and state are required' using errcode = '22023';
  end if;
  if char_length(v_reason) > 300 or (p_deactivated and coalesce(char_length(v_reason), 0) < 3) then
    raise exception 'a reason of 3 to 300 characters is required' using errcode = '22023';
  end if;
  if p_user = auth.uid() then
    raise exception 'an admin cannot deactivate their own account' using errcode = '22023';
  end if;
  select * into v_before from public.profiles p where p.id = p_user for update;
  if not found then
    raise exception 'no such user' using errcode = 'P0002';
  end if;
  if v_before.role = 'admin' then
    raise exception 'an admin account cannot be disabled here' using errcode = '22023';
  end if;
  -- A repeat changes nothing: the first time, reason and admin stay on record.
  if (v_before.deactivated_at is not null) = p_deactivated then
    return v_before.deactivated_at;
  end if;

  update public.profiles p set deactivated_at = case when p_deactivated then now() end
  where p.id = p_user
  returning p.deactivated_at into v_at;
  if p_deactivated then
    -- The person and, for a parent, the kids: signed out now, and no code waits for them.
    for v_member in
      select p.id from public.profiles p where p.id = p_user or p.parent_id = p_user order by p.id
    loop
      perform public.revoke_sessions(v_member, null);
      delete from public.kid_sessions ks where ks.kid_id = v_member;
      delete from public.device_codes d where d.kid_id = v_member and d.used_at is null;
    end loop;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    case when p_deactivated then 'user.deactivate' else 'user.reactivate' end,
    'profiles',
    p_user::text,
    jsonb_strip_nulls(jsonb_build_object('role', v_before.role, 'reason', v_reason))
  );
  return v_at;
end;
$$;
revoke all on function public.admin_set_deactivated(uuid, boolean, text) from public, anon;
grant execute on function public.admin_set_deactivated(uuid, boolean, text) to authenticated, service_role;

-- The people pages tell a kid who is stopped by the parent's account from one who is not.
drop function public.admin_people(text, public.app_role, uuid, uuid, integer, integer);
create function public.admin_people(p_search text default null, p_role public.app_role default null, p_id uuid default null, p_parent uuid default null, p_limit integer default 25, p_offset integer default 0) returns table(id uuid, role public.app_role, display_name text, username text, parent_id uuid, parent_name text, deactivated_at timestamp with time zone, created_at timestamp with time zone, email text, last_sign_in_at timestamp with time zone, invite_pending boolean, second_steps text[], kid_count integer, access text, access_ends_at timestamp with time zone, paid boolean, parent_disabled boolean, total_count bigint)
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_search text := nullif(lower(btrim(left(coalesce(p_search, ''), 100))), '');
begin
  perform public.require_admin();
  return query
  select
    p.id,
    p.role,
    p.display_name,
    p.username,
    p.parent_id,
    parent.display_name,
    p.deactivated_at,
    p.created_at,
    case when p.role = 'kid' then null else u.email::text end,
    u.last_sign_in_at,
    (u.invited_at is not null and u.last_sign_in_at is null),
    array_remove(array[
      case when exists (
        select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null
      ) then 'phone' end,
      case when exists (
        select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null
      ) then 'totp' end
    ], null),
    (select count(*)::integer from public.profiles k where k.parent_id = p.id),
    case when p.role = 'kid' then coalesce(a.kind, 'none') end,
    a.ends_at,
    p.role = 'kid' and exists (
      select 1 from public.entitlements e
      where e.user_id = p.id and e.kind = 'pro' and e.subject_id is null and e.starts_at <= now()
        and (e.ends_at is null or e.ends_at > now())),
    parent.deactivated_at is not null,
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.profiles parent on parent.id = p.parent_id
  left join lateral (
    select e.kind, e.ends_at from public.entitlements e
    where e.user_id = p.id and e.subject_id is null and e.starts_at <= now()
      and (e.ends_at is null or e.ends_at > now())
    order by case e.kind when 'grant' then 0 when 'pro' then 1 else 2 end
    limit 1
  ) a on p.role = 'kid'
  where (p_id is null or p.id = p_id)
    and (p_parent is null or p.parent_id = p_parent)
    and (p_role is null or p.role = p_role)
    and (
      v_search is null
      or strpos(lower(coalesce(p.display_name, '')), v_search) > 0
      or strpos(lower(coalesce(p.username, '')), v_search) > 0
      or (p.role <> 'kid' and strpos(lower(coalesce(u.email::text, '')), v_search) > 0)
    )
  order by lower(coalesce(p.display_name, p.username, '')), p.id
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke all on function public.admin_people(text, public.app_role, uuid, uuid, integer, integer) from public, anon;
grant execute on function public.admin_people(text, public.app_role, uuid, uuid, integer, integer) to authenticated, service_role;
