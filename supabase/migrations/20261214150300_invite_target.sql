-- Review 14 Dec (E-5 follow-up): invite-teacher must never change the role of an account that
-- already exists. Auth's invite refuses only a confirmed address: an unconfirmed one (a parent who
-- has not typed the email code, an editor made in the dashboard) is invited again and the
-- function then made it a teacher. The function now looks the address up first, so nothing is
-- sent or changed for an account that is not a pending teacher. Service role only: the answer
-- says whether an address has an account.

create function public.invite_target(p_email text)
returns table (user_id uuid, role text, confirmed boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, p.role::text, u.email_confirmed_at is not null
  from auth.users u
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(p_email)) and btrim(p_email) <> ''
  limit 1;
$$;

revoke execute on function public.invite_target(text) from public, anon, authenticated;
grant execute on function public.invite_target(text) to service_role;
