-- W40: a question whose key may already have been shown cannot go live in another exam (adr 0045).
-- get-attempt-review shows a finished exam's keys and solutions; it withholds a question that also
-- sits in another published exam the kid has not finished (W35). A question added to a draft exam
-- that is published later, or added to an exam after the review, slipped past that rule. Now an
-- exam is refused publication, and a published exam refuses a new question, when one of its
-- questions is also in another exam that has a closed attempt (submitted or expired): that
-- attempt's review may have shown the key. Drafts stay free to build. Security definer: the check
-- sees every exam and attempt, whatever the caller's own rights. The error code IG001 lets the
-- panel say why.

create function public.exam_key_revealed(p_exam uuid, p_question uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.assessment_questions mine
    join public.assessment_questions other
      on other.question_id = mine.question_id and other.assessment_id <> mine.assessment_id
    join public.assessments a on a.id = other.assessment_id and a.kind = 'exam'
    join public.attempts t on t.assessment_id = a.id and t.status in ('submitted', 'expired')
    where mine.assessment_id = p_exam
      and (p_question is null or mine.question_id = p_question)
  );
$$;
revoke all on function public.exam_key_revealed(uuid, uuid) from public, anon, authenticated;

-- The checks run at the end of the transaction (deferred constraint triggers), so a save that
-- publishes an exam and drops a question in one call (save_assessment) is judged on the result.
-- The question trigger fires for rows that are really new: save_assessment's upsert of a row the
-- exam already had is an update and passes.
create function public.check_exam_key_revealed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_exam uuid;
begin
  -- Each branch names only the fields of its own table: plpgsql resolves them at run time.
  if tg_table_name = 'assessments' then
    v_exam := new.id;
  else
    v_exam := new.assessment_id;
  end if;
  if not exists (
    select 1 from public.assessments a where a.id = v_exam and a.kind = 'exam' and a.published
  ) then
    return null;
  end if;
  if tg_table_name = 'assessments' then
    if (tg_op = 'INSERT' or not old.published or old.kind <> 'exam')
       and public.exam_key_revealed(v_exam) then
      raise exception 'a question of this exam may already have been shown with its answer'
        using errcode = 'IG001';
    end if;
  elsif exists (
    select 1 from public.assessment_questions aq
    where aq.assessment_id = v_exam and aq.question_id = new.question_id
  ) and public.exam_key_revealed(v_exam, new.question_id) then
    raise exception 'this question may already have been shown with its answer'
      using errcode = 'IG001';
  end if;
  return null;
end;
$$;
revoke all on function public.check_exam_key_revealed() from public, anon, authenticated;

create constraint trigger assessments_key_revealed
  after insert or update of published, kind on public.assessments
  deferrable initially deferred
  for each row execute function public.check_exam_key_revealed();
create constraint trigger assessment_questions_key_revealed
  after insert or update of question_id, assessment_id on public.assessment_questions
  deferrable initially deferred
  for each row execute function public.check_exam_key_revealed();
