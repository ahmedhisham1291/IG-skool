-- Review 20 Dec night, A-33 (adr 0085 addendum): a kid that create-kid undoes gives its free week
-- back. create-kid deletes the new kid when a step after its auth user fails. When
-- grant_free_week() committed and only its answer was lost (a timeout, a dropped connection),
-- the deletion took the kid's trial entitlement with it and left family_billing.trials_used one
-- higher: the family lost one of its three free weeks for life for a kid that was never made.
--
-- revoke_free_week() is called by create-kid before it deletes the kid. Under the same locks as
-- grant_free_week() (the parent's profiles row, then family_billing) it removes the kid's
-- free-week trial and only then lowers trials_used by one (never below 0). With no such row (the
-- grant never ran, found no week left, or this ran already) it changes nothing, so it is safe to
-- call on any failure and twice. True when a week was given back. Only a kid of this parent.
create function public.revoke_free_week(p_parent uuid, p_kid uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removed integer;
begin
  if not exists (
    select 1 from public.profiles k
    join public.profiles p on p.id = k.parent_id and p.role = 'parent'
    where k.id = p_kid and k.role = 'kid' and k.parent_id = p_parent
  ) then
    raise exception 'not a kid of this parent' using errcode = '22023';
  end if;
  perform 1 from public.profiles p where p.id = p_parent for update;
  perform 1 from public.family_billing f where f.parent_id = p_parent for update;
  delete from public.entitlements e
  where e.user_id = p_kid and e.kind = 'trial' and e.source = 'free_week';
  get diagnostics v_removed = row_count;
  if v_removed = 0 then
    return false;
  end if;
  update public.family_billing f set trials_used = greatest(f.trials_used - 1, 0)
  where f.parent_id = p_parent;
  return true;
end;
$$;
comment on function public.revoke_free_week(uuid, uuid) is
  'create-kid, before it deletes a kid it could not finish: gives the kid''s free week back to the family (adr 0085). Service role only.';
revoke all on function public.revoke_free_week(uuid, uuid) from public, anon, authenticated;
grant execute on function public.revoke_free_week(uuid, uuid) to service_role;
