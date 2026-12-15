-- Review 15 Dec night (adr 0085): a family's paid places follow its kids. recompute_family_access()
-- ran only on provider events, so once free_period is off a kid added to a paying family had only
-- its free week (or nothing) until the next renewal. grant_free_week(), which create-kid calls for
-- every new kid, now ends on every path by recomputing the family; delete-kid recomputes after the
-- kid is gone (supabase/functions/delete-kid). With no subscription the recompute deletes no row
-- and inserts none, so nothing changes while free_period is true.
--
-- Lock order, the same on every path: the parent's profiles row, then family_billing, then
-- subscriptions. grant_free_week() now takes the parent's row first (as the kid-limit trigger,
-- recompute_family_access(), web_billing_apply() and web_billing_schedule() do) before it locks
-- family_billing; the recompute at its end takes the parent's row again, already held.
--
-- recompute_family_access() also takes a key-share lock on the family's kid rows (by id) right
-- after the parent's row. A kid deletion (auth.users, then the kid's profiles row, then the
-- kid's own rows) never locks the parent, family_billing or subscriptions, so without it a
-- recompute that deleted the kid's pro row and then re-inserted one could deadlock with the
-- deletion, or fail its foreign-key check once the kid was gone. Full order: parent, then
-- family_billing, then subscriptions, then the kid rows, then entitlements.

create or replace function public.grant_free_week(p_parent uuid, p_kid uuid, p_memory text[] default '{}')
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_used smallint;
  v_until timestamptz := now() + interval '7 days';
begin
  if not exists (
    select 1 from public.profiles k
    join public.profiles p on p.id = k.parent_id and p.role = 'parent'
    where k.id = p_kid and k.role = 'kid' and k.parent_id = p_parent
  ) then
    raise exception 'not a kid of this parent' using errcode = '22023';
  end if;
  perform 1 from public.profiles p where p.id = p_parent for update;
  insert into public.family_billing (parent_id, trials_used)
  values (p_parent, coalesce((
    select max(m.used) from public.trial_memory m
    where m.hash = any(coalesce(p_memory, '{}')) and m.expires_at > now()), 0))
  on conflict (parent_id) do nothing;
  select f.trials_used into v_used from public.family_billing f where f.parent_id = p_parent for update;
  if v_used >= 3 or exists (select 1 from public.entitlements e where e.user_id = p_kid and e.kind = 'trial') then
    v_until := null;
  else
    update public.family_billing set trials_used = v_used + 1 where parent_id = p_parent;
    insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
    values (p_kid, null, 'free_week', 'trial', now(), v_until);
  end if;
  perform public.recompute_family_access(p_parent);
  return v_until;
end;
$$;
comment on function public.grant_free_week(uuid, uuid, text[]) is
  'create-kid: the kid''s free week while the family has used fewer than 3, then the family''s paid places (adr 0085). Service role only.';
revoke all on function public.grant_free_week(uuid, uuid, text[]) from public, anon, authenticated;
grant execute on function public.grant_free_week(uuid, uuid, text[]) to service_role;

-- The family's best covering subscription gives level L and an end (period end, or grace end
-- when later). Its first L kids by profile creation get a `pro` row to that end; when a lower
-- level is pending, the kids above it end at the renewal (current_period_end). Returns the
-- number of kids covered.
create or replace function public.recompute_family_access(parent uuid)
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
  -- The family's kids in a fixed order, after the parent: a kid deletion under way finishes
  -- first (and the kid is then gone), or waits until this recompute has committed.
  perform 1 from public.profiles k
  where k.parent_id = recompute_family_access.parent and k.role = 'kid'
  order by k.id
  for key share;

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
  'Rebuilds a family''s pro entitlements from its subscription and its kids in creation order (adr 0085). Service role only.';
revoke all on function public.recompute_family_access(uuid) from public, anon, authenticated;
grant execute on function public.recompute_family_access(uuid) to service_role;
