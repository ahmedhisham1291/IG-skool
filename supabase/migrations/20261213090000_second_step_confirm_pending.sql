-- W33 security review (F-17): confirming a second step moved whatever was pending at that moment,
-- not the number or secret whose code had just been checked. A `start` sent while the code was
-- being checked (a Twilio call takes long enough) replaced the pending number, and the new,
-- unproven number became the account's second step. The caller now names the pending value it
-- checked, and nothing else is confirmed.
drop function public.confirm_second_step(uuid, text, boolean, bigint);

-- Makes the pending number or secret the confirmed one, only when it is still p_pending (the
-- value whose code was checked). With p_first_only, only while the user has no confirmed method
-- at all. False when nothing matching is pending, it expired, or the rule refuses.
create function public.confirm_second_step(
  p_user uuid, p_method text, p_first_only boolean, p_last_step bigint, p_pending text
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  if p_pending is null then
    return false;
  end if;
  if p_first_only and (
    exists (select 1 from public.whatsapp_steps w where w.user_id = p_user and w.verified_at is not null)
    or exists (select 1 from public.totp_steps t where t.user_id = p_user and t.confirmed_at is not null)
  ) then
    return false;
  end if;
  if p_method = 'whatsapp' then
    update public.whatsapp_steps w
    set phone_e164 = w.pending_phone_e164, verified_at = now(),
        pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
    where w.user_id = p_user and w.pending_phone_e164 = p_pending and w.pending_expires_at > now();
  elsif p_method = 'totp' then
    update public.totp_steps t
    set secret_enc = t.pending_secret_enc, confirmed_at = now(), last_step = p_last_step,
        pending_secret_enc = null, pending_expires_at = null, updated_at = now()
    where t.user_id = p_user and t.pending_secret_enc = p_pending and t.pending_expires_at > now();
  else
    raise exception 'unknown method' using errcode = '22023';
  end if;
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

revoke all on function public.confirm_second_step(uuid, text, boolean, bigint, text)
  from public, anon, authenticated;
grant execute on function public.confirm_second_step(uuid, text, boolean, bigint, text) to service_role;
