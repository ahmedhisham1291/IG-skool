-- No password typed at sign-up survives the confirmation of the address (docs/adr/0132). Anybody can
-- sign up with somebody else's address, and Auth keeps the first password through every later
-- sign-up; whoever then confirms the address would open an account whose password a stranger knows.
-- The person who has the code sets the password right after it (both apps do), and until then the
-- account has none: '' is what Auth reads as "no password", as for the kids (on_auth_user_kid_guard).
--
-- Only for an address Auth has sent a code or a link to (confirmation_sent_at). An account that an
-- administrator makes already confirmed was sent none and keeps its password: Auth inserts such a
-- user first and confirms it in a second statement, so "inserts are safe" would not hold.
create function public.end_sign_up_password()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.encrypted_password := '';
  return new;
end;
$$;
comment on function public.end_sign_up_password() is
  'A password set before the address was confirmed is nobody''s: it ends with the confirmation (docs/adr/0132).';
revoke all on function public.end_sign_up_password() from public, anon, authenticated;

create trigger on_auth_user_confirmed before update on auth.users
  for each row when (
    old.email_confirmed_at is null and new.email_confirmed_at is not null
    and old.confirmation_sent_at is not null
    and coalesce(old.encrypted_password, '') <> ''
    and new.encrypted_password is not distinct from old.encrypted_password
  )
  execute function public.end_sign_up_password();

-- What is told to the owner, as before with two corrections: a password that ends is no new
-- password, and an account in use is also one with a parent's session (an Apple or Google account
-- that gets its first password by a reset, while parents have no second step). The password a new
-- parent sets right after the code comes before the first session, so it is no news.
create or replace function public.clear_password_lock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r
  where r.key in ('auth-lock:password:' || new.id::text, 'auth-fail:password:' || new.id::text);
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
