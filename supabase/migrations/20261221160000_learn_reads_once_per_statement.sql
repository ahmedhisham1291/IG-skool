-- Review 21 Dec morning (F-1, F-3, F-5; docs/adr/0111, 0112 and 0117, addenda of 21 Dec): the
-- reads behind the kid's Learn page compute the same answers with less work. No caller gets a
-- different column, type, row or order.
--
-- 1. F-1. v_lesson_progress read the quiz and exam tries through one aggregate over every attempt,
--    grouped by kid and lesson. Inside v_section_progress and v_subject_progress the planner could
--    put that aggregate on the inner side of a nested loop and compute it again for every lesson
--    row: a kid with about 2,000 quiz attempts made kid_subject_progress run for 25 s on a local
--    database, and the hosted one stops a statement at 8 s. The view is now written as
--    lesson_progress_of_kids() already was (adr 0111): each live lesson's quiz and exam are found
--    once per lesson, and the tries are a lateral aggregate per kid and lesson over attempts by
--    attempts_kid_idx, which no plan can compute once per lesson row for all kids. Every reader of
--    the view follows: kid_lesson_progress, kid_section_progress, kid_subject_progress,
--    class_lesson_progress, weekly_kid_summary and the two views on it.
-- 2. F-3. lesson_completable() ran the policies of lessons, lesson_videos and assessments again on
--    every call, about 1 ms as a kid, and the views called it once per lesson row. The rule now
--    lives in one security-invoker view, v_completable_lessons (the ids of the one-topic lessons
--    with a ready video or a published quiz that the caller can read), and lesson_completable()
--    asks that view about one id. It keeps its name, arguments, grants and invoker rights, so a
--    kid still gets false for a draft or hidden lesson. v_section_progress, v_subject_progress,
--    v_unit_test_progress, kids_progress_summary() and weekly_kid_summary() join the view, so the
--    policies run once per statement. v_section_progress also read chapter_exam_best_pct() once
--    per unit, and each call computed all of the kid's chapter bests: it now joins
--    chapter_exam_bests() once per kid, still the one rule of the chapter grade.
-- 3. F-5. kid_lesson_placements() built the whole v_lesson_progress of the kid to keep the
--    placements of lessons the caller can see. It now asks only what made a lesson appear in that
--    view: the kid's profile row and the lesson, its home unit and its subject, live and readable
--    under the caller's policies.
-- 4. The comment of lesson_completable() said "published exam"; it reads a published quiz.

create view public.v_completable_lessons with (security_invoker = true) as
select l.id as lesson_id
from public.lessons l
where l.kind = 'lesson'
  and (
    exists (
      select 1 from public.lesson_videos v
      where v.lesson_id = l.id and v.status = 'ready' and coalesce(v.duration_s, 0) > 0
    )
    or exists (
      select 1 from public.assessments a
      where a.lesson_id = l.id and a.kind = 'quiz' and a.published
    )
  );

comment on view public.v_completable_lessons is
  'The one rule of a completable lesson (adr 0112, 0117): the ids of the one-topic lessons with a ready video or a published quiz, the parts completion needs (completeIfDone). Security invoker: the caller''s RLS applies. lesson_completable() and the progress views read it.';

revoke all on public.v_completable_lessons from anon, authenticated;
grant select on public.v_completable_lessons to authenticated;
grant all on public.v_completable_lessons to service_role;

-- PL/pgSQL keeps the query's plan for the session, which makes the remaining per-row caller, the
-- computed field lessons.completable, cheaper than a SQL body (about 0.30 s against 0.40 s for 327
-- lessons as a kid, locally, and 0.34 s before this migration); the answer is the same.
create or replace function public.lesson_completable(p_lesson uuid)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
begin
  return exists (select 1 from public.v_completable_lessons c where c.lesson_id = p_lesson);
end;
$$;

comment on function public.lesson_completable(uuid) is
  'True when the lesson has a ready video or a published quiz, the parts completion needs (completeIfDone); the rule is v_completable_lessons. Security invoker: the caller''s RLS applies.';

create or replace view public.v_lesson_progress with (security_invoker = true) as
with live as (
  select su.id as subject_id, su.position as subject_position, s.id as section_id,
    s.position as section_position, l.id as lesson_id, l.title as lesson_title,
    l.position as lesson_position, su.school_year, l.kind,
    x.exam_max_attempts, x.quiz_id, x.exam_id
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
  live.kind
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
  join public.v_completable_lessons c on c.lesson_id = v.lesson_id
  cross join lateral (
    select v.section_id as unit_id
    union
    select pl.section_id as unit_id from public.lesson_placements pl where pl.lesson_id = v.lesson_id
  ) u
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
  join public.v_completable_lessons c on c.lesson_id = v.lesson_id
  group by v.kid_id, v.subject_id
) lp on lp.kid_id = k.id and lp.subject_id = su.id
where k.role = 'kid' and su.published
  and exists (
    select 1
    from public.lessons l
    join public.sections s on s.id = l.section_id
    where s.subject_id = su.id and s.published and l.status = 'published'
  );

create or replace view public.v_unit_test_progress with (security_invoker = true) as
with tests as (
  select a.id as assessment_id, a.title, a.time_limit_s, a.max_attempts,
    s.id as section_id, s.position as section_position,
    su.id as subject_id, su.position as subject_position, su.school_year
  from public.assessments a
  join public.sections s on s.id = a.section_id
  join public.subjects su on su.id = s.subject_id
  where a.kind = 'exam' and a.lesson_id is null and a.published and s.published and su.published
), tries as (
  select t.kid_id, t.assessment_id,
    count(*) as attempts_used,
    max(round(100::numeric * t.score / t.max_score, 2)) filter (
      where t.status = 'submitted' and t.score is not null and t.max_score > 0
    ) as best_pct,
    bool_or(t.status = 'in_progress') as in_progress,
    max(coalesce(t.submitted_at, t.started_at)) as last_attempt_at
  from public.attempts t
  group by t.kid_id, t.assessment_id
)
select k.id as kid_id,
  tests.subject_id,
  tests.subject_position,
  tests.section_id,
  tests.section_position,
  tests.assessment_id,
  tests.title,
  tests.time_limit_s,
  tests.max_attempts,
  coalesce(tr.attempts_used, 0::bigint)::integer as attempts_used,
  tr.best_pct,
  tr.last_attempt_at,
  case
    when coalesce(tr.in_progress, false) then 'in_progress'::text
    when tr.best_pct is not null then 'done'::text
    when tr.attempts_used is not null then 'tried'::text
    else 'not_started'::text
  end as status,
  lc.lessons_done,
  lc.lessons_total,
  lc.lessons_done < lc.lessons_total as locked
from public.profiles k
cross join tests
left join tries tr on tr.kid_id = k.id and tr.assessment_id = tests.assessment_id
cross join lateral (
  select count(*)::integer as lessons_total,
    count(*) filter (where p.completed_at is not null)::integer as lessons_done
  from (
    select l_1.id as lesson_id from public.lessons l_1 where l_1.section_id = tests.section_id
    union
    select pl.lesson_id from public.lesson_placements pl where pl.section_id = tests.section_id
  ) u
  join public.lessons l on l.id = u.lesson_id
  join public.sections hs on hs.id = l.section_id
  join public.subjects hsu on hsu.id = hs.subject_id
  join public.v_completable_lessons c on c.lesson_id = l.id
  left join public.lesson_progress p on p.lesson_id = l.id and p.kid_id = k.id
  where l.status = 'published' and hs.published and hsu.published
) lc
where k.role = 'kid';

create or replace function public.kid_lesson_placements(p_kid uuid)
returns table (lesson_id uuid, section_id uuid, "position" integer)
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  -- A placement is listed when its lesson has a row of v_lesson_progress for the kid: the kid's
  -- profile and the live lesson (its home unit and subject published) readable by the caller.
  return query
    select p.lesson_id, p.section_id, p.position
    from public.lesson_placements p
    join public.sections s on s.id = p.section_id and s.published
    where exists (select 1 from public.profiles k where k.id = p_kid and k.role = 'kid')
      and exists (
        select 1
        from public.lessons l
        join public.sections hs on hs.id = l.section_id
        join public.subjects su on su.id = hs.subject_id
        where l.id = p.lesson_id and l.status = 'published' and hs.published and su.published
      )
    order by s.position, p.position, p.lesson_id;
end;
$$;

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
    rows as (
      select lp.kid_id, lp.lesson_id, lp.completed_at, lp.last_activity_at
      from public.lesson_progress_of_kids(array(select kd.id from kids kd), v_subject) lp
    ),
    lessons as materialized (
      select distinct rw.lesson_id from rows rw
    ),
    completable as materialized (
      select ls.lesson_id from lessons ls join public.v_completable_lessons c on c.lesson_id = ls.lesson_id
    ),
    counted as (
      select rw.kid_id,
        count(rw.lesson_id) as n_total,
        count(rw.completed_at) as n_completed,
        max(rw.last_activity_at) as last_at
      from rows rw
      join completable cp on cp.lesson_id = rw.lesson_id
      group by rw.kid_id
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
    join public.v_completable_lessons c on c.lesson_id = lp.lesson_id
    where lp.kid_id = k.id
  ) l on true
  left join public.chapter_grades(p_kids) g on g.kid_id = k.id
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
  ) e on true
$$;
