-- Review 13 Dec (adr 0050). A-7: record_answers() stores answers only while the attempt is open,
-- under its row lock, and scores with score_attempt() in the same call. C-2: a password set
-- through Auth (a completed reset, or a change from a signed-in session) lifts the password lock.
begin;
create extension if not exists pgtap with schema extensions;

select plan(21);

select tests.make_world();

-- A-7 ------------------------------------------------------------------------------------------

-- kid2's open exam attempt (started with question1) and a closed one with no answers.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('42000000-0000-4000-8000-0000000000a1', tests.uid('exam1'), tests.uid('kid2'), 10,
   array[tests.uid('question1')]);
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score, question_ids)
values
  ('42000000-0000-4000-8000-0000000000a2', tests.uid('exam1'), tests.uid('kid3'), 'expired',
   '2026-12-01 10:00:00+00', 0, 10, array[tests.uid('question1')]);
-- kid1's open quiz attempt.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('42000000-0000-4000-8000-0000000000a3', tests.uid('quiz1'), tests.uid('kid1'), 10,
   array[tests.uid('question2')]);

select is(
  (select row(r.status, r.score, r.submitted_at)::text from public.record_answers(
    '42000000-0000-4000-8000-0000000000a2',
    jsonb_build_array(jsonb_build_object(
      'question_id', tests.uid('question1'), 'answer', '{"text": "4"}'::jsonb,
      'is_correct', true, 'marks_awarded', 10, 'feedback', 'correct', 'answered_at', now()
    )),
    'submitted', now()
  ) r),
  row('expired'::public.attempt_status, 0::numeric(8, 2), '2026-12-01 10:00:00+00'::timestamptz)::text,
  'a closed attempt is returned unchanged'
);
select is(
  (select count(*)::integer from public.attempt_answers
   where attempt_id = '42000000-0000-4000-8000-0000000000a2'),
  0, 'no answer is stored for a closed attempt'
);

select throws_ok(
  $$ select public.record_answers(
       '42000000-0000-4000-8000-0000000000a1',
       jsonb_build_array(jsonb_build_object(
         'question_id', tests.uid('question1'), 'answer', '{"text": "4"}'::jsonb,
         'is_correct', true, 'marks_awarded', 10, 'feedback', 'correct', 'answered_at', now()
       )),
       'in_progress', now()) $$,
  '22023', null, 'record_answers cannot reopen'
);
select is(
  (select count(*)::integer from public.attempt_answers
   where attempt_id = '42000000-0000-4000-8000-0000000000a1'),
  0, 'a refused call stores nothing'
);

-- The rows name only the question: an attempt id in a row is ignored.
select is(
  (select row(r.status, r.score, r.max_score)::text from public.record_answers(
    '42000000-0000-4000-8000-0000000000a1',
    jsonb_build_array(jsonb_build_object(
      'attempt_id', tests.uid('attempt1'),
      'question_id', tests.uid('question1'), 'answer', '{"text": "4"}'::jsonb,
      'is_correct', true, 'marks_awarded', 10, 'feedback', 'correct', 'answered_at', now()
    )),
    'submitted', '2026-12-13 09:00:00+00'
  ) r),
  row('submitted'::public.attempt_status, 10::numeric(8, 2), 10::numeric(8, 2))::text,
  'an open attempt stores its answers and is scored and closed in the same call'
);
select is(
  (select row(answer, is_correct, marks_awarded, feedback)::text from public.attempt_answers
   where attempt_id = '42000000-0000-4000-8000-0000000000a1'),
  row('{"text": "4"}'::jsonb, true, 10::numeric(8, 2), 'correct')::text,
  'the stored answer is the one sent'
);
select is(
  (select count(*)::integer from public.attempt_answers where attempt_id = tests.uid('attempt1')),
  1, 'an attempt id inside a row reaches no other attempt'
);
select is(
  (select submitted_at from public.attempts where id = '42000000-0000-4000-8000-0000000000a1'),
  '2026-12-13 09:00:00+00'::timestamptz, 'closed at the time given'
);
select is(
  (select row(r.status, r.score)::text from public.record_answers(
    '42000000-0000-4000-8000-0000000000a1',
    jsonb_build_array(jsonb_build_object(
      'question_id', tests.uid('question2'), 'answer', '{"text": "6"}'::jsonb,
      'is_correct', true, 'marks_awarded', 10, 'feedback', 'correct', 'answered_at', now()
    ))
  ) r),
  row('submitted'::public.attempt_status, 10::numeric(8, 2))::text,
  'a second call after the close changes nothing'
);
select is(
  (select count(*)::integer from public.attempt_answers
   where attempt_id = '42000000-0000-4000-8000-0000000000a1'),
  1, 'and stores nothing'
);

-- A quiz answer: stored and scored, the attempt stays open.
select is(
  (select row(r.status, r.score)::text from public.record_answers(
    '42000000-0000-4000-8000-0000000000a3',
    jsonb_build_array(jsonb_build_object(
      'question_id', tests.uid('question2'), 'answer', '{"text": "6"}'::jsonb,
      'is_correct', true, 'marks_awarded', 10, 'feedback', 'correct', 'answered_at', now()
    ))
  ) r),
  row('in_progress'::public.attempt_status, 10::numeric(8, 2))::text,
  'without a close the answer is stored and scored and the attempt stays open'
);
-- The first answer to a question stands; p_void reaches score_attempt().
select is(
  (select row(r.score, r.max_score)::text from public.record_answers(
    '42000000-0000-4000-8000-0000000000a3',
    jsonb_build_array(jsonb_build_object(
      'question_id', tests.uid('question2'), 'answer', '{"text": "7"}'::jsonb,
      'is_correct', false, 'marks_awarded', 0, 'feedback', 'incorrect', 'answered_at', now()
    )),
    'submitted', now(), array[tests.uid('question2')]
  ) r),
  row(0::numeric(8, 2), 0::numeric(8, 2))::text,
  'p_void is applied as score_attempt() applies it'
);
select is(
  (select answer from public.attempt_answers
   where attempt_id = '42000000-0000-4000-8000-0000000000a3'),
  '{"text": "6"}'::jsonb, 'an answer already stored is kept'
);

select ok(
  not has_function_privilege('anon', 'public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[])', 'execute')
  and has_function_privilege('service_role', 'public.record_answers(uuid, jsonb, public.attempt_status, timestamptz, uuid[])', 'execute'),
  'only the service role may store answers'
);

-- C-2 ------------------------------------------------------------------------------------------

select tests.create_user('42000000-0000-4000-8000-0000000000b1', 'teacher');
select tests.create_user('42000000-0000-4000-8000-0000000000b2', 'parent');
update auth.users set encrypted_password = 'the first stored hash phrase'
where id in ('42000000-0000-4000-8000-0000000000b1', '42000000-0000-4000-8000-0000000000b2');

-- Someone who knows only the two addresses locks both passwords.
select public.hook_password_verification_attempt(
  jsonb_build_object('user_id', u, 'valid', false)
) from generate_series(1, 10),
  unnest(array['42000000-0000-4000-8000-0000000000b1', '42000000-0000-4000-8000-0000000000b2']) u;
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '42000000-0000-4000-8000-0000000000b1', 'valid', true)
  ) ->> 'decision',
  'reject', 'the teacher''s password is locked'
);

-- Auth writes a new password once the reset code was used (or from a signed-in session).
update auth.users set encrypted_password = 'the new stored hash phrase'
where id = '42000000-0000-4000-8000-0000000000b1';
select is(
  (select count(*)::integer from public.rate_limits
   where key like 'auth-%:password:42000000-0000-4000-8000-0000000000b1'),
  0, 'a new password clears the lock and the count'
);
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '42000000-0000-4000-8000-0000000000b1', 'valid', true)
  ) ->> 'decision',
  'continue', 'the right new password is accepted at once after a reset'
);

-- Anything else that touches the account leaves the lock; without a reset it holds 15 minutes.
update auth.users
set raw_user_meta_data = '{"note": "touched"}', last_sign_in_at = now(),
    encrypted_password = encrypted_password
where id = '42000000-0000-4000-8000-0000000000b2';
update public.rate_limits set window_start = now() - interval '14 minutes'
where key = 'auth-lock:password:42000000-0000-4000-8000-0000000000b2';
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '42000000-0000-4000-8000-0000000000b2', 'valid', true)
  ) ->> 'decision',
  'reject', 'without a new password the lock holds for its 15 minutes'
);
select is(
  (select count(*)::integer from public.rate_limits
   where key = 'auth-lock:password:42000000-0000-4000-8000-0000000000b2'),
  1, 'the lock row is still there'
);

select ok(
  not has_function_privilege('anon', 'public.clear_password_lock()', 'execute')
  and not has_function_privilege('authenticated', 'public.clear_password_lock()', 'execute'),
  'clients cannot call the unlock'
);
select is(
  (select count(*)::integer from pg_trigger
   where tgrelid = 'auth.users'::regclass and tgname = 'on_auth_user_password_changed'),
  1, 'the unlock runs on auth.users, where Auth writes the password'
);

select * from finish();
rollback;
