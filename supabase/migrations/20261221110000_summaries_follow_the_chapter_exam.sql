-- Review 20 Dec night (S-1, E-14, D-28, E-16; docs/adr/0112, addendum of 21 Dec): the figures
-- that W192 left on the old per-lesson exam, which no one-topic lesson has any more.
--
-- 1. The chapter grade is written once. chapter_exam_bests(kids) is a kid's best percentage on
--    each chapter's exam (a submitted attempt of a published section exam, as
--    v_unit_test_progress), read kid by kid through the attempts' kid index. chapter_grades(kids,
--    subject) is the average of those bests over the published sections of published subjects in
--    scope (the subject when one is given), null while no chapter exam was handed in.
--    chapter_exam_best_pct() and v_subject_progress read through them, with the same answers as
--    before except that a draft chapter exam no longer counts for the callers who can read it.
-- 2. kids_progress_summary().avg_best_exam_pct, weekly_kid_summary().avg_grade_pct and the exam
--    figures of admin_section_usage() and admin_usage_summary() now read the chapter exams.
--    admin_section_usage().lessons_live counts one-topic lessons only (a recap item is never
--    counted). Names, arguments and returned columns are unchanged.
-- 3. v_lesson_progress gets the lesson's kind as its last column, and lesson_progress_of_kids()
--    returns it, so a screen can tell a recap item from a lesson. Every other column stays where
--    it is.
-- 4. admin_question_misses() names a chapter exam in "where used" (its book, its title).

create function public.chapter_exam_bests(p_kids uuid[])
returns table (kid_id uuid, section_id uuid, best_pct numeric)
language sql
stable
set search_path = ''
as $$
  -- The one rule of the chapter grade: the best submitted attempt of a published section exam
  -- (not a lesson's), per kid and section, as v_unit_test_progress.best_pct. Runs as the caller, so
  -- the policies decide. As in lesson_progress_of_kids() (adr 0111), the exams are read once and
  -- each kid's attempts by key (attempts_kid_idx), so a parent's or a class's read never touches
  -- another family's attempts, whatever the statistics say.
  with exams as materialized (
    select a.id, a.section_id
    from public.assessments a
    where a.section_id is not null and a.lesson_id is null and a.kind = 'exam' and a.published
  )
  select k.id, b.section_id, b.best_pct
  from (select distinct u.id from unnest(p_kids) as u(id)) k
  cross join lateral (
    select e.section_id, max(round(100 * t.score / t.max_score, 2)) as best_pct
    from public.attempts t
    join exams e on e.id = t.assessment_id
    where t.kid_id = k.id
      and t.status = 'submitted' and t.score is not null and t.max_score > 0
    group by e.section_id
  ) b
$$;
revoke all on function public.chapter_exam_bests(uuid[]) from public, anon;
grant execute on function public.chapter_exam_bests(uuid[]) to authenticated, service_role;
comment on function public.chapter_exam_bests(uuid[]) is
  'Each listed kid''s best submitted percentage on each published chapter exam (a section exam), the exams read once and each kid''s attempts by key; the caller''s policies apply (adr 0112).';

create function public.chapter_grades(p_kids uuid[], p_subject uuid default null)
returns table (kid_id uuid, grade_pct numeric)
language sql
stable
set search_path = ''
as $$
  select b.kid_id, round(avg(b.best_pct), 2)
  from public.chapter_exam_bests(p_kids) b
  join public.sections s on s.id = b.section_id and s.published
  join public.subjects su on su.id = s.subject_id and su.published
  where p_subject is null or su.id = p_subject
  group by b.kid_id
$$;
revoke all on function public.chapter_grades(uuid[], uuid) from public, anon;
grant execute on function public.chapter_grades(uuid[], uuid) to authenticated, service_role;
comment on function public.chapter_grades(uuid[], uuid) is
  'Each listed kid''s grade: the average of their best chapter exam percentages over the published sections of published subjects (of one subject when given); no row before a chapter exam is handed in (adr 0112).';

create or replace function public.chapter_exam_best_pct(p_kid uuid, p_section uuid)
returns numeric
language sql
stable
set search_path = ''
as $$
  select b.best_pct from public.chapter_exam_bests(array[p_kid]) b where b.section_id = p_section
$$;

create or replace view public.v_subject_progress with (security_invoker = true) as
SELECT k.id AS kid_id,
    su.id AS subject_id,
    su.slug AS subject_slug,
    su.title AS subject_title,
    su."position" AS subject_position,
    count(lp.lesson_id) AS lessons_total,
    count(lp.completed_at) AS lessons_completed,
        CASE
            WHEN (count(lp.lesson_id) = 0) THEN (0)::numeric
            ELSE round(((100.0 * (count(lp.completed_at))::numeric) / (count(lp.lesson_id))::numeric), 2)
        END AS completed_pct,
    ( SELECT g.grade_pct
           FROM public.chapter_grades(ARRAY[k.id], su.id) g) AS avg_best_exam_pct,
    max(lp.last_activity_at) AS last_activity_at
   FROM ((profiles k
     CROSS JOIN subjects su)
     LEFT JOIN v_lesson_progress lp ON (((lp.kid_id = k.id) AND (lp.subject_id = su.id) AND lesson_completable(lp.lesson_id))))
  WHERE ((k.role = 'kid'::app_role) AND su.published AND (EXISTS ( SELECT 1
           FROM (lessons l
             JOIN sections s ON ((s.id = l.section_id)))
          WHERE ((s.subject_id = su.id) AND s.published AND (l.status = 'published'::lesson_status)))))
  GROUP BY k.id, su.id, su.slug, su.title, su."position";

create or replace view public.v_lesson_progress with (security_invoker = true) as
WITH live AS (
         SELECT su.id AS subject_id,
            su."position" AS subject_position,
            s.id AS section_id,
            s."position" AS section_position,
            l.id AS lesson_id,
            l.title AS lesson_title,
            l."position" AS lesson_position,
            su.school_year,
            l.kind
           FROM ((lessons l
             JOIN sections s ON ((s.id = l.section_id)))
             JOIN subjects su ON ((su.id = s.subject_id)))
          WHERE ((l.status = 'published'::lesson_status) AND s.published AND su.published)
        ), tries AS (
         SELECT a.kid_id,
            s.lesson_id,
            count(*) FILTER (WHERE ((s.kind = 'quiz'::assessment_kind) AND (a.status = 'submitted'::attempt_status))) AS quiz_attempts_submitted,
            max(round((((100)::numeric * a.score) / a.max_score), 2)) FILTER (WHERE ((s.kind = 'quiz'::assessment_kind) AND (a.status = 'submitted'::attempt_status) AND (a.score IS NOT NULL) AND (a.max_score > (0)::numeric))) AS best_quiz_pct,
            count(*) FILTER (WHERE (s.kind = 'exam'::assessment_kind)) AS exam_attempts_used,
            max(round((((100)::numeric * a.score) / a.max_score), 2)) FILTER (WHERE ((s.kind = 'exam'::assessment_kind) AND (a.status = 'submitted'::attempt_status) AND (a.score IS NOT NULL) AND (a.max_score > (0)::numeric))) AS best_exam_pct,
            max(COALESCE(a.submitted_at, a.started_at)) AS last_attempt_at
           FROM (attempts a
             JOIN assessments s ON ((s.id = a.assessment_id)))
          WHERE (s.lesson_id IS NOT NULL)
          GROUP BY a.kid_id, s.lesson_id
        )
 SELECT k.id AS kid_id,
    live.subject_id,
    live.subject_position,
    live.section_id,
    live.section_position,
    live.lesson_id,
    live.lesson_title,
    live.lesson_position,
    (COALESCE(p.watched_pct, (0)::numeric))::numeric(5,2) AS watched_pct,
    COALESCE(p.last_position_s, 0) AS last_position_s,
    (COALESCE(t.quiz_attempts_submitted, (0)::bigint))::integer AS quiz_attempts_submitted,
    t.best_quiz_pct,
    (COALESCE(t.exam_attempts_used, (0)::bigint))::integer AS exam_attempts_used,
    e.max_attempts AS exam_max_attempts,
    t.best_exam_pct,
    p.completed_at,
    GREATEST(p.updated_at, t.last_attempt_at) AS last_activity_at,
        CASE
            WHEN (p.completed_at IS NOT NULL) THEN 'completed'::text
            WHEN ((COALESCE(p.watched_s, 0) > 0) OR (t.lesson_id IS NOT NULL)) THEN 'in_progress'::text
            ELSE 'not_started'::text
        END AS status,
    live.kind
   FROM ((((profiles k
     CROSS JOIN live)
     LEFT JOIN lesson_progress p ON (((p.kid_id = k.id) AND (p.lesson_id = live.lesson_id))))
     LEFT JOIN tries t ON (((t.kid_id = k.id) AND (t.lesson_id = live.lesson_id))))
     LEFT JOIN assessments e ON (((e.lesson_id = live.lesson_id) AND (e.kind = 'exam'::assessment_kind) AND e.published)))
  WHERE (k.role = 'kid'::app_role);

comment on view public.v_lesson_progress is
  'Per kid and live lesson of any year (W191): video progress, best submitted quiz and exam percentages, exam attempts used, completion, and the lesson''s kind (a recap item is never counted, adr 0112). RLS of the caller applies.';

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
    live.kind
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

create or replace function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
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
      select ls.lesson_id from lessons ls where public.lesson_completable(ls.lesson_id)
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
  kid_id uuid,
  lessons_total integer,
  lessons_completed integer,
  avg_grade_pct numeric,
  lessons_completed_week integer,
  exam_pcts_week numeric[]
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
    where lp.kid_id = k.id and public.lesson_completable(lp.lesson_id)
  ) l on true
  left join public.chapter_grades(p_kids) g on g.kid_id = k.id
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
  ) e on true
$$;

create or replace function public.admin_section_usage()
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
    left join public.lessons l on l.section_id = s.id and l.status = 'published' and l.kind = 'lesson'
    where s.published
  ),
  shelf as (
    select lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position,
      count(distinct lv.lesson_id) as lessons_live
    from live lv
    group by lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position
  ),
  progress as (
    select lv.section_id,
      count(distinct lp.kid_id) filter (where lp.watched_s > 0 or lp.completed_at is not null)
        as kids_started,
      count(lp.completed_at) as lessons_completed
    from live lv
    join public.lesson_progress lp on lp.lesson_id = lv.lesson_id
    join kids on kids.id = lp.kid_id
    group by lv.section_id
  ),
  exams as (
    select b.section_id, round(avg(b.best_pct), 1) as avg_exam_pct
    from public.chapter_exam_bests(array(select kids.id from kids)) b
    group by b.section_id
  )
  select
    sh.subject_id,
    sh.subject_title,
    sh.section_id,
    sh.section_title,
    sh.lessons_live,
    coalesce(p.kids_started, 0),
    coalesce(p.lessons_completed, 0),
    e.avg_exam_pct
  from shelf sh
  left join progress p on p.section_id = sh.section_id
  left join exams e on e.section_id = sh.section_id
  order by sh.subject_position, sh.subject_title, sh.section_position, sh.section_title;
end;
$$;

create or replace function public.admin_usage_summary()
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
    select b.best_pct as pct
    from public.chapter_exam_bests(array(select kids.id from kids)) b
    join public.sections s on s.id = b.section_id and s.published
    join public.subjects su on su.id = s.subject_id and su.published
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
    (select round(avg(b.pct), 1) from best b);
end;
$$;

create or replace function public.admin_question_misses(p_limit integer default 20)
returns table (
  question_id uuid,
  stem_md text,
  type text,
  where_used text,
  answers bigint,
  wrong bigint,
  wrong_pct numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with marked as (
    select aa.question_id, aa.is_correct
    from public.attempt_answers aa
    join public.attempts a on a.id = aa.attempt_id
    join public.profiles k on k.id = a.kid_id and k.role = 'kid' and k.deactivated_at is null
    where aa.is_correct is not null
  ),
  counts as (
    select m.question_id, count(*) as answers, count(*) filter (where not m.is_correct) as wrong
    from marked m
    group by m.question_id
  ),
  places as (
    -- A lesson's quiz or exam by the lesson's title; a chapter exam by its book and title.
    select aq.question_id,
      case
        when l.id is not null then l.title || ' (' || s.kind || ')'
        else coalesce(c.book || ' › ', '') || c.title || ' (chapter exam)'
      end as place
    from public.assessment_questions aq
    join public.assessments s on s.id = aq.assessment_id
    left join public.lessons l on l.id = s.lesson_id
    left join public.sections c on c.id = s.section_id and s.lesson_id is null and s.kind = 'exam'
    where l.id is not null or c.id is not null
  ),
  used as (
    select p.question_id, string_agg(distinct p.place, ', ' order by p.place) as where_used
    from places p
    group by p.question_id
  )
  select c.question_id, q.stem_md, q.type::text, coalesce(u.where_used, ''), c.answers, c.wrong,
    round(100.0 * c.wrong / c.answers, 1)
  from counts c
  join public.questions q on q.id = c.question_id
  left join used u on u.question_id = c.question_id
  where c.wrong > 0
  order by c.wrong desc, round(100.0 * c.wrong / c.answers, 1) desc, c.question_id
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
end;
$$;
