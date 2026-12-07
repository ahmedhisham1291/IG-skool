-- W32: the marking feedback of an answer (precision, missing_unit, ...) hints at the answer key,
-- so clients may no longer read that column. Kids, parents and teachers read the other columns
-- under the existing policies; the review with feedback comes from get-attempt-review, which
-- shows an exam's detail only once its solutions are open.
revoke select on public.attempt_answers from authenticated;
grant select (attempt_id, question_id, answer, is_correct, marks_awarded, answered_at)
  on public.attempt_answers to authenticated;
