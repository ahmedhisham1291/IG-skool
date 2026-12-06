-- W02 grade and progress views. security_invoker: the caller's RLS applies to every row.

-- Best quiz percentage (any attempt with a score) and best exam percentage (submitted
-- exams only) per kid and lesson, with the lesson's completion time.
create view public.v_lesson_grades
with (security_invoker = true)
as
with best as (
  select
    a.kid_id,
    s.lesson_id,
    max(round(100 * a.score / a.max_score, 2)) filter (where s.kind = 'quiz') as best_quiz_pct,
    max(round(100 * a.score / a.max_score, 2)) filter (where s.kind = 'exam' and a.status = 'submitted') as best_exam_pct
  from public.attempts a
  join public.assessments s on s.id = a.assessment_id
  where s.lesson_id is not null and a.score is not null and a.max_score > 0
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

-- Per kid and published section: published lessons, completed lessons, and the
-- average of the best exam percentages of the lessons that have one.
create view public.v_section_progress
with (security_invoker = true)
as
select
  k.id as kid_id,
  s.id as section_id,
  count(l.id) as lessons_total,
  count(p.completed_at) as lessons_completed,
  case when count(l.id) = 0 then 0::numeric
       else round(100.0 * count(p.completed_at) / count(l.id), 2) end as completed_pct,
  round(avg(g.best_exam_pct), 2) as avg_best_exam_pct
from public.profiles k
cross join public.sections s
left join public.lessons l on l.section_id = s.id and l.status = 'published'
left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = l.id
left join public.v_lesson_grades g on g.kid_id = k.id and g.lesson_id = l.id
where k.role = 'kid' and s.published
group by k.id, s.id;

revoke all on public.v_lesson_grades, public.v_section_progress from anon, authenticated;
grant select on public.v_lesson_grades, public.v_section_progress to authenticated;
