-- W20: an exam's answers must not be learnt from a quiz. A quiz shows the worked solution after
-- each answer and allows unlimited tries, so a question that is also in an exam gave the exam's
-- answer away before the exam (docs/SECURITY_REVIEW.md, F-03). A question now belongs to quizzes
-- or to exams, never both. Security definer: the check sees every assessment, whatever the
-- caller's own rights.

create function public.check_question_kind()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind public.assessment_kind;
begin
  if tg_table_name = 'assessment_questions' then
    select a.kind into v_kind from public.assessments a where a.id = new.assessment_id;
    if exists (
      select 1 from public.assessment_questions aq
      join public.assessments a on a.id = aq.assessment_id
      where aq.question_id = new.question_id and aq.assessment_id <> new.assessment_id
        and a.kind <> v_kind
    ) then
      raise exception 'a question is in quizzes or in exams, never both' using errcode = '23514';
    end if;
  elsif new.kind is distinct from old.kind and exists (
    select 1 from public.assessment_questions mine
    join public.assessment_questions other on other.question_id = mine.question_id
      and other.assessment_id <> mine.assessment_id
    join public.assessments a on a.id = other.assessment_id
    where mine.assessment_id = new.id and a.kind <> new.kind
  ) then
    raise exception 'a question is in quizzes or in exams, never both' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_question_kind() from public, anon, authenticated;

create trigger assessment_questions_kind_apart before insert or update on public.assessment_questions
  for each row execute function public.check_question_kind();
create trigger assessments_kind_apart before update of kind on public.assessments
  for each row execute function public.check_question_kind();
