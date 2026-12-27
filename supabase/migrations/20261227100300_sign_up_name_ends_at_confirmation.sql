-- No name given at sign-up survives the confirmation of the address (docs/adr/0132; review B-30).
-- Anybody can sign up at Auth with somebody else's address and up to 80 characters of display_name,
-- which handle_new_user() copies into the profile. The password of such a sign-up already ends
-- with the confirmation (end_sign_up_password()); the name stayed, on the admin's People page and
-- in the password check. Neither app asks a parent for a name, so nothing of the parent's is lost.
--
-- Not touched: an invited account (the admin gave the name), a name in app_metadata (only the
-- service role writes it), and an account an administrator made confirmed, which was sent nothing.
--
-- Deferred to the end of the transaction, because Auth writes the user_metadata it had read before
-- once more after the statement that confirms the address.
create function public.end_sign_up_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles p
    set display_name = left(new.raw_app_meta_data ->> 'display_name', 80)
    where p.id = new.id and p.role <> 'kid';
  update auth.users u
    set raw_user_meta_data = u.raw_user_meta_data - array['display_name', 'full_name', 'name']
    where u.id = new.id and u.raw_user_meta_data ?| array['display_name', 'full_name', 'name'];
  return null;
end;
$$;
comment on function public.end_sign_up_name() is
  'A name given before the address was confirmed is nobody''s: it ends with the confirmation (docs/adr/0132).';
revoke all on function public.end_sign_up_name() from public, anon, authenticated;

create constraint trigger on_auth_user_confirmed_name after update on auth.users
  deferrable initially deferred
  for each row when (
    old.email_confirmed_at is null and new.email_confirmed_at is not null
    and old.confirmation_sent_at is not null
    and new.invited_at is null
  )
  execute function public.end_sign_up_name();
