-- The ticket of a WhatsApp reset ends with the number it was sent to and with the password it was
-- meant to replace (docs/adr/0131; review B-31). Until now it lived its 10 minutes: whoever held a
-- stolen number and had already typed the code could still set the password after the parent had
-- moved to a new number, or chosen a new password.

-- Every way a number ends: another one is confirmed, it is removed, an admin resets the second step.
create function public.end_reset_ticket()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or new.phone_e164 is distinct from old.phone_e164 then
    delete from public.password_resets r where r.user_id = old.user_id;
  end if;
  return null;
end;
$$;
comment on function public.end_reset_ticket() is
  'A verified number that ends takes the reset ticket sent to it along (docs/adr/0131).';
revoke all on function public.end_reset_ticket() from public, anon, authenticated;

create trigger whatsapp_steps_end_reset_ticket after update of phone_e164 or delete on public.whatsapp_steps
  for each row execute function public.end_reset_ticket();

-- As before (20261227020300), with the ticket: a password that changed ends it, whoever changed it.
create or replace function public.clear_password_lock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r
  where r.key in ('auth-lock:password:' || new.id::text, 'auth-fail:password:' || new.id::text);
  delete from public.password_resets r where r.user_id = new.id;
  if coalesce(new.encrypted_password, '') <> '' and (
    coalesce(old.encrypted_password, '') <> ''
    or exists (
      select 1 from public.whatsapp_steps w where w.user_id = new.id and w.verified_at is not null
    )
    or exists (
      select 1 from public.totp_steps t where t.user_id = new.id and t.confirmed_at is not null
    )
    or exists (select 1 from public.parent_sessions ps where ps.parent_id = new.id)
  ) then
    begin
      perform public.note_account_change(new.id, 'password_changed');
    exception when others then
      raise warning 'note_account_change failed: %', sqlstate;
    end;
  end if;
  return null;
end;
$$;
