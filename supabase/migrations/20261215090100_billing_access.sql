-- W140 (docs/adr/0083): payments, the access rules. app_settings.free_period stays the master
-- switch: while it is true, content_open_for() is true for everyone and can_access_lesson() and
-- can_access_section() answer exactly as before. With it false:
--   a kid sees content while an entitlement is current (free week, Pro level, staff grant);
--   a parent while at least one of their kids does; a teacher always; editors and admins as today.
-- recompute_family_access() rebuilds a family's `pro` rows from its subscription and its kids in
-- order of profile creation. Service role only; nothing calls it yet.

create function public.kid_has_access(kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.entitlements e
    where e.user_id = kid_has_access.kid
      and e.subject_id is null
      and e.starts_at <= now()
      and (e.ends_at is null or e.ends_at > now())
  )
$$;
comment on function public.kid_has_access(uuid) is
  'True while the kid has a current entitlement (trial, pro or grant). Read only when free_period is false.';
revoke all on function public.kid_has_access(uuid) from public, anon, authenticated;
grant execute on function public.kid_has_access(uuid) to service_role;

create function public.content_open_for("user" uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role public.app_role;
begin
  if coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false) then
    return true;
  end if;
  select p.role into v_role from public.profiles p
  where p.id = content_open_for."user" and p.deactivated_at is null;
  return case v_role
    when 'editor' then true
    when 'admin' then true
    when 'teacher' then true
    when 'kid' then public.kid_has_access(content_open_for."user")
    when 'parent' then exists (
      select 1 from public.profiles k
      where k.parent_id = content_open_for."user" and k.role = 'kid' and k.deactivated_at is null
        and public.kid_has_access(k.id))
    else false
  end;
end;
$$;
comment on function public.content_open_for(uuid) is
  'The payment part of lesson and unit access (adr 0083): true for everyone while free_period is true.';
revoke all on function public.content_open_for(uuid) from public, anon, authenticated;
grant execute on function public.content_open_for(uuid) to service_role;

create or replace function public.can_access_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_lesson."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.lesson_is_live(can_access_lesson.lesson)
          and public.year_allows_lesson(can_access_lesson."user", can_access_lesson.lesson)
          and public.content_open_for(can_access_lesson."user")
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = can_access_lesson.lesson)
$$;

create or replace function public.can_access_section("user" uuid, section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_section."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.section_is_live(can_access_section.section)
          and public.year_allows_section(can_access_section."user", can_access_section.section)
          and public.content_open_for(can_access_section."user")
        )
      )
  )
  and exists (select 1 from public.sections s where s.id = can_access_section.section)
$$;

-- The family's best covering subscription gives level L and an end (period end, or grace end
-- when later). Its first L kids by profile creation get a `pro` row to that end; when a lower
-- level is pending, the kids above it end at the renewal (current_period_end). Returns the
-- number of kids covered.
create function public.recompute_family_access(parent uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_level integer := 0;
  v_pending integer;
  v_period_end timestamptz;
  v_end timestamptz;
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = recompute_family_access.parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;

  select pl.level, pp.level, s.current_period_end,
    case when s.status = 'cancelled' then s.current_period_end
      else greatest(s.current_period_end, s.grace_ends_at) end
  into v_level, v_pending, v_period_end, v_end
  from public.subscriptions s
  join public.plans pl on pl.id = s.plan_id
  left join public.plans pp on pp.id = s.pending_plan_id
  where s.parent_id = recompute_family_access.parent
    and s.status in ('active', 'in_grace', 'billing_retry', 'cancelled', 'duplicate')
    and pl.level is not null
    and s.current_period_end is not null
    and greatest(s.current_period_end, s.grace_ends_at) > now()
  order by pl.level desc, s.current_period_end desc
  limit 1;
  v_level := coalesce(v_level, 0);

  delete from public.entitlements e
  using public.profiles k
  where e.user_id = k.id and e.kind = 'pro' and k.parent_id = recompute_family_access.parent;

  if v_level = 0 then
    return 0;
  end if;

  insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
  select ranked.id, null, 'subscription', 'pro', now(),
    case when v_pending is not null and v_pending < v_level and ranked.n > v_pending
      then least(v_end, v_period_end) else v_end end
  from (
    select k.id, row_number() over (order by k.created_at, k.id) as n
    from public.profiles k
    where k.parent_id = recompute_family_access.parent and k.role = 'kid'
  ) ranked
  where ranked.n <= v_level;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
comment on function public.recompute_family_access(uuid) is
  'Rebuilds a family''s pro entitlements from its subscription and its kids in creation order (adr 0083). Service role only.';
revoke all on function public.recompute_family_access(uuid) from public, anon, authenticated;
grant execute on function public.recompute_family_access(uuid) to service_role;
