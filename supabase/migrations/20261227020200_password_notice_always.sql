-- A changed password is told to its owner whatever the WhatsApp switch says: at launch the password
-- is a parent's only key (docs/adr/0132). A new number or email can be changed only while WhatsApp
-- is on, so their notices keep that condition.
create or replace function public.note_account_change(p_user uuid, p_kind text, p_data jsonb default '{}')
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_audit uuid;
begin
  if p_kind not in ('password_changed', 'number_changed', 'email_changed') then
    raise exception 'unknown change' using errcode = '22023';
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_user, 'account.' || p_kind, 'profiles', p_user::text, p_data)
  returning id into v_audit;
  if p_kind = 'password_changed' or exists (
    select 1 from public.app_settings s
    where s.key = 'feature.whatsapp_codes' and s.value = 'true'::jsonb
  ) then
    perform public.raise_notification_event(p_kind, v_audit);
  end if;
end;
$$;
