-- W34 School years (adr 0033). The app covers Cambridge mathematics from Year 7 to Year 12, so a
-- kid has a school year and a subject belongs to one. A kid sees the subjects of their own year
-- only: restrictive policies on the content tables, and the same check in can_access_lesson()
-- (playback-token, start-attempt, attachment-url, notifications). Parents, teachers, editors and
-- admins are not limited by year. Progress counts a kid's lessons of their own year only.
--
-- Safe defaults: every existing subject and every existing kid is Year 7, where all content so
-- far lives, so nobody loses a lesson they could open before. Parents can change the year.

alter table public.subjects
  add column school_year smallint not null default 7
    constraint subjects_school_year_range check (school_year between 7 and 12);
create index subjects_school_year_idx on public.subjects (school_year, position);

alter table public.profiles
  add column school_year smallint
    constraint profiles_school_year_range check (school_year between 7 and 12);

update public.profiles set school_year = 7 where role = 'kid' and school_year is null;

-- A kid always has a year (Year 7 until create-kid sets the parent's choice); nobody else has one.
create function public.profiles_school_year()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role = 'kid' then
    new.school_year := coalesce(new.school_year, 7);
  else
    new.school_year := null;
  end if;
  return new;
end;
$$;
revoke all on function public.profiles_school_year() from public, anon, authenticated;

create trigger profiles_school_year before insert or update of role, school_year on public.profiles
  for each row execute function public.profiles_school_year();

alter table public.profiles
  add constraint profiles_kid_has_school_year check ((role = 'kid') = (school_year is not null));

-- The year check. True for anyone who is not a kid; for a kid, true when the subject of the
-- content is of the kid's year.
create function public.year_allows_subject("user" uuid, subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles p where p.id = year_allows_subject."user" and p.role = 'kid'
  )
  or exists (
    select 1
    from public.profiles p
    join public.subjects su on su.school_year = p.school_year
    where p.id = year_allows_subject."user" and p.role = 'kid' and su.id = year_allows_subject.subject
  )
$$;

create function public.year_allows_section("user" uuid, section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.year_allows_subject(
    year_allows_section."user",
    (select s.subject_id from public.sections s where s.id = year_allows_section.section)
  )
$$;

create function public.year_allows_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.year_allows_section(
    year_allows_lesson."user",
    (select l.section_id from public.lessons l where l.id = year_allows_lesson.lesson)
  )
$$;

revoke all on function
  public.year_allows_subject(uuid, uuid), public.year_allows_section(uuid, uuid),
  public.year_allows_lesson(uuid, uuid)
from public, anon, authenticated;
grant execute on function
  public.year_allows_subject(uuid, uuid), public.year_allows_section(uuid, uuid),
  public.year_allows_lesson(uuid, uuid)
to authenticated, service_role;

-- Restrictive read policies: a kid reads content of their own year only.
create policy school_year on public.subjects as restrictive for select to authenticated
  using ((select public.year_allows_subject((select auth.uid()), id)));
create policy school_year on public.sections as restrictive for select to authenticated
  using ((select public.year_allows_subject((select auth.uid()), subject_id)));
create policy school_year on public.lessons as restrictive for select to authenticated
  using ((select public.year_allows_section((select auth.uid()), section_id)));
create policy school_year on public.lesson_videos as restrictive for select to authenticated
  using ((select public.year_allows_lesson((select auth.uid()), lesson_id)));
create policy school_year on public.assessments as restrictive for select to authenticated
  using (
    case
      when lesson_id is not null then (select public.year_allows_lesson((select auth.uid()), lesson_id))
      when section_id is not null then (select public.year_allows_section((select auth.uid()), section_id))
      else true
    end
  );
create policy school_year on public.attachments as restrictive for select to authenticated
  using ((select public.year_allows_lesson((select auth.uid()), lesson_id)));

-- Lesson access for the functions: the same as before, plus the year check.
create or replace function public.can_access_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_lesson."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.lesson_is_live(can_access_lesson.lesson)
          and public.year_allows_lesson(can_access_lesson."user", can_access_lesson.lesson)
          and coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false)
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = can_access_lesson.lesson)
$$;

-- Progress: a kid's rows are the live lessons, sections and subjects of their own year. The
-- columns are unchanged; only the year join is added to the W35 definitions (completable lessons).
create or replace view public.v_lesson_progress
with (security_invoker = true)
as
with live as (
  select
    su.id as subject_id, su.position as subject_position,
    s.id as section_id, s.position as section_position,
    l.id as lesson_id, l.title as lesson_title, l.position as lesson_position,
    su.school_year
  from public.lessons l
  join public.sections s on s.id = l.section_id
  join public.subjects su on su.id = s.subject_id
  where l.status = 'published' and s.published and su.published
),
tries as (
  select
    a.kid_id,
    s.lesson_id,
    count(*) filter (where s.kind = 'quiz' and a.status = 'submitted') as quiz_attempts_submitted,
    max(round(100 * a.score / a.max_score, 2))
      filter (where s.kind = 'quiz' and a.status = 'submitted' and a.score is not null and a.max_score > 0)
      as best_quiz_pct,
    count(*) filter (where s.kind = 'exam') as exam_attempts_used,
    max(round(100 * a.score / a.max_score, 2))
      filter (where s.kind = 'exam' and a.status = 'submitted' and a.score is not null and a.max_score > 0)
      as best_exam_pct,
    max(coalesce(a.submitted_at, a.started_at)) as last_attempt_at
  from public.attempts a
  join public.assessments s on s.id = a.assessment_id
  where s.lesson_id is not null
  group by a.kid_id, s.lesson_id
)
select
  k.id as kid_id,
  live.subject_id,
  live.subject_position,
  live.section_id,
  live.section_position,
  live.lesson_id,
  live.lesson_title,
  live.lesson_position,
  coalesce(p.watched_pct, 0)::numeric(5, 2) as watched_pct,
  coalesce(p.last_position_s, 0) as last_position_s,
  coalesce(t.quiz_attempts_submitted, 0)::integer as quiz_attempts_submitted,
  t.best_quiz_pct,
  coalesce(t.exam_attempts_used, 0)::integer as exam_attempts_used,
  e.max_attempts as exam_max_attempts,
  t.best_exam_pct,
  p.completed_at,
  greatest(p.updated_at, t.last_attempt_at) as last_activity_at,
  case
    when p.completed_at is not null then 'completed'
    when coalesce(p.watched_s, 0) > 0 or t.lesson_id is not null then 'in_progress'
    else 'not_started'
  end as status
from public.profiles k
join live on live.school_year = k.school_year
left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = live.lesson_id
left join tries t on t.kid_id = k.id and t.lesson_id = live.lesson_id
left join public.assessments e on e.lesson_id = live.lesson_id and e.kind = 'exam' and e.published
where k.role = 'kid';

create or replace view public.v_section_progress
with (security_invoker = true)
as
select
  k.id as kid_id,
  s.id as section_id,
  count(lp.lesson_id) as lessons_total,
  count(lp.completed_at) as lessons_completed,
  case when count(lp.lesson_id) = 0 then 0::numeric
       else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end as completed_pct,
  round(avg(lp.best_exam_pct), 2) as avg_best_exam_pct,
  s.subject_id,
  s.title as section_title,
  s.position as section_position,
  max(lp.last_activity_at) as last_activity_at
from public.profiles k
cross join public.sections s
join public.subjects su on su.id = s.subject_id and su.published and su.school_year = k.school_year
left join public.v_lesson_progress lp
  on lp.kid_id = k.id and lp.section_id = s.id and public.lesson_completable(lp.lesson_id)
where k.role = 'kid' and s.published
group by k.id, s.id, s.subject_id, s.title, s.position;

create or replace view public.v_subject_progress
with (security_invoker = true)
as
select
  k.id as kid_id,
  su.id as subject_id,
  su.slug as subject_slug,
  su.title as subject_title,
  su.position as subject_position,
  count(lp.lesson_id) as lessons_total,
  count(lp.completed_at) as lessons_completed,
  case when count(lp.lesson_id) = 0 then 0::numeric
       else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end as completed_pct,
  round(avg(lp.best_exam_pct), 2) as avg_best_exam_pct,
  max(lp.last_activity_at) as last_activity_at
from public.profiles k
join public.subjects su on su.school_year = k.school_year
left join public.v_lesson_progress lp
  on lp.kid_id = k.id and lp.subject_id = su.id and public.lesson_completable(lp.lesson_id)
where k.role = 'kid' and su.published
group by k.id, su.id, su.slug, su.title, su.position;

-- The default guardian consent in the admin settings names the school year too (a new version).
-- An admin's own text is left as it is.
update public.app_settings
set value = jsonb_build_object(
  'version', '2026-12-13',
  'text', 'I am the parent or legal guardian of this child. I agree that IG Skool may keep a username, a first name, the school year and the learning progress of my child, only to provide the lessons, quizzes and exams of that year, and to show my child''s progress to me and to their teachers. I can delete my child''s account and data at any time in the app.'
)
where key = 'consent.guardian' and value ->> 'version' = '2026-12-08';
