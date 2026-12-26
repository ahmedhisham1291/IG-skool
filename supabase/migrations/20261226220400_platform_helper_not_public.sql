-- Review of 21 December, night: newer hosted projects carry a platform function
-- public.rls_auto_enable() (security definer, no arguments, run by the platform's event trigger
-- that enables row-level security on new tables) with the default EXECUTE grants, so the API
-- roles could call it. This repository's rule is that `anon` can call no function in `public`
-- (pgTAP 130_security_pass). An event trigger runs its function without an EXECUTE check, so the
-- trigger keeps working. The function is not part of this repository and is absent on the local
-- stack, where this does nothing.

do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
