-- A question a kid did not solve in an exam waits in Master My Mistakes too (docs/adr/0192), and every
-- question of a chapter exam has the lesson that teaches it.

-- The type of the answer changes, so the function is made again.
drop function public.open_mistakes(uuid);
create function public.open_mistakes(p_kid uuid)
returns table (question_id uuid, lesson_id uuid, attempt_id uuid, marks integer, missed_at timestamptz,
  practised_at timestamptz, in_exam boolean, lesson_open boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with quiz_latest as (
    select distinct on (aa.question_id)
      aa.question_id, s.lesson_id, aa.attempt_id, aq.marks, aa.answered_at, aa.is_correct
    from public.attempts a
    join public.assessments s
      on s.id = a.assessment_id and s.kind = 'quiz' and s.published and s.lesson_id is not null
    join public.attempt_answers aa on aa.attempt_id = a.id
    join public.assessment_questions aq
      on aq.assessment_id = s.id and aq.question_id = aa.question_id
    where a.kid_id = p_kid
    order by aa.question_id, aa.answered_at desc, aa.attempt_id
  ), exam_open as materialized (
    -- The exams of chapters and the training exams that this kid may open now: the rule of
    -- can_access_section(), which answers a signed-in caller about themselves only.
    select e.id from (
      select distinct s.id, s.section_id
      from public.attempts a
      join public.assessments s on s.id = a.assessment_id
      where a.kid_id = p_kid and a.status <> 'in_progress' and s.kind = 'exam' and s.published
        and s.lesson_id is null and s.section_id is not null
    ) e
    where public.section_exam_is_live(e.section_id)
      and (public.section_is_free(e.section_id) or public.content_open_for(p_kid))
  ), exam_latest as (
    -- Every question of an exam handed in, also one left empty. Of an exam handed in late, or never,
    -- only what was answered.
    select distinct on (q.id)
      q.id as question_id, ql.lesson_id, a.id as attempt_id, aq.marks,
      coalesce(aa.answered_at, a.submitted_at) as answered_at, coalesce(aa.is_correct, false) as is_correct
    from public.attempts a
    join exam_open e on e.id = a.assessment_id
    cross join lateral unnest(a.question_ids) as q(id)
    join public.assessment_questions aq on aq.assessment_id = a.assessment_id and aq.question_id = q.id
    join public.question_lessons ql on ql.question_id = q.id
    left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = q.id
    where a.kid_id = p_kid
      and (a.status = 'submitted' or (a.status = 'expired' and aa.question_id is not null))
    order by q.id, coalesce(aa.answered_at, a.submitted_at) desc, a.id
  ), latest as (
    select l.*, false as in_exam from quiz_latest l
    union all
    select l.*, true from exam_latest l
  ), missed as (
    select l.*, p.answered_at as practised_at
    from latest l
    left join public.practice_answers p on p.kid_id = p_kid and p.question_id = l.question_id
    where (l.is_correct is false or exists (
        select 1 from public.question_help h
        where h.attempt_id = l.attempt_id and h.question_id = l.question_id and not h.in_practice
      ))
      and not (p.question_id is not null and p.is_correct and p.answered_at > l.answered_at)
  ), lessons_of as materialized (
    -- The rule of can_access_lesson() for a kid. That function answers a signed-in caller about
    -- themselves only, and a parent reads the count of their kid.
    select m.lesson_id,
      public.lesson_is_live(m.lesson_id) and (l.is_free or public.content_open_for(p_kid)) as is_open,
      public.lesson_is_published(m.lesson_id) as is_published
    from (select distinct lesson_id from missed) m
    join public.lessons l on l.id = m.lesson_id
  )
  select m.question_id, m.lesson_id, m.attempt_id, m.marks, m.answered_at, m.practised_at, m.in_exam, o.is_open
  from missed m
  join lessons_of o on o.lesson_id = m.lesson_id
  -- A training exam may ask about a lesson that is still coming soon: its question waits all the same.
  where o.is_open or (m.in_exam and o.is_published)
$$;
comment on function public.open_mistakes(uuid) is
  'The questions a kid did not solve in their last quiz or exam with them, or solved only after help, and has not put right in practice without help (docs/adr/0160, 0178, 0192). lesson_open: the kid may open the lesson. Service role only.';
revoke all on function public.open_mistakes(uuid) from public, anon, authenticated;
grant execute on function public.open_mistakes(uuid) to service_role;

create or replace function public.set_unit_test_lessons(p_unit_key text, p_lessons jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_known public.content_unit_tests;
begin
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key;
  if v_known.unit_key is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  delete from public.question_lessons q
  where q.question_id in (select r.value::uuid from jsonb_each_text(v_known.question_refs) r)
    or q.question_id in (
      select aq.question_id from public.assessment_questions aq where aq.assessment_id = v_known.assessment_id);
  insert into public.question_lessons (question_id, lesson_id)
  select distinct on (t.question_id) t.question_id, t.lesson_id
  from (
    select (v_known.question_refs ->> l.key)::uuid as question_id, l.value::uuid as lesson_id
    from jsonb_each_text(p_lessons) l
    where v_known.question_refs ? l.key
    union all
    select aq.question_id, l.value::uuid
    from jsonb_each_text(p_lessons) l
    join public.assessment_questions aq
      on aq.assessment_id = v_known.assessment_id and aq.question_id::text = l.key
  ) t
  order by t.question_id;
end;
$$;
comment on function public.set_unit_test_lessons(text, jsonb) is
  'The lesson of each question of a unit test: an own question by its ref, a question of a lesson by its id. Replaces what was recorded (docs/adr/0183, 0192).';
