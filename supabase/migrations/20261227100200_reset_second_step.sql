-- reset-two-step in one transaction (docs/adr/0026; review A-47). The function removed the methods,
-- ended the sessions and wrote the audit row in separate calls: when a later one failed, the
-- methods were gone, no row said so, and the admin's second try recorded that nothing was removed.
-- Now all of it happens or none. A repeat ends the sessions again and records an empty list.
--
-- The profile row is locked first, as confirm_second_step() does, so a method that is being
-- confirmed at the same moment is either removed or refused.
create function public.reset_second_step(p_user uuid, p_admin uuid)
returns text[]
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_removed text[];
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  select array_remove(array[
    case when exists (select 1 from public.whatsapp_steps w
      where w.user_id = p_user and w.verified_at is not null) then 'whatsapp' end,
    case when exists (select 1 from public.totp_steps t
      where t.user_id = p_user and t.confirmed_at is not null) then 'totp' end
  ], null) into v_removed;
  delete from public.whatsapp_steps w where w.user_id = p_user;
  delete from public.totp_steps t where t.user_id = p_user;
  -- Every session, with its row in verified_sessions.
  perform public.revoke_sessions(p_user, null);
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_admin, 'user.reset_two_step', 'profiles', p_user::text,
    jsonb_build_object('removed_methods', v_removed));
  return v_removed;
end;
$$;
revoke all on function public.reset_second_step(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reset_second_step(uuid, uuid) to service_role;
