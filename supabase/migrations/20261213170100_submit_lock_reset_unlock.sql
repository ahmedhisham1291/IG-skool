-- Review 13 Dec (adr 0050).
--
-- 1. A-7: answers are stored only while their attempt is open. record_answers() takes the
--    marked rows, locks the attempt, inserts them when it is in_progress (an answer already
--    stored for a question is kept) and then scores with score_attempt(), all in one call, so
--    a second submit-attempt or a late answer-question can no longer store answers after
--    another call closed the attempt. The scoring rule stays in score_attempt() alone.
-- 2. C-2: a new password lifts the password lock. Auth writes auth.users.encrypted_password
--    only when the account's owner sets a password: after the emailed reset code (the mailbox),
--    from a signed-in session, or through the admin API (the service role). The trigger then
--    clears the auth-lock and auth-fail rows of that user, so whoever controls the mailbox can
--    always sign in right after a reset, while someone who only knows the address gains nothing.

create function public.record_answers(
  p_attempt uuid,
  p_answers jsonb,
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
  v_status public.attempt_status;
begin
  select a.status into v_status from public.attempts a where a.id = p_attempt for update;
  if v_status = 'in_progress' then
    insert into public.attempt_answers (
      attempt_id, question_id, answer, is_correct, marks_awarded, feedback, answered_at
    )
    select p_attempt, x.question_id, x.answer, x.is_correct, x.marks_awarded, x.feedback,
      coalesce(x.answered_at, now())
    from jsonb_to_recordset(coalesce(p_answers, '[]'::jsonb)) as x(
      question_id uuid, answer jsonb, is_correct boolean, marks_awarded numeric, feedback text,
      answered_at timestamptz
    )
    on conflict (attempt_id, question_id) do nothing;
  end if;
  return public.score_attempt(p_attempt, p_close, p_at, p_void);
end;
$$;
comment on function public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[]) is
  'Stores marked answers while the attempt is open, under its row lock, then score_attempt() (adr 0050).';

revoke all on function public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[])
  from public, anon, authenticated;
grant execute on function public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[])
  to service_role;

create function public.clear_password_lock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r
  where r.key in ('auth-lock:password:' || new.id::text, 'auth-fail:password:' || new.id::text);
  return null;
end;
$$;
comment on function public.clear_password_lock() is
  'A new password (a completed reset or a change by the signed-in owner) lifts the password lock (adr 0050).';

create trigger on_auth_user_password_changed after update of encrypted_password on auth.users
  for each row when (old.encrypted_password is distinct from new.encrypted_password)
  execute function public.clear_password_lock();

revoke all on function public.clear_password_lock() from public, anon, authenticated;
grant execute on function public.clear_password_lock() to service_role;
