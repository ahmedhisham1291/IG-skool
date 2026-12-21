-- Review 21 Dec morning (F1 of report m1, G-22; docs/adr/0117, addendum of 21 Dec): the progress
-- row says whether its lesson is completable, so that a teacher's lists can leave a coming-soon
-- lesson out as their "X of Y" already does. Nothing else about any row changes.
--
-- 1. v_lesson_progress gets one more column at its end, completable: true when the lesson is in
--    v_completable_lessons (the one rule since 20261221160000), read with the caller's policies.
--    The view joins it once per statement in its lesson side, never a call per row. A recap item,
--    a coming-soon lesson and a lesson whose ready video has no duration read false.
-- 2. lesson_progress_of_kids() builds the row by hand and gets the same column in the same place.
--    kid_lesson_progress() returns v.* of the view and class_progress_by_kid() returns to_jsonb()
--    of lesson_progress_of_kids(): they carry the column without a change. class_lesson_progress()
--    read the view once per kid of the class, which would now read the rule once per kid: it reads
--    lesson_progress_of_kids() for the class's kids instead, as class_progress_by_kid() does (adr
--    0111), with the same rows in the same order.
-- 3. The readers that counted completable lessons by joining v_completable_lessons on top of the
--    progress rows (v_section_progress, v_subject_progress, kids_progress_summary() and
--    weekly_kid_summary()) now keep the rows whose completable is true: the same rows, and the
--    rule's policies run once per statement, not twice.

create or replace view public.v_lesson_progress with (security_invoker = true) as
with live as (
  select su.id as subject_id, su.position as subject_position, s.id as section_id,
    s.position as section_position, l.id as lesson_id, l.title as lesson_title,
    l.position as lesson_position, su.school_year, l.kind,
    x.exam_max_attempts, x.quiz_id, x.exam_id,
    c.lesson_id is not null as completable
  from public.lessons l
  join public.sections s on s.id = l.section_id
  join public.subjects su on su.id = s.subject_id
  -- One quiz and one exam per lesson: [1] is the only one, by the unique index
  -- assessments_lesson_kind_idx on (lesson_id, kind).
  cross join lateral (
    select max(a.max_attempts) filter (where a.kind = 'exam' and a.published) as exam_max_attempts,
      (array_agg(a.id) filter (where a.kind = 'quiz'))[1] as quiz_id,
      (array_agg(a.id) filter (where a.kind = 'exam'))[1] as exam_id
    from public.assessments a
    where a.lesson_id = l.id
  ) x
  left join public.v_completable_lessons c on c.lesson_id = l.id
  where l.status = 'published' and s.published and su.published
)
select k.id as kid_id,
  live.subject_id,
  live.subject_position,
  live.section_id,
  live.section_position,
  live.lesson_id,
  live.lesson_title,
  live.lesson_position,
  coalesce(p.watched_pct, 0::numeric)::numeric(5,2) as watched_pct,
  coalesce(p.last_position_s, 0) as last_position_s,
  t.quiz_attempts_submitted::integer as quiz_attempts_submitted,
  t.best_quiz_pct,
  t.exam_attempts_used::integer as exam_attempts_used,
  live.exam_max_attempts,
  t.best_exam_pct,
  p.completed_at,
  greatest(p.updated_at, t.last_attempt_at) as last_activity_at,
  case
    when p.completed_at is not null then 'completed'::text
    when coalesce(p.watched_s, 0) > 0 or t.tries > 0 then 'in_progress'::text
    else 'not_started'::text
  end as status,
  live.kind,
  live.completable
from public.profiles k
cross join live
left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = live.lesson_id
cross join lateral (
  select count(*) as tries,
    count(*) filter (where a.assessment_id = live.quiz_id and a.status = 'submitted') as quiz_attempts_submitted,
    max(round(100::numeric * a.score / a.max_score, 2)) filter (
      where a.assessment_id = live.quiz_id and a.status = 'submitted'
        and a.score is not null and a.max_score > 0
    ) as best_quiz_pct,
    count(*) filter (where a.assessment_id = live.exam_id) as exam_attempts_used,
    max(round(100::numeric * a.score / a.max_score, 2)) filter (
      where a.assessment_id = live.exam_id and a.status = 'submitted'
        and a.score is not null and a.max_score > 0
    ) as best_exam_pct,
    max(coalesce(a.submitted_at, a.started_at)) as last_attempt_at
  from public.attempts a
  where a.kid_id = k.id and a.assessment_id in (live.quiz_id, live.exam_id)
) t
where k.role = 'kid';

comment on view public.v_lesson_progress is
  'Per kid and live lesson of any year (W191): video progress, best submitted quiz and exam percentages, exam attempts used, completion, the lesson''s kind (a recap item is never counted, adr 0112) and whether it is completable (v_completable_lessons; a coming-soon lesson is not, adr 0117). A lesson has one quiz and one exam at most (assessments_lesson_kind_idx). RLS of the caller applies.';

create or replace function public.lesson_progress_of_kids(p_kids uuid[], p_subject uuid default null)
returns setof public.v_lesson_progress
language sql
stable
set search_path = ''
as $$
  -- The rows of v_lesson_progress for these kids (and this subject), with the same counting rules.
  -- The live lessons and their assessments are read once, under the caller's
  -- policies; each kid's progress and attempts are read by key. A lesson has at most one quiz and
  -- one exam (assessments_lesson_kind_idx), so its attempts are those on the two it shows.
  with live as materialized (
    select su.id as subject_id, su.position as subject_position, s.id as section_id,
      s.position as section_position, l.id as lesson_id, l.title as lesson_title,
      l.position as lesson_position, su.school_year, l.kind,
      x.exam_max_attempts, x.quiz_id, x.exam_id,
      c.lesson_id is not null as completable
    from public.lessons l
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    cross join lateral (
      select max(a.max_attempts) filter (where a.kind = 'exam' and a.published) as exam_max_attempts,
        (array_agg(a.id) filter (where a.kind = 'quiz'))[1] as quiz_id,
        (array_agg(a.id) filter (where a.kind = 'exam'))[1] as exam_id
      from public.assessments a
      where a.lesson_id = l.id
    ) x
    left join public.v_completable_lessons c on c.lesson_id = l.id
    where l.status = 'published' and s.published and su.published
      and (p_subject is null or su.id = p_subject)
  )
  select k.id, live.subject_id, live.subject_position, live.section_id, live.section_position,
    live.lesson_id, live.lesson_title, live.lesson_position,
    coalesce(p.watched_pct, 0)::numeric(5,2), coalesce(p.last_position_s, 0),
    t.quiz_attempts_submitted::integer, t.best_quiz_pct, t.exam_attempts_used::integer,
    live.exam_max_attempts, t.best_exam_pct, p.completed_at,
    greatest(p.updated_at, t.last_attempt_at),
    case
      when p.completed_at is not null then 'completed'
      when coalesce(p.watched_s, 0) > 0 or t.tries > 0 then 'in_progress'
      else 'not_started'
    end,
    live.kind,
    live.completable
  from public.profiles k
  cross join live
  left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = live.lesson_id
  cross join lateral (
    select count(*) as tries,
      count(*) filter (where a.assessment_id = live.quiz_id and a.status = 'submitted') as quiz_attempts_submitted,
      max(round(100 * a.score / a.max_score, 2)) filter (
        where a.assessment_id = live.quiz_id and a.status = 'submitted'
          and a.score is not null and a.max_score > 0) as best_quiz_pct,
      count(*) filter (where a.assessment_id = live.exam_id) as exam_attempts_used,
      max(round(100 * a.score / a.max_score, 2)) filter (
        where a.assessment_id = live.exam_id and a.status = 'submitted'
          and a.score is not null and a.max_score > 0) as best_exam_pct,
      max(coalesce(a.submitted_at, a.started_at)) as last_attempt_at
    from public.attempts a
    where a.kid_id = k.id and a.assessment_id in (live.quiz_id, live.exam_id)
  ) t
  where k.id = any (p_kids) and k.role = 'kid'
$$;

create or replace function public.class_lesson_progress(p_class uuid)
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
    select lp.*
    from public.classes c
    cross join lateral public.lesson_progress_of_kids(
      array(select cm.kid_id from public.class_members cm where cm.class_id = c.id), c.subject_id
    ) lp
    where c.id = p_class
    order by lp.kid_id, lp.section_position, lp.lesson_position, lp.lesson_title, lp.lesson_id;
end;
$$;

create or replace view public.v_section_progress with (security_invoker = true) as
select k.id as kid_id,
  s.id as section_id,
  coalesce(lp.lessons_total, 0::bigint) as lessons_total,
  coalesce(lp.lessons_completed, 0::bigint) as lessons_completed,
  case
    when coalesce(lp.lessons_total, 0::bigint) = 0 then 0::numeric
    else round(100.0 * lp.lessons_completed::numeric / lp.lessons_total::numeric, 2)
  end as completed_pct,
  eb.best_pct as avg_best_exam_pct,
  s.subject_id,
  s.title as section_title,
  s.position as section_position,
  lp.last_activity_at,
  s.book
from public.profiles k
cross join public.sections s
join public.subjects su on su.id = s.subject_id and su.published
left join (
  select v.kid_id,
    u.unit_id,
    count(v.lesson_id) as lessons_total,
    count(v.completed_at) as lessons_completed,
    round(avg(v.best_exam_pct), 2) as avg_best_exam_pct,
    max(v.last_activity_at) as last_activity_at
  from public.v_lesson_progress v
  cross join lateral (
    select v.section_id as unit_id
    union
    select pl.section_id as unit_id from public.lesson_placements pl where pl.lesson_id = v.lesson_id
  ) u
  where v.completable
  group by v.kid_id, u.unit_id
) lp on lp.kid_id = k.id and lp.unit_id = s.id
left join (
  select bk.id as kid_id, b.section_id, b.best_pct
  from public.profiles bk
  cross join lateral public.chapter_exam_bests(array[bk.id]) b
  where bk.role = 'kid'
) eb on eb.kid_id = k.id and eb.section_id = s.id
where k.role = 'kid' and s.published;

create or replace view public.v_subject_progress with (security_invoker = true) as
select k.id as kid_id,
  su.id as subject_id,
  su.slug as subject_slug,
  su.title as subject_title,
  su.position as subject_position,
  coalesce(lp.lessons_total, 0::bigint) as lessons_total,
  coalesce(lp.lessons_completed, 0::bigint) as lessons_completed,
  case
    when coalesce(lp.lessons_total, 0::bigint) = 0 then 0::numeric
    else round(100.0 * lp.lessons_completed::numeric / lp.lessons_total::numeric, 2)
  end as completed_pct,
  (select g.grade_pct from public.chapter_grades(array[k.id], su.id) g(kid_id, grade_pct)) as avg_best_exam_pct,
  lp.last_activity_at
from public.profiles k
cross join public.subjects su
left join (
  select v.kid_id,
    v.subject_id,
    count(v.lesson_id) as lessons_total,
    count(v.completed_at) as lessons_completed,
    max(v.last_activity_at) as last_activity_at
  from public.v_lesson_progress v
  where v.completable
  group by v.kid_id, v.subject_id
) lp on lp.kid_id = k.id and lp.subject_id = su.id
where k.role = 'kid' and su.published
  and exists (
    select 1
    from public.lessons l
    join public.sections s on s.id = l.section_id
    where s.subject_id = su.id and s.published and l.status = 'published'
  );

create or replace function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
returns table (
  kid_id uuid, username text, display_name text, lessons_total integer, lessons_completed integer,
  completed_pct numeric, avg_best_exam_pct numeric, last_activity_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_subject uuid := p_subject;
  v_user uuid := (select auth.uid());
  v_role public.app_role := public.current_app_role();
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
    with candidates as (
      select cm.kid_id as id from public.class_members cm
      where p_class is not null and cm.class_id = p_class
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'kid' and k.id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'parent' and k.parent_id = v_user
      union
      select cm.kid_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where p_class is null and v_role = 'teacher' and c.teacher_id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'admin' and k.role = 'kid'
    ),
    kids as (
      select k.id, k.username, k.display_name
      from candidates cd
      join public.profiles k on k.id = cd.id
      where k.role = 'kid'
        and k.deactivated_at is null
        and public.can_see_kid(k.id)
    ),
    counted as (
      select lp.kid_id,
        count(lp.lesson_id) as n_total,
        count(lp.completed_at) as n_completed,
        max(lp.last_activity_at) as last_at
      from public.lesson_progress_of_kids(array(select kd.id from kids kd), v_subject) lp
      where lp.completable
      group by lp.kid_id
    ),
    grades as (
      select g.kid_id, g.grade_pct
      from public.chapter_grades(array(select kd.id from kids kd), v_subject) g
    )
    select
      kd.id,
      kd.username,
      kd.display_name,
      coalesce(s.n_total, 0)::integer,
      coalesce(s.n_completed, 0)::integer,
      case when coalesce(s.n_total, 0) = 0 then 0::numeric
           else round(100.0 * s.n_completed / s.n_total, 2) end,
      gr.grade_pct,
      s.last_at
    from kids kd
    left join counted s on s.kid_id = kd.id
    left join grades gr on gr.kid_id = kd.id
    order by kd.display_name, kd.username, kd.id;
end;
$$;

create or replace function public.weekly_kid_summary(p_kids uuid[], p_since timestamptz, p_until timestamptz)
returns table (
  kid_id uuid, lessons_total integer, lessons_completed integer, avg_grade_pct numeric,
  lessons_completed_week integer, exam_pcts_week numeric[]
)
language sql
stable
set search_path = ''
as $$
  select
    k.id,
    coalesce(l.total, 0)::integer,
    coalesce(l.completed, 0)::integer,
    g.grade_pct,
    coalesce(l.week, 0)::integer,
    coalesce(e.pcts, '{}'::numeric[])
  from unnest(p_kids) as k(id)
  left join lateral (
    select
      count(*) as total,
      count(lp.completed_at) as completed,
      count(*) filter (where lp.completed_at >= p_since and lp.completed_at < p_until) as week
    from public.v_lesson_progress lp
    where lp.kid_id = k.id and lp.completable
  ) l on true
  left join public.chapter_grades(p_kids) g on g.kid_id = k.id
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
  ) e on true
$$;
