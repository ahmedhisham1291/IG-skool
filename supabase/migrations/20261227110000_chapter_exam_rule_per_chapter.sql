-- P-20 (docs/adr/0137, addendum): asking whether one chapter's exam is shown read every lesson of the
-- catalogue, and the progress reads ask it for every chapter, some of them once per subject. The rule
-- stays as it was; only what it reads changes: one chapter's answer touches that chapter's lessons.

-- PL/pgSQL keeps the plan for the session, and `rows` says how many lessons a chapter has.
create or replace function public.section_lesson_ids(p_section uuid)
returns setof uuid
language plpgsql
stable
security definer
rows 20
set search_path = ''
as $$
begin
  return query
    select l.id from public.lessons l where l.section_id = p_section
    union
    select lp.lesson_id from public.lesson_placements lp where lp.section_id = p_section;
end;
$$;

-- No join to lessons: the planner may turn a join into a scan of the whole table that asks
-- lesson_is_published() of every row. A lookup per lesson of the chapter leaves it no such choice.
create or replace function public.section_exam_is_live(p_section uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.section_is_published(p_section)
    and (not public.complete_lessons_only() or coalesce((
      select bool_and(public.lesson_is_complete(x.id))
      from public.section_lesson_ids(p_section) as x(id)
      where (select l.kind from public.lessons l where l.id = x.id) <> 'recap'
        and public.lesson_is_published(x.id)
    ), false));
end;
$$;

create or replace function public.chapter_exam_bests(p_kids uuid[])
returns table (kid_id uuid, section_id uuid, best_pct numeric)
language sql
stable
set search_path = ''
as $$
  -- The one rule of the chapter grade: the best submitted attempt of a published section exam
  -- (not a lesson's), per kid and section, as v_unit_test_progress.best_pct. Runs as the caller, so
  -- the policies decide. As in lesson_progress_of_kids() (adr 0111), each kid's attempts are read by
  -- key (attempts_kid_idx), so a parent's or a class's read never touches another family's attempts,
  -- whatever the statistics say. Then the exams these kids handed in are read once, by id: whether a
  -- chapter's exam is live (adr 0137) is asked for those only, not for the whole catalogue.
  with handed_in as materialized (
    select k.id as kid_id, b.assessment_id, b.best_pct
    from (select distinct u.id from unnest(p_kids) as u(id)) k
    cross join lateral (
      select t.assessment_id, max(round(100 * t.score / t.max_score, 2)) as best_pct
      from public.attempts t
      where t.kid_id = k.id
        and t.status = 'submitted' and t.score is not null and t.max_score > 0
      group by t.assessment_id
    ) b
  ),
  exams as materialized (
    select a.id, a.section_id
    from public.assessments a
    where a.id = any (array(select distinct h.assessment_id from handed_in h))
      and a.section_id is not null and a.lesson_id is null and a.kind = 'exam' and a.published
      and (not (select public.complete_lessons_only()) or public.section_exam_is_live(a.section_id))
  )
  select h.kid_id, e.section_id, max(h.best_pct)
  from handed_in h
  join exams e on e.id = h.assessment_id
  group by h.kid_id, e.section_id
$$;

-- The policy of sections is asked for the graded chapters only.
create or replace function public.chapter_grades(p_kids uuid[], p_subject uuid default null)
returns table (kid_id uuid, grade_pct numeric)
language sql
stable
set search_path = ''
as $$
  with bests as materialized (
    select b.kid_id, b.section_id, b.best_pct from public.chapter_exam_bests(p_kids) b
  ),
  graded as materialized (
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id and su.published
    where s.id = any (array(select distinct b.section_id from bests b))
      and s.published and (p_subject is null or s.subject_id = p_subject)
  )
  select b.kid_id, round(avg(b.best_pct), 2)
  from bests b
  join graded g on g.id = b.section_id
  group by b.kid_id
$$;

-- The weekly report asked every lesson for its parts once per kid (v_lesson_progress per kid). The
-- set form of the same rows reads the lessons once (lesson_progress_of_kids, adr 0111).
create or replace function public.weekly_kid_summary(p_kids uuid[], p_since timestamptz, p_until timestamptz)
returns table (
  kid_id uuid, lessons_total integer, lessons_completed integer, avg_grade_pct numeric,
  lessons_completed_week integer, exam_pcts_week numeric[]
)
language sql
stable
set search_path = ''
as $$
  with counted as materialized (
    select lp.kid_id,
      count(*) as total,
      count(lp.completed_at) as completed,
      count(*) filter (where lp.completed_at >= p_since and lp.completed_at < p_until) as week
    from public.lesson_progress_of_kids(p_kids) lp
    where lp.completable
    group by lp.kid_id
  )
  select
    k.id,
    coalesce(l.total, 0)::integer,
    coalesce(l.completed, 0)::integer,
    g.grade_pct,
    coalesce(l.week, 0)::integer,
    coalesce(e.pcts, '{}'::numeric[])
  from unnest(p_kids) as k(id)
  left join counted l on l.kid_id = k.id
  left join public.chapter_grades(p_kids) g on g.kid_id = k.id
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
  ) e on true
$$;
