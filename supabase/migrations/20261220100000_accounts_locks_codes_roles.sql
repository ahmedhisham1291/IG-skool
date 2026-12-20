-- Review 20 Dec morning, accounts (docs/adr/0021, 0025, 0057 and 0059 addenda): four small fixes.

-- 1. The lock on wrong passwords and wrong second-step codes counts the failures of the last
-- p_lock_s seconds, so p_max failures inside ANY p_lock_s seconds lock (10 in 15 minutes for a
-- password, 5 in 10 minutes for a code). It counted in fixed windows and dropped the earlier
-- window's count, so 9 + 9 wrong passwords around a quarter hour never locked. A failure row's
-- window_start is now the moment of the failure (tries in one transaction share it and add to its
-- count); rows older than p_lock_s seconds are dropped, so a subject holds fewer than p_max rows.
-- The subject's tries wait for each other, so that two wrong tries at once both count. Keys, the
-- lock row, the reset on a right try and the callers are unchanged.
create or replace function public.auth_lock_check(
  p_kind text, p_subject uuid, p_valid boolean, p_max integer, p_lock_s integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fail_key text := 'auth-fail:' || p_kind || ':' || p_subject::text;
  v_lock_key text := 'auth-lock:' || p_kind || ':' || p_subject::text;
  v_failures integer;
begin
  perform pg_advisory_xact_lock(hashtext(v_fail_key));
  -- A lock row's window_start is the moment the lock began.
  delete from public.rate_limits r
  where r.key = v_lock_key and r.window_start <= now() - make_interval(secs => p_lock_s);
  if exists (select 1 from public.rate_limits r where r.key = v_lock_key) then
    return false;
  end if;

  -- A failure row's window_start is the moment of the failure.
  delete from public.rate_limits r
  where r.key = v_fail_key and r.window_start <= now() - make_interval(secs => p_lock_s);
  if p_valid then
    delete from public.rate_limits r where r.key = v_fail_key;
    return true;
  end if;

  insert into public.rate_limits as r (key, window_start, count)
  values (v_fail_key, now(), 1)
  on conflict (key, window_start) do update set count = r.count + 1;
  select coalesce(sum(r.count), 0) into v_failures from public.rate_limits r where r.key = v_fail_key;

  if v_failures >= p_max then
    delete from public.rate_limits r where r.key = v_fail_key;
    insert into public.rate_limits (key, window_start, count) values (v_lock_key, now(), 1)
    on conflict (key, window_start) do nothing;
  end if;
  -- This try was wrong: Auth answers as for any wrong password or code.
  return true;
end;
$$;

comment on function public.auth_lock_check(text, uuid, boolean, integer, integer) is
  'Counts a failed sign-in step and locks for p_lock_s seconds once p_max failures fall inside any p_lock_s seconds. False while locked.';

-- 2. A child has at most one unused sign-in code. Calls for one child wait for each other on the
-- child's profile row, and the table holds the rule. A database where two calls already raced
-- keeps each child's newest unused code.
delete from public.device_codes d
where d.used_at is null
  and exists (
    select 1 from public.device_codes n
    where n.kid_id = d.kid_id and n.used_at is null
      and (n.created_at, n.id) > (d.created_at, d.id)
  );

create unique index device_codes_one_unused_per_kid on public.device_codes (kid_id) where used_at is null;

create or replace function public.issue_device_code(p_kid uuid, p_parent uuid, p_hash text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expires timestamptz := now() + interval '10 minutes';
begin
  perform 1 from public.profiles p where p.id = p_kid for no key update;
  delete from public.device_codes d where d.kid_id = p_kid and d.used_at is null;
  delete from public.device_codes d where d.expires_at < now() - interval '1 day';
  begin
    insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
    values (p_kid, p_parent, p_hash, v_expires);
  exception when unique_violation then
    return null;
  end;
  return v_expires;
end;
$$;

-- Gives a used code back when Auth could not make the session, unless the code made a session or
-- the parent made a newer code meanwhile (that one replaced it). Waits on the child's row as
-- issue_device_code() does, so the newer code is seen and the unique index is never hit.
create or replace function public.restore_kid_code(p_code uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.profiles p
  where p.id = (select d.kid_id from public.device_codes d where d.id = p_code)
  for no key update;
  update public.device_codes d set used_at = null
  where d.id = p_code and d.used_at is not null
    and not exists (
      select 1 from public.notification_events e where e.kind = 'kid_signed_in' and e.entity_id = p_code
    )
    and not exists (
      select 1 from public.device_codes n where n.kid_id = d.kid_id and n.used_at is null
    );
end;
$$;

-- 3. A kid's parent is a parent, whichever of an admin's role change and a parent's new kid comes
-- first. The kid's insert locks the parent row and now refuses a parent row that is not a parent;
-- a parent row with kids keeps its role (set-role answers that as its conflict).
create or replace function public.check_family_kid_limit()
returns trigger
language plpgsql
security definer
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
  if v_parent_role <> 'parent' then
    raise exception 'a kid''s parent must be a parent' using errcode = '23514';
  end if;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;

create function public.parent_keeps_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles k where k.parent_id = old.id and k.role = 'kid') then
    raise exception 'a parent with kids stays a parent' using errcode = 'IG003';
  end if;
  return new;
end;
$$;

revoke all on function public.parent_keeps_role() from public, anon, authenticated;

create trigger profiles_parent_keeps_role before update of role on public.profiles
for each row when (old.role = 'parent' and new.role <> 'parent')
execute function public.parent_keeps_role();

-- 5. The one-time backfill of 20261214150000 has no caller.
drop function public.record_published_content_sources();
