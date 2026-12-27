-- Review 27 December, security pass (B-??): the Supabase linter (0029) flags every public
-- SECURITY DEFINER function that `authenticated` may call through /rest/v1/rpc. Most are the RLS
-- helpers the policies, the views and the apps need, and `anon` can already call none of them
-- (130_security_pass). Two, though, are pure internal guards: `assert_strong_user()` and
-- `require_admin()` are called only from inside other SECURITY DEFINER functions, never in a
-- policy, a view or by a client. An internal call runs with the owner's rights, so the client
-- grant does nothing but widen the hand-callable surface. Taking it away changes nothing a caller
-- could do and removes two entries from the linter. The allow-list in 130_security_pass is updated
-- in the same change.
revoke execute on function public.assert_strong_user() from public, anon, authenticated;
revoke execute on function public.require_admin() from public, anon, authenticated;
-- The owner and the service role keep execute (the functions run as their definer regardless).
grant execute on function public.assert_strong_user(), public.require_admin() to service_role;
