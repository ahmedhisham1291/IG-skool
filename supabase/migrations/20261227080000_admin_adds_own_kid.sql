-- W416: an admin could not add a kid to their own account. Supabase Auth inserts the user first and
-- writes its app_metadata in a second statement, so the profile starts as a parent's and becomes
-- the kid's by an update; check_family_kid_limit() (20261227010000) refused every update that puts
-- a kid under an admin. It now refuses only what it was meant to: a profile that is a kid's already
-- (a kid always has a parent, profiles_kid_has_parent). Only the service role and the triggers on
-- auth.users can write role and parent_id.
create or replace function public.check_family_kid_limit() returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_max integer := public.family_max_kids();
  v_parent_role public.app_role;
begin
  if new.role <> 'kid' or new.parent_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.parent_id is not distinct from old.parent_id
     and new.role = old.role then
    return new;
  end if;
  select p.role into v_parent_role from public.profiles p where p.id = new.parent_id for update;
  if not coalesce(public.may_have_kids(v_parent_role), false) then
    raise exception 'a kid''s parent must be a parent or an admin' using errcode = '23514';
  end if;
  if v_parent_role = 'admin' then
    -- Auth makes a kid in two statements, so a new kid arrives here as an update of a profile that
    -- is not a kid's yet. One that is a kid's already belongs to somebody and is never moved here.
    if tg_op = 'UPDATE' and old.role = 'kid' then
      raise exception 'a kid is not moved under an admin' using errcode = '23514';
    end if;
    return new;
  end if;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;
