-- Finding 14-B2 (docs/adr/0129, 0137): an exam that is unpublished or withdrawn is in no grade and no
-- history, but the weekly report still counted it, the inbox still listed its result and a result
-- handed in just before was still announced. The three ask assessment_is_live(), and nothing else
-- does, so the rule is completed there. can_finish_attempt() and my_open_assessment_ids() do not
-- ask it: what an open attempt may do is unchanged.
create or replace function public.assessment_is_live(p_assessment uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((
    select case
      when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
      when a.section_id is not null then public.section_exam_is_live(a.section_id)
      else true
    end
    from public.assessments a
    where a.id = p_assessment and a.published
  ), false);
end;
$$;
comment on function public.assessment_is_live(uuid) is
  'Whether a quiz or an exam is shown to kids and parents: it is published, and its lesson or its chapter is live (lesson_is_live, section_exam_is_live, adr 0137). Results of one that is not are not told, listed or reported.';
comment on function public.hidden_exam_attempt_ids() is
  'The handed-in exam attempts of the caller, or of the caller''s kids, whose exam is not shown (assessment_is_live): unpublished, withdrawn, or of a hidden lesson or chapter. Their result notes are left out of the inbox (adr 0137).';
