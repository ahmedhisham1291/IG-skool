-- W29: a kid's internal Auth address is random, no longer `<username>@kids.igskool.invalid`
-- (docs/SECURITY_REVIEW.md, F-14).
--
-- Usernames are not secret (classmates know them), so anyone could aim Auth's public endpoints
-- at a kid's account: `/otp` and `/recover` store a 6-digit email code for the address (Auth
-- keeps the code once its mailer accepts the message, even for a `.invalid` domain), and
-- `/verify` with a guessed code gave a session for the kid. `/otp` also told which usernames
-- exist. Now create-kid gives each kid `kid-<32 random hex>@kids.igskool.invalid`, which only
-- the functions read, so none of those endpoints can name a kid.
--
-- guard_kid_auth_user() also keeps the domain to such addresses: a self sign-up cannot take a
-- kid's old-style address, and no address moves into or out of the domain. The one exception
-- is the rewrite below, from an old-style address to a random one.

create or replace function public.guard_kid_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_random constant text := '^kid-[0-9a-f]{32}@kids\.igskool\.invalid$';
  v_domain constant text := '@kids\.igskool\.invalid$';
  v_new_in boolean := coalesce(new.email, '') ~* v_domain;
begin
  if v_new_in and new.email !~ v_random then
    raise exception 'an internal kid address is random' using errcode = '42501';
  end if;
  if coalesce(new.email_change, '') ~* v_domain then
    raise exception 'no address moves into the kid domain' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.email is distinct from old.email
     and (v_new_in or coalesce(old.email, '') ~* v_domain)
     and not (coalesce(old.email, '') ~* v_domain and old.email !~ v_random and v_new_in) then
    raise exception 'no address moves into or out of the kid domain' using errcode = '42501';
  end if;

  if coalesce(new.raw_app_meta_data ->> 'role', '') <> 'kid'
     and not exists (select 1 from public.profiles p where p.id = new.id and p.role = 'kid') then
    return new;
  end if;
  new.encrypted_password := '';
  if tg_op = 'UPDATE' and (
    (new.email is distinct from old.email and not (old.email !~ v_random and new.email ~ v_random))
    or coalesce(new.email_change, '') <> ''
    or new.phone is distinct from old.phone
    or coalesce(new.phone_change, '') <> ''
  ) then
    raise exception 'a kid account keeps its internal address' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- Existing kids get a random address; their Auth email identity follows.
with moved as (
  update auth.users u
  set email = 'kid-' || replace(gen_random_uuid()::text, '-', '') || '@kids.igskool.invalid'
  where u.email ~* '@kids\.igskool\.invalid$' and u.email !~ '^kid-[0-9a-f]{32}@kids\.igskool\.invalid$'
  returning u.id, u.email
)
update auth.identities i
set identity_data = i.identity_data || jsonb_build_object('email', moved.email)
from moved
where i.user_id = moved.id and i.provider = 'email';
