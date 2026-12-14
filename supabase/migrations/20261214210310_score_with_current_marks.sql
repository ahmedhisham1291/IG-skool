-- Review 14 Dec night: a quiz attempt stays open for days, and a pack sync can change a question's
-- marks meanwhile. score_attempt() took max_score from the current marks but the score from the
-- marks stored with each answer, so a kid with every answer right could score under 100%.
--
-- Marking is all or nothing (packages/shared/src/marking/mark.ts: a right answer earns the
-- question's marks, a wrong one 0), so an answer that earned marks now counts the question's
-- current marks, the same marks max_score counts. Everything else is the definition of
-- 20261213150000_exam_marks_keys.sql: the questions the attempt started with (adr 0047), the
-- questions the engine cannot mark left out (p_void) and the row lock (adr 0050, by the callers
-- through record_answers). Attempts without question_ids keep their stored marks and max_score.
create or replace function public.score_attempt(
  p_attempt uuid,
  p_close public.attempt_status default null,
  p_at timestamptz default null,
  p_void uuid[] default null
)
returns public.attempts
language plpgsql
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
    select coalesce(sum(case when aa.marks_awarded > 0 then aq.marks else 0 end), 0) into v_score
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
