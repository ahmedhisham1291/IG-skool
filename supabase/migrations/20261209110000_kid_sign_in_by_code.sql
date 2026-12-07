-- W27 kid sign-in by code (docs/adr/0024-kid-sign-in-by-code.md).
--
-- A kid has no password. A parent makes a one-time code of 8 random digits for one child
-- (device-code); the kid types only that code (kid-sign-in). The code is the only key, so the
-- functions store a keyed hash that can be looked up by the code alone, unique among unused
-- codes. kid-sign-in uses the code (use_kid_code(), one caller wins), creates the session in
-- Auth, then complete_kid_sign_in() registers it in kid_sessions and raises the parent's
-- "signed in on a new device" notification. Every function here is for the service role only.

-- Device codes: 8 digits, one keyed hash, no channel and no per-code tries. ----------------------
-- Live codes of the old design (6 digits, hash bound to the kid, WhatsApp channel) cannot be
-- found by the new lookup: they are removed. They lasted 10 minutes at most.
delete from public.device_codes;
-- W20's per-code try counter goes with the column: kid-sign-in claims its tries from the
-- per-device and per-address limits before the lookup instead (check_rate_limit()).
drop function public.claim_device_code_try(uuid, integer);
alter table public.device_codes
  drop constraint device_codes_hash_by_channel,
  drop column channel,
  drop column attempts,
  alter column code_hash set not null,
  add constraint device_codes_code_hash_hex check (code_hash ~ '^[0-9a-f]{64}$');
create unique index device_codes_unused_hash on public.device_codes (code_hash) where used_at is null;
create index device_codes_expires_at_idx on public.device_codes (expires_at);
comment on table public.device_codes is
  'One-time kid sign-in codes made by device-code. Keyed hash only, unique among unused codes. Service role only.';
comment on table public.kid_sessions is
  'The one registered device and auth session of each kid. Written by kid-sign-in, removed by kid-sign-out.';

-- A new code for a kid: replaces the kid's unused codes, clears rows older than a day, and
-- inserts. Returns the expiry, or null when the hash is taken by another unused code (the
-- caller then makes a new code).
create function public.issue_device_code(p_kid uuid, p_parent uuid, p_hash text)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_expires timestamptz := now() + interval '10 minutes';
begin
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

-- The unused, unexpired code with this hash, when its kid and the kid's parent are active.
create function public.find_kid_code(p_hash text)
returns table (code_id uuid, kid_id uuid, kid_first_name text, parent_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select d.id, k.id, k.display_name, p.id
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and p.id = d.created_by
    and p.role = 'parent' and p.deactivated_at is null
  where d.code_hash = p_hash and d.used_at is null and d.expires_at > now()
  limit 1;
$$;

-- Uses the code before a session is made, so of two calls with one code only one goes on to
-- Auth (two parallel magic-link tokens for one user would replace each other). False when the
-- code is no longer unused, unexpired and that kid's, or the kid or the parent is not active.
create function public.use_kid_code(p_code uuid, p_kid uuid)
returns boolean
language sql
volatile
security definer
set search_path = ''
as $$
  with used as (
    update public.device_codes d
    set used_at = now()
    where d.id = p_code and d.kid_id = p_kid and d.used_at is null and d.expires_at > now()
      and exists (
        select 1
        from public.profiles k
        join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
        where k.id = p_kid and k.role = 'kid' and k.deactivated_at is null
      )
    returning d.id
  )
  select exists (select 1 from used);
$$;

-- Gives a used code back when Auth could not make the session, so the kid can try again with it
-- while it lasts. Only a code no session was registered with.
create function public.restore_kid_code(p_code uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.device_codes d set used_at = null
  where d.id = p_code and d.used_at is not null
    and not exists (
      select 1 from public.notification_events e where e.kind = 'kid_signed_in' and e.entity_id = p_code
    );
$$;

-- Registers the session made with a used code, in one transaction: kid_sessions and the parent's
-- notification. False when the code was not used for this kid, or the kid or the parent is no
-- longer active (the caller then signs the new session out).
create function public.complete_kid_sign_in(
  p_code uuid,
  p_kid uuid,
  p_device text,
  p_session uuid
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.device_codes d
    join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
    join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
    where d.id = p_code and d.kid_id = p_kid and d.used_at is not null
  ) then
    return false;
  end if;
  insert into public.kid_sessions as s (kid_id, device_id, session_id, started_at)
  values (p_kid, p_device, p_session, now())
  on conflict (kid_id) do update
    set device_id = excluded.device_id, session_id = excluded.session_id, started_at = excluded.started_at;
  perform public.raise_notification_event('kid_signed_in', p_code);
  return true;
end;
$$;

-- The count of a check_rate_limit() key in its current window, without counting a call (the
-- global warning of kid-sign-in logs once, at the first count above its line).
create function public.rate_limit_count(p_key text, p_window_s integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select r.count from public.rate_limits r
    where r.key = p_key
      and r.window_start = to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s)
  ), 0);
$$;

-- Gives back one call of a check_rate_limit() key in its current window. kid-sign-in claims a
-- wrong-code slot before it looks a code up, so parallel guesses cannot pass the limit, and gives
-- the slot back when the code worked.
create function public.release_rate_limit(p_key text, p_window_s integer)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.rate_limits r
  set count = greatest(r.count - 1, 0)
  where r.key = p_key
    and r.window_start = to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s);
$$;

-- A kid never has a password, an email they chose, or a phone. -----------------------------------
-- Auth writes a user row on every change; this keeps a kid's password empty, so password
-- sign-in can never work for a kid, and refuses a change of a kid's internal address or phone,
-- so no email or SMS code can reach the kid's account.
create function public.guard_kid_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'role', '') <> 'kid'
     and not exists (select 1 from public.profiles p where p.id = new.id and p.role = 'kid') then
    return new;
  end if;
  new.encrypted_password := '';
  if tg_op = 'UPDATE' and (
    new.email is distinct from old.email
    or coalesce(new.email_change, '') <> ''
    or new.phone is distinct from old.phone
    or coalesce(new.phone_change, '') <> ''
  ) then
    raise exception 'a kid account keeps its internal address' using errcode = '42501';
  end if;
  return new;
end;
$$;

update auth.users u set encrypted_password = ''
where exists (select 1 from public.profiles p where p.id = u.id and p.role = 'kid');

create trigger on_auth_user_kid_guard before insert or update on auth.users
  for each row execute function public.guard_kid_auth_user();

-- The parent's notification after a kid sign-in. -------------------------------------------------
alter table public.notification_events drop constraint notification_events_kind_check;
alter table public.notification_events add constraint notification_events_kind_check
  check (kind in ('lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in'));

-- As before, plus kid_signed_in (entity: the used device code): the kid's active parent only.
create or replace function public.notification_audience(p_kind text, p_entity uuid)
returns table (user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  with kids as (
    select k.id, k.display_name, k.parent_id, false as with_parent
    from public.profiles k
    where p_kind = 'lesson_published'
      and k.role = 'kid' and k.deactivated_at is null
      and public.can_access_lesson(k.id, p_entity)
    union all
    select k.id, k.display_name, k.parent_id, a.kid_id is not null
    from public.attachments a
    join public.profiles k on k.role = 'kid' and k.deactivated_at is null
    where p_kind = 'attachment_added' and a.id = p_entity
      and public.can_access_lesson(k.id, a.lesson_id)
      and (
        (a.kid_id is not null and k.id = a.kid_id)
        or (a.kid_id is null and a.class_id is not null and exists (
          select 1 from public.class_members m where m.class_id = a.class_id and m.kid_id = k.id))
        or (a.kid_id is null and a.class_id is null)
      )
    union all
    select k.id, k.display_name, k.parent_id, true
    from public.attempts t
    join public.assessments s on s.id = t.assessment_id and s.kind = 'exam'
    join public.profiles k on k.id = t.kid_id and k.role = 'kid' and k.deactivated_at is null
    where p_kind = 'exam_result' and t.id = p_entity and t.status = 'submitted'
  )
  select kids.id, 'kid', kids.id, kids.display_name from kids
  union all
  select p.id, 'parent', kids.id, kids.display_name
  from kids
  join public.profiles p on p.id = kids.parent_id and p.role = 'parent' and p.deactivated_at is null
  where kids.with_parent
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null;
$$;

-- Permissions: service role only. ------------------------------------------------------------
revoke all on function
  public.issue_device_code(uuid, uuid, text),
  public.find_kid_code(text),
  public.use_kid_code(uuid, uuid),
  public.restore_kid_code(uuid),
  public.complete_kid_sign_in(uuid, uuid, text, uuid),
  public.rate_limit_count(text, integer),
  public.release_rate_limit(text, integer),
  public.guard_kid_auth_user()
from public, anon, authenticated;

grant execute on function
  public.issue_device_code(uuid, uuid, text),
  public.find_kid_code(text),
  public.use_kid_code(uuid, uuid),
  public.restore_kid_code(uuid),
  public.complete_kid_sign_in(uuid, uuid, text, uuid),
  public.rate_limit_count(text, integer),
  public.release_rate_limit(text, integer)
to service_role;
