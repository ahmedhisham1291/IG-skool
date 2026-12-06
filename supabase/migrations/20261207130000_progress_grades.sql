-- W13 progress and grades: views per lesson, section and subject and the history of attempts,
-- and secured functions the kid, parent and teacher screens call.
--
-- Every view is security_invoker, so the caller's RLS decides which rows exist: a kid sees
-- their own, a parent their kids', a teacher the kids in their classes, an admin everyone's.
-- Editors see no kid. A weak session sees nothing (the tables' strong_session() policies).
-- The functions are security invoker too; they add an explicit check that raises 42501, so a
-- screen can tell "not allowed" from "nothing yet".
--
-- Counting rules (docs/adr/0007, CLAUDE.md):
--   - only submitted attempts count for a grade; expired and open ones never do;
--   - the lesson grade is the best submitted exam percentage, the quiz grade the best
--     submitted quiz percentage;
--   - every started exam attempt counts against max_attempts (exam_attempts_used);
--   - a lesson is live when it, its section and its subject are published; only live lessons
--     count in totals.

-- Per kid and live lesson. -----------------------------------------------------------------------
create view public.v_lesson_progress
with (security_invoker = true)
as
with live as (
  select
    su.id as subject_id, su.position as subject_position,
    s.id as section_id, s.position as section_position,
    l.id as lesson_id, l.title as lesson_title, l.position as lesson_position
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
cross join live
left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = live.lesson_id
left join tries t on t.kid_id = k.id and t.lesson_id = live.lesson_id
left join public.assessments e on e.lesson_id = live.lesson_id and e.kind = 'exam' and e.published
where k.role = 'kid';

comment on view public.v_lesson_progress is
  'Per kid and live lesson: video progress, best submitted quiz and exam percentages, exam attempts used, completion. RLS of the caller applies.';

-- Per kid and published section (same first six columns as W02; four columns added). --------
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
join public.subjects su on su.id = s.subject_id and su.published
left join public.v_lesson_progress lp on lp.kid_id = k.id and lp.section_id = s.id
where k.role = 'kid' and s.published
group by k.id, s.id, s.subject_id, s.title, s.position;

-- Per kid and published subject. -----------------------------------------------------------------
create view public.v_subject_progress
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
cross join public.subjects su
left join public.v_lesson_progress lp on lp.kid_id = k.id and lp.subject_id = su.id
where k.role = 'kid' and su.published
group by k.id, su.id, su.slug, su.title, su.position;

comment on view public.v_subject_progress is
  'Per kid and published subject: live lessons, completed lessons, average of the best exam percentages. RLS of the caller applies.';

-- The same grade rule in the W02 view: only submitted quiz attempts count now (columns unchanged).
create or replace view public.v_lesson_grades
with (security_invoker = true)
as
with best as (
  select
    a.kid_id,
    s.lesson_id,
    max(round(100 * a.score / a.max_score, 2)) filter (where s.kind = 'quiz') as best_quiz_pct,
    max(round(100 * a.score / a.max_score, 2)) filter (where s.kind = 'exam') as best_exam_pct
  from public.attempts a
  join public.assessments s on s.id = a.assessment_id
  where s.lesson_id is not null and a.status = 'submitted' and a.score is not null and a.max_score > 0
  group by a.kid_id, s.lesson_id
)
select
  coalesce(b.kid_id, p.kid_id) as kid_id,
  coalesce(b.lesson_id, p.lesson_id) as lesson_id,
  b.best_quiz_pct,
  b.best_exam_pct,
  p.completed_at
from best b
full join public.lesson_progress p on p.kid_id = b.kid_id and p.lesson_id = b.lesson_id;

-- History of attempts, newest first by the caller. -------------------------------------------------
create view public.v_attempt_history
with (security_invoker = true)
as
select
  a.id as attempt_id,
  a.kid_id,
  a.assessment_id,
  s.kind,
  s.title as assessment_title,
  s.lesson_id,
  l.title as lesson_title,
  l.section_id,
  sec.subject_id,
  a.status,
  row_number() over (partition by a.kid_id, a.assessment_id order by a.started_at, a.id)::integer as attempt_number,
  s.max_attempts,
  a.started_at,
  a.deadline_at,
  a.submitted_at,
  a.score,
  a.max_score,
  case when a.score is not null and a.max_score > 0 then round(100 * a.score / a.max_score, 2) end as percent,
  (a.status = 'submitted') as counts_for_grade
from public.attempts a
join public.assessments s on s.id = a.assessment_id
left join public.lessons l on l.id = s.lesson_id
left join public.sections sec on sec.id = l.section_id;

comment on view public.v_attempt_history is
  'Every attempt with its assessment, number, score and percentage. counts_for_grade is false for open and expired attempts. RLS of the caller applies.';

revoke all on public.v_lesson_progress, public.v_section_progress, public.v_subject_progress,
  public.v_lesson_grades, public.v_attempt_history
from anon, authenticated;
grant select on public.v_lesson_progress, public.v_section_progress, public.v_subject_progress,
  public.v_lesson_grades, public.v_attempt_history
to authenticated;

-- Secured functions. ------------------------------------------------------------------------------

-- Raises 42501 unless the session is strong and the caller may see the kid.
create function public.assert_can_see_kid(p_kid uuid)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_kid is null or not (public.strong_session() and public.can_see_kid(p_kid)) then
    raise exception 'not allowed to read this kid''s progress' using errcode = '42501';
  end if;
end;
$$;

-- The kid's live lessons in order, optionally of one subject.
create function public.kid_lesson_progress(p_kid uuid, p_subject uuid default null)
returns setof public.v_lesson_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_lesson_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
    order by v.subject_position, v.section_position, v.lesson_position, v.lesson_title, v.lesson_id;
end;
$$;

-- The kid's published sections in order, optionally of one subject.
create function public.kid_section_progress(p_kid uuid, p_subject uuid default null)
returns setof public.v_section_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_section_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
    order by v.section_position, v.section_title, v.section_id;
end;
$$;

-- The kid's published subjects in order.
create function public.kid_subject_progress(p_kid uuid)
returns setof public.v_subject_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_subject_progress v
    where v.kid_id = p_kid
    order by v.subject_position, v.subject_title, v.subject_id;
end;
$$;

-- The kid's attempts, newest first, optionally of one lesson; p_before pages by started_at.
create function public.kid_attempt_history(
  p_kid uuid,
  p_lesson uuid default null,
  p_limit integer default 50,
  p_before timestamptz default null
)
returns setof public.v_attempt_history
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  if p_limit is null or p_limit < 1 or p_limit > 200 then
    raise exception 'p_limit must be between 1 and 200' using errcode = '22023';
  end if;
  return query
    select v.* from public.v_attempt_history v
    where v.kid_id = p_kid
      and (p_lesson is null or v.lesson_id = p_lesson)
      and (p_before is null or v.started_at < p_before)
    order by v.started_at desc, v.attempt_id
    limit p_limit;
end;
$$;

-- One summary row per active kid the caller may see: a parent's kids, a teacher's kids, every
-- kid for an admin, the kid themselves for a kid. With p_class: the members of that class
-- (the caller must teach it or be an admin) counted over the class's subject. p_subject limits
-- the counts to one subject.
create function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
returns table (
  kid_id uuid,
  username text,
  display_name text,
  lessons_total integer,
  lessons_completed integer,
  completed_pct numeric,
  avg_best_exam_pct numeric,
  last_activity_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_subject uuid := p_subject;
begin
  if not public.strong_session() then
    raise exception 'a strong session is needed' using errcode = '42501';
  end if;
  if p_class is not null then
    if not (public.teaches_class(p_class) or public.is_admin()) then
      raise exception 'not allowed to read this class' using errcode = '42501';
    end if;
    select coalesce(v_subject, c.subject_id) into v_subject from public.classes c where c.id = p_class;
  end if;
  return query
    select
      k.id,
      k.username,
      k.display_name,
      count(lp.lesson_id)::integer,
      count(lp.completed_at)::integer,
      case when count(lp.lesson_id) = 0 then 0::numeric
           else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end,
      round(avg(lp.best_exam_pct), 2),
      max(lp.last_activity_at)
    from public.profiles k
    left join public.v_lesson_progress lp
      on lp.kid_id = k.id and (v_subject is null or lp.subject_id = v_subject)
    where k.role = 'kid'
      and k.deactivated_at is null
      and public.can_see_kid(k.id)
      and (p_class is null or exists (
        select 1 from public.class_members cm where cm.class_id = p_class and cm.kid_id = k.id
      ))
    group by k.id, k.username, k.display_name
    order by k.display_name, k.username, k.id;
end;
$$;

-- The teacher's grid: every member of the class times every live lesson of the class's subject.
create function public.class_lesson_progress(p_class uuid)
returns setof public.v_lesson_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_class is null or not (public.strong_session() and (public.teaches_class(p_class) or public.is_admin())) then
    raise exception 'not allowed to read this class' using errcode = '42501';
  end if;
  return query
    select v.* from public.v_lesson_progress v
    join public.classes c on c.id = p_class and v.subject_id = c.subject_id
    join public.class_members cm on cm.class_id = c.id and cm.kid_id = v.kid_id
    order by v.kid_id, v.section_position, v.lesson_position, v.lesson_title, v.lesson_id;
end;
$$;

revoke all on function
  public.assert_can_see_kid(uuid),
  public.kid_lesson_progress(uuid, uuid),
  public.kid_section_progress(uuid, uuid),
  public.kid_subject_progress(uuid),
  public.kid_attempt_history(uuid, uuid, integer, timestamptz),
  public.kids_progress_summary(uuid, uuid),
  public.class_lesson_progress(uuid)
from public, anon, authenticated;

grant execute on function
  public.assert_can_see_kid(uuid),
  public.kid_lesson_progress(uuid, uuid),
  public.kid_section_progress(uuid, uuid),
  public.kid_subject_progress(uuid),
  public.kid_attempt_history(uuid, uuid, integer, timestamptz),
  public.kids_progress_summary(uuid, uuid),
  public.class_lesson_progress(uuid)
to authenticated, service_role;
