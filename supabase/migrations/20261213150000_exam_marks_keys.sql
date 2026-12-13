-- Review 13 Dec (adr 0046). Two rules about questions that change under the kids' feet.
--
-- 1. Marks (A-1, A-4): an attempt records the questions it started with, and score_attempt()
--    counts only the questions the kid could answer: still in the assessment, and either in that
--    start set or answered in this attempt. A question removed during the attempt, one added that
--    the kid never saw, and one whose key cannot be marked (p_void) count in neither score nor
--    max_score. An attempt without the record (open while this was deployed) keeps the old rule.
-- 2. Shown keys (B-1): exam_key_revealed() also looks at the answer history. A question answered
--    in a quiz (the quiz shows the worked solution) or in another exam's closed attempt (whose
--    review may show the key) cannot go live in an exam, wherever the question sits now.

alter table public.attempts add column question_ids uuid[];
comment on column public.attempts.question_ids is
  'The questions of the assessment when the attempt started (start-attempt); null for attempts started before adr 0046.';

drop function public.score_attempt(uuid, public.attempt_status, timestamptz);

-- Recomputes the score of an open attempt from its stored answers and, with p_close, closes it
-- as submitted or expired at p_at. A closed attempt is returned unchanged, so a repeated call
-- never changes a result. The row lock serialises concurrent calls on one attempt.
create function public.score_attempt(
  p_attempt uuid,
  p_close public.attempt_status default null,
  p_at timestamptz default null,
  p_void uuid[] default null
)
returns public.attempts
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r public.attempts;
  v_void uuid[] := coalesce(p_void, '{}');
  v_max numeric;
  v_score numeric;
begin
  if p_close = 'in_progress' then
    raise exception 'p_close must be submitted or expired' using errcode = '22023';
  end if;
  select * into r from public.attempts a where a.id = p_attempt for update;
  if not found or r.status <> 'in_progress' then
    return r;
  end if;
  if r.question_ids is null then
    v_max := r.max_score;
    select coalesce(sum(aa.marks_awarded), 0) into v_score
    from public.attempt_answers aa where aa.attempt_id = p_attempt;
  else
    select coalesce(sum(aq.marks), 0) into v_max
    from public.assessment_questions aq
    where aq.assessment_id = r.assessment_id
      and not (aq.question_id = any(v_void))
      and (
        aq.question_id = any(r.question_ids)
        or exists (
          select 1 from public.attempt_answers aa
          where aa.attempt_id = p_attempt and aa.question_id = aq.question_id
        )
      );
    select coalesce(sum(aa.marks_awarded), 0) into v_score
    from public.attempt_answers aa
    join public.assessment_questions aq
      on aq.assessment_id = r.assessment_id and aq.question_id = aa.question_id
    where aa.attempt_id = p_attempt and not (aa.question_id = any(v_void));
  end if;
  update public.attempts a
  set
    max_score = v_max,
    score = least(v_score, coalesce(v_max, 'infinity'::numeric)),
    status = coalesce(p_close, a.status),
    submitted_at = case when p_close is null then a.submitted_at else p_at end
  where a.id = p_attempt
  returning * into r;
  return r;
end;
$$;
revoke all on function public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])
  from public, anon, authenticated;
grant execute on function public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])
  to service_role;

-- True when a question of p_exam (or only p_question) may already have been shown with its
-- answer: it sits in another exam with a closed attempt (W40), or it was answered in a quiz
-- attempt of any status or in a closed attempt of another exam. attempt_answers_question_idx
-- serves the history lookup.
create or replace function public.exam_key_revealed(p_exam uuid, p_question uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.assessment_questions mine
    where mine.assessment_id = p_exam
      and (p_question is null or mine.question_id = p_question)
      and (
        exists (
          select 1
          from public.assessment_questions other
          join public.assessments a on a.id = other.assessment_id and a.kind = 'exam'
          join public.attempts t on t.assessment_id = a.id and t.status in ('submitted', 'expired')
          where other.question_id = mine.question_id and other.assessment_id <> p_exam
        )
        or exists (
          select 1
          from public.attempt_answers aa
          join public.attempts t on t.id = aa.attempt_id and t.assessment_id <> p_exam
          join public.assessments a on a.id = t.assessment_id
          where aa.question_id = mine.question_id
            and (a.kind = 'quiz' or t.status in ('submitted', 'expired'))
        )
      )
  );
$$;
revoke all on function public.exam_key_revealed(uuid, uuid) from public, anon, authenticated;
