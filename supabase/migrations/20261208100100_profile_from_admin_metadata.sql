-- W24 fix, found by the end-to-end tests: Supabase Auth's admin API inserts a user first and
-- writes its app_metadata in a second statement, so handle_new_user() (on insert) never saw the
-- role, username and parent of a kid made by create-kid: the profile became a parent's.
-- This trigger applies the app_metadata the first time a role appears in it. Only the service
-- role can write app_metadata, so it is trusted as the insert trigger trusts it. Later role
-- changes (set-role) update the profile themselves and are not touched here.

create function public.handle_user_app_metadata()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
begin
  if (meta ->> 'role') is null or (coalesce(old.raw_app_meta_data, '{}'::jsonb) ->> 'role') is not null then
    return new;
  end if;
  update public.profiles p
  set role = (meta ->> 'role')::public.app_role,
      username = coalesce(meta ->> 'username', p.username),
      parent_id = coalesce((meta ->> 'parent_id')::uuid, p.parent_id),
      display_name = coalesce(left(meta ->> 'display_name', 80), p.display_name)
  where p.id = new.id;
  return new;
end;
$$;

revoke all on function public.handle_user_app_metadata() from public, anon, authenticated;

create trigger on_auth_user_app_metadata after update of raw_app_meta_data on auth.users
  for each row execute function public.handle_user_app_metadata();
