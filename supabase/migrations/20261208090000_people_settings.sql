-- W19 people, usage and settings for admins in the web panel.
--
-- The panel reads and writes with the admin's own session (docs/adr/0009). Emails, last sign-in
-- and second-step types live in the auth schema, which clients cannot read, and deactivation is
-- not a column a client may write, so this migration adds admin-only functions for them. Each
-- one checks is_admin() and strong_session() itself and refuses everyone else with 42501.
--
-- It also adds the settings an admin edits (exam defaults, the guardian consent text), checks
-- the values of known settings keys, and records every settings change in audit_log.

-- Settings keys -------------------------------------------------------------------------------

insert into public.app_settings (key, value, is_public) values
  ('exam.default_time_limit_s', '1200'::jsonb, false),
  ('exam.default_max_attempts', '2'::jsonb, false),
  ('consent.guardian', jsonb_build_object(
    'version', '2026-12-08',
    'text', 'I am the parent or legal guardian of this child. I agree that IG Skool may keep a username, a first name and the learning progress of my child, only to provide the lessons, quizzes and exams, and to show my child''s progress to me and to their teachers. I can delete my child''s account and data at any time in the app.'
  ), true)
on conflict (key) do nothing;

-- The values of known keys. Unknown keys (feature switches, tests) are not checked here.
create function public.check_app_setting()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v jsonb := new.value;
begin
  if new.key = 'free_period' or new.key like 'feature.%' then
    if jsonb_typeof(v) <> 'boolean' then
      raise exception 'setting % must be true or false', new.key using errcode = '23514';
    end if;
  elsif new.key = 'exam.default_time_limit_s' then
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 60 and 14400
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'exam.default_time_limit_s must be whole seconds from 60 to 14400' using errcode = '23514';
    end if;
  elsif new.key = 'exam.default_max_attempts' then
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 1 and 10
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'exam.default_max_attempts must be a whole number from 1 to 10' using errcode = '23514';
    end if;
  elsif new.key = 'consent.guardian' then
    if jsonb_typeof(v) <> 'object'
       or jsonb_typeof(v -> 'version') is distinct from 'string'
       or jsonb_typeof(v -> 'text') is distinct from 'string'
       or char_length(btrim(v ->> 'version')) not between 1 and 40
       or char_length(btrim(v ->> 'text')) not between 1 and 20000
       or (select count(*) from jsonb_object_keys(v)) <> 2 then
      raise exception 'consent.guardian must be {version, text}' using errcode = '23514';
    end if;
    -- Parents accept a version: changed words need a new version, and the text stays public.
    if tg_op = 'UPDATE' and (old.value ->> 'text') is distinct from (v ->> 'text')
       and (old.value ->> 'version') = (v ->> 'version') then
      raise exception 'a changed consent text needs a new version' using errcode = '23514';
    end if;
    new.is_public := true;
  end if;
  return new;
end;
$$;

create trigger app_settings_check before insert or update on public.app_settings
  for each row execute function public.check_app_setting();

-- Every change of a setting, with the actor from the session. The consent text is long: its
-- version and length are recorded, not the words.
create function public.audit_settings_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text := coalesce(new.key, old.key);
  v_old jsonb := case when tg_op = 'INSERT' then null else old.value end;
  v_new jsonb := case when tg_op = 'DELETE' then null else new.value end;
begin
  if tg_op = 'UPDATE' and v_old = v_new and old.is_public = new.is_public then
    return null;
  end if;
  if v_key = 'consent.guardian' then
    v_old := case when v_old is null then null
      else jsonb_build_object('version', v_old -> 'version', 'length', char_length(v_old ->> 'text')) end;
    v_new := case when v_new is null then null
      else jsonb_build_object('version', v_new -> 'version', 'length', char_length(v_new ->> 'text')) end;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'settings.' || lower(tg_op),
    'app_settings',
    v_key,
    jsonb_strip_nulls(jsonb_build_object('old', v_old, 'new', v_new))
  );
  return null;
end;
$$;

revoke execute on function public.audit_settings_change() from public, anon, authenticated;
revoke execute on function public.check_app_setting() from public, anon, authenticated;

create trigger app_settings_audit after insert or update or delete on public.app_settings
  for each row execute function public.audit_settings_change();

-- Exams take their defaults from the settings (20 minutes and 2 attempts until an admin changes
-- them). Security definer: editors cannot read private settings.
create or replace function public.set_exam_defaults()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind = 'exam' then
    new.time_limit_s := coalesce(
      new.time_limit_s,
      (select (s.value #>> '{}')::integer from public.app_settings s where s.key = 'exam.default_time_limit_s'),
      1200
    );
    new.max_attempts := coalesce(
      new.max_attempts,
      (select (s.value #>> '{}')::integer from public.app_settings s where s.key = 'exam.default_max_attempts'),
      2
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.set_exam_defaults() from public, anon, authenticated;

-- Admin guard ----------------------------------------------------------------------------------

create function public.require_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (public.is_admin() and public.strong_session()) then
    raise exception 'admins only' using errcode = '42501';
  end if;
end;
$$;

-- People ---------------------------------------------------------------------------------------

-- Users for the admin's people pages: search by name, username or email, filter by role, one
-- user by id, or the kids of one parent. Kids' internal addresses are never returned.
create function public.admin_people(
  p_search text default null,
  p_role public.app_role default null,
  p_id uuid default null,
  p_parent uuid default null,
  p_limit integer default 25,
  p_offset integer default 0
)
returns table (
  id uuid,
  role public.app_role,
  display_name text,
  username text,
  parent_id uuid,
  parent_name text,
  deactivated_at timestamptz,
  created_at timestamptz,
  email text,
  last_sign_in_at timestamptz,
  invite_pending boolean,
  second_steps text[],
  kid_count integer,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_search text := nullif(lower(btrim(left(coalesce(p_search, ''), 100))), '');
begin
  perform public.require_admin();
  return query
  select
    p.id,
    p.role,
    p.display_name,
    p.username,
    p.parent_id,
    parent.display_name,
    p.deactivated_at,
    p.created_at,
    case when p.role = 'kid' then null else u.email::text end,
    u.last_sign_in_at,
    (u.invited_at is not null and u.last_sign_in_at is null),
    array(
      select distinct f.factor_type::text from auth.mfa_factors f
      where f.user_id = p.id and f.status::text = 'verified' order by 1
    ),
    (select count(*)::integer from public.profiles k where k.parent_id = p.id),
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.profiles parent on parent.id = p.parent_id
  where (p_id is null or p.id = p_id)
    and (p_parent is null or p.parent_id = p_parent)
    and (p_role is null or p.role = p_role)
    and (
      v_search is null
      or strpos(lower(coalesce(p.display_name, '')), v_search) > 0
      or strpos(lower(coalesce(p.username, '')), v_search) > 0
      or (p.role <> 'kid' and strpos(lower(coalesce(u.email::text, '')), v_search) > 0)
    )
  order by lower(coalesce(p.display_name, p.username, '')), p.id
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Deactivate or reactivate a user. Deactivating signs them out everywhere; every access check
-- already refuses a deactivated profile. An admin cannot change their own account.
create function public.admin_set_deactivated(p_user uuid, p_deactivated boolean)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_role public.app_role;
  v_at timestamptz;
begin
  perform public.require_admin();
  if not public.check_rate_limit('admin_set_deactivated:' || auth.uid()::text, 60, 3600) then
    raise exception 'rate limited' using errcode = 'PT429';
  end if;
  if p_user is null or p_deactivated is null then
    raise exception 'user and state are required' using errcode = '22023';
  end if;
  if p_user = auth.uid() then
    raise exception 'an admin cannot deactivate their own account' using errcode = '22023';
  end if;

  update public.profiles p
  set deactivated_at = case when p_deactivated then coalesce(p.deactivated_at, now()) else null end
  where p.id = p_user
  returning p.role, p.deactivated_at into v_role, v_at;
  if not found then
    raise exception 'no such user' using errcode = 'P0002';
  end if;

  if p_deactivated then
    perform public.revoke_sessions(p_user, null);
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    case when p_deactivated then 'user.deactivate' else 'user.reactivate' end,
    'profiles',
    p_user::text,
    jsonb_build_object('role', v_role)
  );
  return v_at;
end;
$$;

-- Usage ----------------------------------------------------------------------------------------

-- Active kids have watched a lesson or worked on a quiz or exam in the window. Deactivated kids
-- are left out.
create function public.admin_usage_summary()
returns table (
  kids_total bigint,
  active_7d bigint,
  active_30d bigint,
  lessons_completed bigint,
  lessons_completed_30d bigint,
  avg_exam_pct numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with kids as (
    select k.id from public.profiles k where k.role = 'kid' and k.deactivated_at is null
  ),
  activity as (
    select lp.kid_id, lp.updated_at as at from public.lesson_progress lp
    union all
    select a.kid_id, coalesce(a.submitted_at, a.started_at) from public.attempts a
  ),
  best as (
    select a.kid_id, s.lesson_id, max(100.0 * a.score / a.max_score) as pct
    from public.attempts a
    join public.assessments s on s.id = a.assessment_id
    where s.kind = 'exam' and s.lesson_id is not null and a.status = 'submitted'
      and a.score is not null and a.max_score > 0
    group by a.kid_id, s.lesson_id
  )
  select
    (select count(*) from kids),
    (select count(distinct x.kid_id) from activity x join kids on kids.id = x.kid_id
      where x.at >= now() - interval '7 days'),
    (select count(distinct x.kid_id) from activity x join kids on kids.id = x.kid_id
      where x.at >= now() - interval '30 days'),
    (select count(*) from public.lesson_progress lp join kids on kids.id = lp.kid_id
      where lp.completed_at is not null),
    (select count(*) from public.lesson_progress lp join kids on kids.id = lp.kid_id
      where lp.completed_at >= now() - interval '30 days'),
    (select round(avg(b.pct), 1) from best b join kids on kids.id = b.kid_id);
end;
$$;

-- Per published section: live lessons, kids who started, lessons completed, and the average of
-- each kid's best exam percentage per lesson.
create function public.admin_section_usage()
returns table (
  subject_id uuid,
  subject_title text,
  section_id uuid,
  section_title text,
  lessons_live bigint,
  kids_started bigint,
  lessons_completed bigint,
  avg_exam_pct numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with kids as (
    select k.id from public.profiles k where k.role = 'kid' and k.deactivated_at is null
  ),
  live as (
    select su.id as subject_id, su.title as subject_title, su.position as subject_position,
      s.id as section_id, s.title as section_title, s.position as section_position, l.id as lesson_id
    from public.sections s
    join public.subjects su on su.id = s.subject_id and su.published
    left join public.lessons l on l.section_id = s.id and l.status = 'published'
    where s.published
  ),
  progress as (
    select lp.kid_id, lp.lesson_id, lp.completed_at
    from public.lesson_progress lp join kids on kids.id = lp.kid_id
  ),
  best as (
    select a.kid_id, s.lesson_id, max(100.0 * a.score / a.max_score) as pct
    from public.attempts a
    join kids on kids.id = a.kid_id
    join public.assessments s on s.id = a.assessment_id
    where s.kind = 'exam' and s.lesson_id is not null and a.status = 'submitted'
      and a.score is not null and a.max_score > 0
    group by a.kid_id, s.lesson_id
  )
  select
    live.subject_id,
    live.subject_title,
    live.section_id,
    live.section_title,
    count(distinct live.lesson_id),
    (select count(distinct p.kid_id) from progress p
      where p.lesson_id in (select l2.lesson_id from live l2 where l2.section_id = live.section_id)),
    (select count(*) from progress p
      where p.completed_at is not null
        and p.lesson_id in (select l2.lesson_id from live l2 where l2.section_id = live.section_id)),
    (select round(avg(b.pct), 1) from best b
      where b.lesson_id in (select l2.lesson_id from live l2 where l2.section_id = live.section_id))
  from live
  group by live.subject_id, live.subject_title, live.subject_position,
    live.section_id, live.section_title, live.section_position
  order by live.subject_position, live.subject_title, live.section_position, live.section_title;
end;
$$;

revoke all on function
  public.require_admin(),
  public.admin_people(text, public.app_role, uuid, uuid, integer, integer),
  public.admin_set_deactivated(uuid, boolean),
  public.admin_usage_summary(),
  public.admin_section_usage()
from public, anon;
grant execute on function
  public.require_admin(),
  public.admin_people(text, public.app_role, uuid, uuid, integer, integer),
  public.admin_set_deactivated(uuid, boolean),
  public.admin_usage_summary(),
  public.admin_section_usage()
to authenticated;
