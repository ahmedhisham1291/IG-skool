-- W191, docs/adr/0112: every kid sees every book. The owner (20 Dec 2026): "I need all kids can
-- see all content, the content is divided by the books." Kids are no longer limited to the
-- subjects of their school year; profiles.school_year stays (set by the parent, shown in class
-- lists and reports). Every other rule is unchanged: published flags, strong_session(), the one
-- kid device, can_access_lesson() with the free period and content_open_for(), and the progress
-- and attempt policies (a kid reads their own rows, a parent their kids', a teacher their
-- classes').
--
-- 1. year_allows_subject() answers true for every user, kid or not. A signed-in caller asking about
--    another user still gets false (B-5 of 20261213150100), so the helper tells nothing about
--    other users. year_allows_section() and year_allows_lesson() end in it, so the policies named
--    school_year on subjects, sections, lessons, lesson_videos, assessments and attachments, and
--    can_access_lesson(), follow without being touched.
-- 2. The progress views and lesson_progress_of_kids() stop joining the kid's year: same columns in
--    the same order, so `create or replace` keeps every caller. v_subject_progress also leaves out
--    a subject that has no live lesson, so a year whose course is all drafts (Year 7 today) shows
--    no empty heading.

create or replace function public.year_allows_subject("user" uuid, subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is null or (select auth.uid()) = year_allows_subject."user"
$$;

comment on function public.year_allows_subject(uuid, uuid) is
  'True for every user since W191 (every kid sees every book, adr 0112). A signed-in caller gets an answer about themselves only; false for another user.';


create or replace view public.v_lesson_progress with (security_invoker = true) as
WITH live AS (
         SELECT su.id AS subject_id,
            su."position" AS subject_position,
            s.id AS section_id,
            s."position" AS section_position,
            l.id AS lesson_id,
            l.title AS lesson_title,
            l."position" AS lesson_position,
            su.school_year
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
        END AS status
   FROM ((((profiles k
     CROSS JOIN live)
     LEFT JOIN lesson_progress p ON (((p.kid_id = k.id) AND (p.lesson_id = live.lesson_id))))
     LEFT JOIN tries t ON (((t.kid_id = k.id) AND (t.lesson_id = live.lesson_id))))
     LEFT JOIN assessments e ON (((e.lesson_id = live.lesson_id) AND (e.kind = 'exam'::assessment_kind) AND e.published)))
  WHERE (k.role = 'kid'::app_role);

comment on view public.v_lesson_progress is
  'Per kid and live lesson of any year (W191): video progress, best submitted quiz and exam percentages, exam attempts used, completion. RLS of the caller applies.';


create or replace view public.v_section_progress with (security_invoker = true) as
SELECT k.id AS kid_id,
    s.id AS section_id,
    COALESCE(lp.lessons_total, (0)::bigint) AS lessons_total,
    COALESCE(lp.lessons_completed, (0)::bigint) AS lessons_completed,
        CASE
            WHEN (COALESCE(lp.lessons_total, (0)::bigint) = 0) THEN (0)::numeric
            ELSE round(((100.0 * (lp.lessons_completed)::numeric) / (lp.lessons_total)::numeric), 2)
        END AS completed_pct,
    lp.avg_best_exam_pct,
    s.subject_id,
    s.title AS section_title,
    s."position" AS section_position,
    lp.last_activity_at,
    s.book
   FROM (((profiles k
     CROSS JOIN sections s)
     JOIN subjects su ON (((su.id = s.subject_id) AND su.published)))
     LEFT JOIN ( SELECT v.kid_id,
            u.unit_id,
            count(v.lesson_id) AS lessons_total,
            count(v.completed_at) AS lessons_completed,
            round(avg(v.best_exam_pct), 2) AS avg_best_exam_pct,
            max(v.last_activity_at) AS last_activity_at
           FROM (v_lesson_progress v
             CROSS JOIN LATERAL ( SELECT v.section_id AS unit_id
                UNION
                 SELECT pl.section_id AS unit_id
                   FROM lesson_placements pl
                  WHERE (pl.lesson_id = v.lesson_id)) u)
          WHERE lesson_completable(v.lesson_id)
          GROUP BY v.kid_id, u.unit_id) lp ON (((lp.kid_id = k.id) AND (lp.unit_id = s.id))))
  WHERE ((k.role = 'kid'::app_role) AND s.published);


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
    round(avg(lp.best_exam_pct), 2) AS avg_best_exam_pct,
    max(lp.last_activity_at) AS last_activity_at
   FROM ((profiles k
     CROSS JOIN subjects su)
     LEFT JOIN v_lesson_progress lp ON (((lp.kid_id = k.id) AND (lp.subject_id = su.id) AND lesson_completable(lp.lesson_id))))
  WHERE ((k.role = 'kid'::app_role) AND su.published AND (EXISTS ( SELECT 1
           FROM (lessons l
             JOIN sections s ON ((s.id = l.section_id)))
          WHERE ((s.subject_id = su.id) AND s.published AND (l.status = 'published'::lesson_status)))))
  GROUP BY k.id, su.id, su.slug, su.title, su."position";

comment on view public.v_subject_progress is
  'Per kid and published subject of any year that has a live lesson (W191): live lessons, completed lessons, average of the best exam percentages. RLS of the caller applies.';


create or replace view public.v_unit_test_progress with (security_invoker = true) as
WITH tests AS (
         SELECT a.id AS assessment_id,
            a.title,
            a.time_limit_s,
            a.max_attempts,
            s.id AS section_id,
            s."position" AS section_position,
            su.id AS subject_id,
            su."position" AS subject_position,
            su.school_year
           FROM ((assessments a
             JOIN sections s ON ((s.id = a.section_id)))
             JOIN subjects su ON ((su.id = s.subject_id)))
          WHERE ((a.kind = 'exam'::assessment_kind) AND (a.lesson_id IS NULL) AND a.published AND s.published AND su.published)
        ), tries AS (
         SELECT t.kid_id,
            t.assessment_id,
            count(*) AS attempts_used,
            max(round((((100)::numeric * t.score) / t.max_score), 2)) FILTER (WHERE ((t.status = 'submitted'::attempt_status) AND (t.score IS NOT NULL) AND (t.max_score > (0)::numeric))) AS best_pct,
            bool_or((t.status = 'in_progress'::attempt_status)) AS in_progress,
            max(COALESCE(t.submitted_at, t.started_at)) AS last_attempt_at
           FROM attempts t
          GROUP BY t.kid_id, t.assessment_id
        )
 SELECT k.id AS kid_id,
    tests.subject_id,
    tests.subject_position,
    tests.section_id,
    tests.section_position,
    tests.assessment_id,
    tests.title,
    tests.time_limit_s,
    tests.max_attempts,
    (COALESCE(tr.attempts_used, (0)::bigint))::integer AS attempts_used,
    tr.best_pct,
    tr.last_attempt_at,
        CASE
            WHEN COALESCE(tr.in_progress, false) THEN 'in_progress'::text
            WHEN (tr.best_pct IS NOT NULL) THEN 'done'::text
            WHEN (tr.attempts_used IS NOT NULL) THEN 'tried'::text
            ELSE 'not_started'::text
        END AS status,
    lc.lessons_done,
    lc.lessons_total,
    (lc.lessons_done < lc.lessons_total) AS locked
   FROM (((profiles k
     CROSS JOIN tests)
     LEFT JOIN tries tr ON (((tr.kid_id = k.id) AND (tr.assessment_id = tests.assessment_id))))
     CROSS JOIN LATERAL ( SELECT (count(*))::integer AS lessons_total,
            (count(*) FILTER (WHERE (p.completed_at IS NOT NULL)))::integer AS lessons_done
           FROM ((((( SELECT l_1.id AS lesson_id
                   FROM lessons l_1
                  WHERE (l_1.section_id = tests.section_id)
                UNION
                 SELECT pl.lesson_id
                   FROM lesson_placements pl
                  WHERE (pl.section_id = tests.section_id)) u
             JOIN lessons l ON ((l.id = u.lesson_id)))
             JOIN sections hs ON ((hs.id = l.section_id)))
             JOIN subjects hsu ON ((hsu.id = hs.subject_id)))
             LEFT JOIN lesson_progress p ON (((p.lesson_id = l.id) AND (p.kid_id = k.id))))
          WHERE ((l.status = 'published'::lesson_status) AND hs.published AND hsu.published AND lesson_completable(l.id))) lc)
  WHERE (k.role = 'kid'::app_role);

comment on view public.v_unit_test_progress is
  'Each published unit test (a section exam) of any year (W191) with the kid''s attempts used, best percentage, status (W66c), and the lessons shown in the unit done (its own and the ones placed in it, W181); locked until all are done (W81), counting only live lessons (published, in a published home unit and subject) that can be completed (lesson_completable). RLS of the caller applies.';


CREATE OR REPLACE FUNCTION public.lesson_progress_of_kids(p_kids uuid[], p_subject uuid DEFAULT NULL::uuid)
 RETURNS SETOF v_lesson_progress
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  -- The rows of v_lesson_progress for these kids (and this subject), with the same counting rules.
  -- The live lessons and their assessments are read once, under the caller's
  -- policies; each kid's progress and attempts are read by key. A lesson has at most one quiz and
  -- one exam (assessments_lesson_kind_idx), so its attempts are those on the two it shows.
  with live as materialized (
    select su.id as subject_id, su.position as subject_position, s.id as section_id,
      s.position as section_position, l.id as lesson_id, l.title as lesson_title,
      l.position as lesson_position, su.school_year,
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
    end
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
$function$;
