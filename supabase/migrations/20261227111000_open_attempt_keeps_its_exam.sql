-- B-32 (docs/adr/0137, addendum): an attempt already open may be resumed and finished when its
-- chapter or lesson turns incomplete, and start-attempt gives it back. The phone reads the row of the
-- exam first, and the policy hid it, so after a restart the kid could not get back in.
create function public.my_open_assessment_ids()
returns uuid[]
language sql
stable
security definer
set search_path = ''
as $$
  select array(
    select t.assessment_id
    from public.attempts t
    where t.kid_id = (select auth.uid()) and t.status = 'in_progress'
      and public.strong_session()
      and public.can_finish_attempt(t.kid_id, t.id)
  )
$$;
comment on function public.my_open_assessment_ids() is
  'The quizzes and exams of the caller''s own open attempts that they may finish (can_finish_attempt, adr 0137). Asked once per statement by the policy of assessments; empty for everyone but the kid.';

revoke all on function public.my_open_assessment_ids() from public, anon;
grant execute on function public.my_open_assessment_ids() to authenticated, service_role;

-- Only for the kid: a parent resumes nothing, and sees the exam again with its chapter.
alter policy "assessments: published or editor read" on public.assessments
  using (
    (select public.is_editor())
    or (published and (
      case
        when lesson_id is not null then (select public.lesson_is_live(lesson_id))
        when section_id is not null then (select public.section_exam_is_live(section_id))
        else true
      end
      or id = any ((select public.my_open_assessment_ids())::uuid[])
    ))
  );
