-- Advisor tidy (W45): handle_new_user() is only the trigger on auth.users that makes a profile.
-- Triggers run whatever the caller's EXECUTE rights, so nobody needs to call it directly; as with
-- handle_user_app_metadata(), only the service role keeps EXECUTE.

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to service_role;
