-- W244 (docs/adr/0127, "An admin's grant"): an admin makes one kid Pro, with an optional end, or
-- takes it back. A grant is an entitlement row of its own (kind 'grant'), so neither touches a
-- paid subscription, its 'pro' rows or an old free week. Nothing changes for anyone while
-- free_period is true.

create function public.set_kid_grant(
  p_admin uuid, p_kid uuid, p_on boolean, p_ends_at timestamptz, p_reason text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_had integer;
begin
  if char_length(btrim(coalesce(p_reason, ''))) not between 3 and 300 then
    raise exception 'a reason of 3 to 300 characters is required' using errcode = '22023';
  end if;
  if p_on and p_ends_at is not null and p_ends_at <= now() then
    raise exception 'the end must be in the future' using errcode = '22023';
  end if;
  -- One change of a kid's grant at a time, so there is never more than one row.
  perform 1 from public.profiles k where k.id = p_kid and k.role = 'kid' for no key update;
  if not found then
    raise exception 'no such kid' using errcode = 'P0002';
  end if;
  delete from public.entitlements e where e.user_id = p_kid and e.kind = 'grant' and e.subject_id is null;
  get diagnostics v_had = row_count;
  if not p_on and v_had = 0 then
    return false;
  end if;
  if p_on then
    insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
    values (p_kid, null, 'admin', 'grant', now(), p_ends_at);
  end if;
  -- The reason stays here: a parent and a kid read their entitlement rows, never the audit log.
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_admin, case when p_on then 'kid.grant_pro' else 'kid.remove_pro' end, 'profiles', p_kid::text,
    jsonb_strip_nulls(jsonb_build_object('reason', btrim(p_reason),
      'ends_at', case when p_on then p_ends_at end, 'replaced', case when p_on then v_had > 0 end)));
  return true;
end;
$$;
revoke all on function public.set_kid_grant(uuid, uuid, boolean, timestamptz, text) from public, anon, authenticated;
grant execute on function public.set_kid_grant(uuid, uuid, boolean, timestamptz, text) to service_role;
comment on function public.set_kid_grant(uuid, uuid, boolean, timestamptz, text) is
  'billing-grant: gives a kid Pro by an admin, or takes that grant back; never a paid place (adr 0127). Service role only.';

-- The people pages show each kid's access: the grant first, then a paid place, then an old free week.
drop function public.admin_people(text, public.app_role, uuid, uuid, integer, integer);
create function public.admin_people(p_search text default null, p_role public.app_role default null, p_id uuid default null, p_parent uuid default null, p_limit integer default 25, p_offset integer default 0) returns table(id uuid, role public.app_role, display_name text, username text, parent_id uuid, parent_name text, deactivated_at timestamp with time zone, created_at timestamp with time zone, email text, last_sign_in_at timestamp with time zone, invite_pending boolean, second_steps text[], kid_count integer, access text, access_ends_at timestamp with time zone, paid boolean, total_count bigint)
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
