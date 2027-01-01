-- An exam counts as one with new questions on each try only when every slot has a question for each
-- allowed attempt: the phone then says that solutions open after you submit (docs/adr/0193).
create or replace function public.fresh_question_assessments()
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
    select s.assessment_id, min(s.size) as least
    from slots s
    group by s.assessment_id
    having bool_and(s.slot is not null and s.size >= 2)
  )
  select a.id
  from public.assessments a
  join fresh f on f.assessment_id = a.id
  where public.strong_session()
    and a.published
    and f.least >= coalesce(a.max_attempts, 2)
    and case
      when a.lesson_id is not null then a.lesson_id = any ((select public.live_lesson_ids())::uuid[])
      when a.section_id is not null then a.section_id = any ((select public.live_exam_section_ids())::uuid[])
      else true
    end
  order by a.id
$$;
comment on function public.fresh_question_assessments() is
  'Ids of the published assessments of live content, for a strong session, where every question sits in a slot of two or more, and of an exam one for each allowed attempt, so each try draws new questions (D-25, adr 0115, 0193).';
