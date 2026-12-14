-- W81 (docs/adr/0070): an end-of-unit test stays locked for a kid until the kid has completed every
-- published lesson of its section (lesson_progress.completed_at set). v_unit_test_progress gains
-- lessons_done, lessons_total and locked, appended so the view keeps its columns; the phone app
-- reads them through kid_unit_test_progress(), and start-attempt reads `locked` with the service
-- role, so the rule is written once, here. A section with no published lesson is not locked.

create or replace view public.v_unit_test_progress with (security_invoker = true) as
with tests as (
  select a.id as assessment_id, a.title, a.time_limit_s, a.max_attempts,
    s.id as section_id, s.position as section_position, su.id as subject_id,
    su.position as subject_position, su.school_year
  from public.assessments a
  join public.sections s on s.id = a.section_id
  join public.subjects su on su.id = s.subject_id
  where a.kind = 'exam' and a.lesson_id is null and a.published and s.published and su.published
), tries as (
  select t.kid_id, t.assessment_id,
    count(*) as attempts_used,
    max(round(100 * t.score / t.max_score, 2)) filter (
      where t.status = 'submitted' and t.score is not null and t.max_score > 0) as best_pct,
    bool_or(t.status = 'in_progress') as in_progress,
    max(coalesce(t.submitted_at, t.started_at)) as last_attempt_at
  from public.attempts t
  group by t.kid_id, t.assessment_id
)
select k.id as kid_id, tests.subject_id, tests.subject_position, tests.section_id,
  tests.section_position, tests.assessment_id, tests.title, tests.time_limit_s, tests.max_attempts,
  coalesce(tr.attempts_used, 0)::integer as attempts_used, tr.best_pct, tr.last_attempt_at,
  case
    when coalesce(tr.in_progress, false) then 'in_progress'
    when tr.best_pct is not null then 'done'
    when tr.attempts_used is not null then 'tried'
    else 'not_started'
  end as status,
  lc.lessons_done, lc.lessons_total, lc.lessons_done < lc.lessons_total as locked
from public.profiles k
join tests on tests.school_year = k.school_year
left join tries tr on tr.kid_id = k.id and tr.assessment_id = tests.assessment_id
cross join lateral (
  select count(*)::integer as lessons_total,
    (count(*) filter (where p.completed_at is not null))::integer as lessons_done
  from public.lessons l
  left join public.lesson_progress p on p.lesson_id = l.id and p.kid_id = k.id
  where l.section_id = tests.section_id and l.status = 'published'
) lc
where k.role = 'kid';
comment on view public.v_unit_test_progress is
  'Each published unit test (a section exam) of a kid''s year with the kid''s attempts used, best percentage, status (W66c), and the lessons of the unit done; locked until all are done (W81). RLS of the caller applies.';
