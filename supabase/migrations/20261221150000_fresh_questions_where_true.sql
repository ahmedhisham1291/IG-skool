-- D-25 (docs/adr/0115, addendum of 21 December 2026): the phone says "New questions each try" on
-- a quiz and in an exam's rules only where it is true, and only the server can tell: a kid reads
-- no assessment_questions, so no slot.
--
-- The rule: every question of the assessment sits in a slot of two or more questions. Then the
-- draw (drawQuestions in packages/shared, run by start-attempt) takes an alternative of each slot
-- that the kid has not seen, or else the least recently seen one, which is never the one of the
-- try before; so every question of a try differs from the try before. A question with no slot, or
-- alone in its slot, comes back on every try, and the sentence would not be true. An assessment
-- with no question has nothing to draw and is not listed.
--
-- Security definer, because the slots are read with raised rights; what it answers is limited to
-- what the caller already reads through the policies of assessments: a strong session (a weak
-- one gets an empty list), published, and of a live lesson or a live unit (lesson_is_live,
-- section_is_live, as in "assessments: published or editor read"; year_allows_* answer true for
-- the caller since adr 0112). It answers ids of such assessments only: no question, no slot, no
-- count, nothing of a key.

create function public.fresh_question_assessments()
returns table (assessment_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with slots as (
    select aq.assessment_id, aq.slot, count(*) as size
    from public.assessment_questions aq
    group by aq.assessment_id, aq.slot
  ),
  fresh as (
    select s.assessment_id
    from slots s
    group by s.assessment_id
    having bool_and(s.slot is not null and s.size >= 2)
  )
  select a.id
  from public.assessments a
  join fresh f on f.assessment_id = a.id
  where public.strong_session()
    and a.published
    and case
      when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
      when a.section_id is not null then public.section_is_live(a.section_id)
      else true
    end
  order by a.id
$$;
revoke all on function public.fresh_question_assessments() from public, anon;
grant execute on function public.fresh_question_assessments() to authenticated, service_role;
comment on function public.fresh_question_assessments() is
  'Ids of the published assessments of live content, for a strong session, where every question sits in a slot of two or more, so each try draws new questions (D-25, adr 0115).';
