-- W243 (docs/adr/0130): an admin adds families. Kids an admin adds to their own account belong to
-- the admin; kids added under a parent are active at once, with a consent row that says an admin
-- recorded it for the parent; an admin may make a sign-in code for any kid, and the parent is told.
-- Forward only: no existing row changes its meaning.

-- Who may be a kid's parent: a parent, or an admin for the kids of their own account.
create function public.may_have_kids(p_role public.app_role)
returns boolean
language sql
immutable
set search_path = ''
as $$ select p_role in ('parent', 'admin') $$;
revoke all on function public.may_have_kids(public.app_role) from public, anon, authenticated;
grant execute on function public.may_have_kids(public.app_role) to service_role;

-- Consents: how the acceptance was given ----------------------------------------------------------
alter table public.consents
  add column method text not null default 'parent',
  add column recorded_by uuid references public.profiles (id) on delete set null,
  add constraint consents_method_check check (method in ('parent', 'admin')),
  add constraint consents_recorded_by_admin check (method = 'admin' or recorded_by is null);
create index consents_recorded_by_idx on public.consents (recorded_by) where recorded_by is not null;
comment on column public.consents.method is
  'parent: accepted by the parent in their own account. admin: recorded by an administrator who confirmed that the parent agreed (adr 0130).';

-- What a parent agreed to for one kid, in the words of that version.
create function public.kid_consent(p_kid uuid)
returns table (version text, words text, accepted_at timestamptz, recorded_by_admin boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (public.strong_session() and (public.is_parent_of(p_kid) or public.is_admin())) then
    raise exception 'not your child' using errcode = '42501';
  end if;
  return query
  select c.text_version, t.text, c.accepted_at, c.method = 'admin'
  from public.consents c
  join public.consent_texts t on t.version = c.text_version
  where c.kid_id = p_kid
  order by c.accepted_at desc, c.id
  limit 1;
end;
$$;
revoke all on function public.kid_consent(uuid) from public, anon;
grant execute on function public.kid_consent(uuid) to authenticated, service_role;

-- The family limit is a parent's; an admin's own kids are outside it -------------------------------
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
  -- An admin's own kids are made there; a parent's kid is never moved under an admin.
  if not coalesce(public.may_have_kids(v_parent_role), false)
     or (v_parent_role = 'admin' and tg_op = 'UPDATE') then
    raise exception 'a kid''s parent must be a parent or an admin' using errcode = '23514';
  end if;
  if v_parent_role = 'admin' then
    return new;
  end if;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;

-- An admin with kids stays an admin, as a parent with kids stays a parent.
drop trigger profiles_parent_keeps_role on public.profiles;
create trigger profiles_parent_keeps_role before update of role on public.profiles
  for each row when (old.role in ('parent', 'admin') and new.role is distinct from old.role)
  execute function public.parent_keeps_role();

-- Kid codes: the kid's parent may be an admin, and any admin may have made the code ----------------
create or replace function public.find_kid_code(p_hash text) returns table(code_id uuid, kid_id uuid, kid_first_name text, parent_id uuid)
language sql stable security definer
set search_path = ''
as $$
  select d.id, k.id, k.display_name, p.id
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
  join public.profiles c on c.id = d.created_by and c.deactivated_at is null
    and (c.id = p.id or c.role = 'admin')
  where d.code_hash = p_hash and d.used_at is null and d.expires_at > now()
  limit 1;
$$;

create or replace function public.use_kid_code(p_code uuid, p_kid uuid) returns boolean
language sql security definer
set search_path = ''
as $$
  with used as (
    update public.device_codes d
    set used_at = now()
    where d.id = p_code and d.kid_id = p_kid and d.used_at is null and d.expires_at > now()
      and exists (
        select 1
        from public.profiles k
        join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
        where k.id = p_kid and k.role = 'kid' and k.deactivated_at is null
      )
    returning d.id
  )
  select exists (select 1 from used);
$$;

create or replace function public.complete_kid_sign_in(p_code uuid, p_kid uuid, p_device text, p_session uuid) returns boolean
language plpgsql security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.device_codes d
    join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
    join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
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

-- Notifications: the parent hears of a kid an admin added, and of every code an admin makes ---------
alter table public.notification_events drop constraint notification_events_kind_check;
alter table public.notification_events add constraint notification_events_kind_check check (
  kind in ('lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in', 'kid_added', 'kid_code_made'));

create or replace function public.notification_audience(p_kind text, p_entity uuid) returns table(user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql stable security definer
set search_path = ''
as $$
  with kids as (
    select k.id, k.display_name, k.parent_id, false as with_parent
    from public.profiles k
    where p_kind = 'lesson_published'
      and k.role = 'kid' and k.deactivated_at is null
      and public.lesson_completable(p_entity)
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
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.profiles k
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where k.role = 'kid' and k.deactivated_at is null and (
    (p_kind = 'kid_added' and k.id = p_entity)
    or (p_kind = 'kid_code_made' and k.id::text = (
      select a.entity_id from public.audit_log a
      where a.id = p_entity and a.action = 'device_code.create_for_parent')));
$$;

-- A consent an admin recorded always tells the parent: no such kid without the notification.
create function public.tell_parent_of_kid()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.raise_notification_event('kid_added', new.kid_id);
  return null;
end;
$$;
revoke all on function public.tell_parent_of_kid() from public, anon, authenticated;
create trigger consents_tell_parent after insert on public.consents
  for each row when (new.method = 'admin' and new.kid_id is not null)
  execute function public.tell_parent_of_kid();

-- A sign-in code, its audit row and the parent's notice are one step: all of it is stored, or
-- nothing is and the older unused code still works. Answers null when the hash is taken by another
-- live code (the function draws again). The audit row of an admin's code is the event's entity: an
-- unused code can be gone before the event is read, the audit row stays.
create function public.issue_kid_code(p_kid uuid, p_by uuid, p_hash text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
  v_expires timestamptz;
  v_audit uuid;
begin
  select k.parent_id into v_parent from public.profiles k where k.id = p_kid and k.role = 'kid';
  if v_parent is null or (v_parent <> p_by and not exists (
    select 1 from public.profiles a where a.id = p_by and a.role = 'admin' and a.deactivated_at is null)) then
    raise exception 'not a kid this account may make a code for' using errcode = '42501';
  end if;
  begin
    v_expires := public.issue_device_code(p_kid, p_by, p_hash);
    if v_expires is null then
      raise exception 'code taken' using errcode = '23505';
    end if;
  exception when unique_violation then
    return null;
  end;
  insert into public.audit_log (actor_id, action, entity, entity_id)
  values (p_by, case when v_parent = p_by then 'device_code.create' else 'device_code.create_for_parent' end,
    'profiles', p_kid::text)
  returning id into v_audit;
  if v_parent <> p_by then
    perform public.raise_notification_event('kid_code_made', v_audit);
  end if;
  return v_expires;
end;
$$;
revoke all on function public.issue_kid_code(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.issue_kid_code(uuid, uuid, text) to service_role;

-- What makes a new account a kid: the year, the consent and the audit row, in one step. The
-- account itself is made by Auth just before, and is deleted again when this fails.
create function public.record_new_kid(p_kid uuid, p_by uuid, p_school_year integer, p_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
  v_own boolean;
begin
  update public.profiles k set school_year = p_school_year
  where k.id = p_kid and k.role = 'kid' returning k.parent_id into v_parent;
  v_own := v_parent = p_by;
  if v_parent is null or (not v_own and not exists (
    select 1 from public.profiles a where a.id = p_by and a.role = 'admin' and a.deactivated_at is null)) then
    raise exception 'not a kid this account may add' using errcode = '42501';
  end if;
  insert into public.consents (parent_id, kid_id, text_version, method, recorded_by)
  values (v_parent, p_kid, p_version, case when v_own then 'parent' else 'admin' end,
    case when v_own then null else p_by end);
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_by, case when v_own then 'kid.create' else 'kid.create_for_parent' end, 'profiles', p_kid::text,
    jsonb_strip_nulls(jsonb_build_object('consent_text_version', p_version, 'school_year', p_school_year,
      'parent_id', case when v_own then null else v_parent end)));
end;
$$;
revoke all on function public.record_new_kid(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.record_new_kid(uuid, uuid, integer, text) to service_role;

-- A parent reads that an administrator recorded the consent (kid_consent()), not which one: every
-- column but recorded_by stays readable, and the policies still decide which rows.
revoke select on public.consents from authenticated;
grant select (id, parent_id, kid_id, text_version, accepted_at, text_sha256, method) on public.consents to authenticated;

-- The inbox names the kinds it knows. An app that does not is an older one, whose whole inbox
-- fails on a kind it has never heard of: it gets the kinds of before, and the push and the email
-- tell the parent the rest.
create function public.inbox_kinds(p_kinds text[])
returns text[]
language sql
immutable
set search_path = ''
as $$ select coalesce(p_kinds, array['lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in']) $$;
revoke all on function public.inbox_kinds(text[]) from public, anon;
grant execute on function public.inbox_kinds(text[]) to authenticated, service_role;

drop function public.my_notifications(integer, timestamptz);
create function public.my_notifications(p_limit integer default 30, p_before timestamptz default null, p_kinds text[] default null)
returns table (id uuid, kind text, title text, body text, data jsonb, read_at timestamptz, created_at timestamptz)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
begin
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'p_limit must be between 1 and 100' using errcode = '22023';
  end if;
  if cardinality(p_kinds) > 50 then
    raise exception 'at most 50 kinds' using errcode = '22023';
  end if;
  return query
    select n.id, n.kind, n.title, n.body, n.data, n.read_at, n.created_at
    from public.notifications n
    where n.user_id = v_user and (p_before is null or n.created_at < p_before)
      and n.kind = any (public.inbox_kinds(p_kinds))
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn)
    order by n.created_at desc, n.id desc
    limit p_limit;
end;
$$;
revoke all on function public.my_notifications(integer, timestamptz, text[]) from public, anon;
grant execute on function public.my_notifications(integer, timestamptz, text[]) to authenticated, service_role;

drop function public.unread_notification_count();
create function public.unread_notification_count(p_kinds text[] default null) returns integer
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
begin
  if cardinality(p_kinds) > 50 then
    raise exception 'at most 50 kinds' using errcode = '22023';
  end if;
  return (select count(*)::integer from public.notifications n
    where n.user_id = v_user and n.read_at is null and n.kind = any (public.inbox_kinds(p_kinds))
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn));
end;
$$;
revoke all on function public.unread_notification_count(text[]) from public, anon;
grant execute on function public.unread_notification_count(text[]) to authenticated, service_role;

-- The role cannot change while a kid is being added under the account: check_family_kid_limit()
-- holds this same row, so one of the two waits and then sees what the other did.
create or replace function public.parent_keeps_role() returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  perform 1 from public.profiles p where p.id = old.id for update;
  if exists (select 1 from public.profiles k where k.parent_id = old.id and k.role = 'kid') then
    raise exception 'an account with kids keeps its role' using errcode = 'IG003';
  end if;
  return new;
end;
$$;

-- Parent invitations: off until the parent area of the website is open (PARENT_WEB), because the
-- link of an invitation ends there. An admin turns both on (docs/SETUP.md).
insert into public.app_settings (key, value, is_public)
values ('feature.parent_invites', 'false'::jsonb, true)
on conflict (key) do nothing;

-- The guardian consent: an administrator may add a kid and may make a code, and says so each time.
-- The same words otherwise, as a new version; consent_texts keeps the earlier ones. No parent has
-- an account yet at launch, so nobody is asked again (docs/adr/0130). A text an admin published stays.
update public.app_settings
set value = jsonb_build_object('version', '2026-12-26-5', 'text', replace(replace(value ->> 'text',
  'the username, first name and school year you choose (',
  'the username, first name and school year given when your child is added ('),
  'Your child signs in with a one-time code that you make in your app, on one phone at a time.',
  'Your child signs in with a one-time code that you make in your app, on one phone at a time. If you ask us, an administrator can add your child for you, and can make a sign-in code to help you. We tell you each time.'))
where key = 'consent.guardian' and value ->> 'version' = '2026-12-26-4';

-- invite-parent must tell a parent it invited from a person who signed up alone and has not
-- confirmed the email: that account has a password somebody typed, so it is never invited.
drop function public.invite_target(text);
create function public.invite_target(p_email text)
returns table (user_id uuid, role text, confirmed boolean, invited boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, p.role::text, u.email_confirmed_at is not null, u.invited_at is not null
  from auth.users u
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(p_email)) and btrim(p_email) <> ''
  limit 1;
$$;
revoke all on function public.invite_target(text) from public, anon, authenticated;
grant execute on function public.invite_target(text) to service_role;
