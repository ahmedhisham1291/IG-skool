-- Review of 14 Dec night (docs/adr/0078):
--
-- 1. The unit test lock counts the lessons the rest of the app counts. v_unit_test_progress
--    counted every published lesson of the section, but a lesson with no ready video and no
--    published exam can never complete (lesson_completable(), completeIfDone), so one such lesson
--    kept the test locked for good while the section header read "4 of 4 lessons done". The `lc`
--    lateral now counts only lessons for which lesson_completable() is true, as v_section_progress
--    does. Same columns, same order: create or replace keeps every caller.
--
-- 2. One published end-of-unit test per unit (docs/adr/0067). A partial unique index on the section
--    of published section exams. The panel allowed a second one, so a database may hold two
--    published already: before the index is built, every published section exam but one per
--    section is set back to draft (the one kept has the most attempts, then the oldest). Nothing
--    is deleted; attempts stay.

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
    and public.lesson_completable(l.id)
) lc
where k.role = 'kid';
comment on view public.v_unit_test_progress is
  'Each published unit test (a section exam) of a kid''s year with the kid''s attempts used, best percentage, status (W66c), and the lessons of the unit done; locked until all are done (W81), counting only lessons that can be completed (lesson_completable). RLS of the caller applies.';

with ranked as (
  select a.id, row_number() over (
    partition by a.section_id
    order by (select count(*) from public.attempts t where t.assessment_id = a.id) desc,
      a.created_at, a.id
  ) as n
  from public.assessments a
  where a.kind = 'exam' and a.section_id is not null and a.published
)
update public.assessments a set published = false
from ranked r
where r.id = a.id and r.n > 1;
-- The deferred trigger assessments_key_revealed queues an event for each row updated above, and
-- an index cannot be built on a table with pending trigger events: run them now.
set constraints all immediate;

create unique index assessments_one_unit_test_idx on public.assessments (section_id)
  where kind = 'exam' and section_id is not null and published;
comment on index public.assessments_one_unit_test_idx is
  'One published end-of-unit test per section (docs/adr/0067, 0078).';
