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
