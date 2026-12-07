-- W24: the password lock behind the Auth hook; W28: the second-step lock of our functions.
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

-- Passwords: 9 wrong tries go through as ordinary failures, the 10th locks.
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000001', 'valid', false)
  ) ->> 'decision',
  'continue', 'a wrong password is an ordinary failure'
);
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000001', 'valid', true)
  ) ->> 'decision',
  'continue', 'a right password clears the count'
);
select is(
  (select count(*)::integer from public.rate_limits where key like 'auth-fail:password:40000000-0000-4000-8000-000000000001'),
  0, 'no failures are kept after a right password'
);

select public.hook_password_verification_attempt(
  jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000001', 'valid', false)
) from generate_series(1, 10);

select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000001', 'valid', true)
  ),
  '{"decision": "reject", "message": "Invalid login credentials", "should_logout_user": false}'::jsonb,
  'after 10 wrong passwords even the right one is refused, with the wrong-password words'
);
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000002', 'valid', true)
  ) ->> 'decision',
  'continue', 'the lock belongs to one account only'
);

-- The lock ends after 15 minutes.
update public.rate_limits set window_start = now() - interval '16 minutes'
where key = 'auth-lock:password:40000000-0000-4000-8000-000000000001';
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '40000000-0000-4000-8000-000000000001', 'valid', true)
  ) ->> 'decision',
  'continue', 'the password lock lasts 15 minutes'
);

-- Second-step codes (W28, counted by our functions through second_step_try()): the 5th wrong
-- code locks the method for 10 minutes.
select is(
  array(select public.second_step_try('50000000-0000-4000-8000-000000000001', 'totp', false) from generate_series(1, 4)),
  array['wrong', 'wrong', 'wrong', 'wrong'], '4 wrong codes are ordinary failures'
);
select is(
  public.second_step_try('50000000-0000-4000-8000-000000000001', 'totp', false),
  'locked', 'the 5th wrong code locks'
);
select is(
  public.second_step_try('50000000-0000-4000-8000-000000000001', 'totp', true),
  'locked', 'after 5 wrong codes even the right one is refused'
);
select ok(public.second_step_locked('50000000-0000-4000-8000-000000000001', 'totp'), 'the method reads as locked');
select is(
  public.second_step_try('50000000-0000-4000-8000-000000000001', 'whatsapp', true),
  'ok', 'the other method is not locked'
);
update public.rate_limits set window_start = now() - interval '11 minutes'
where key = 'auth-lock:step-totp:50000000-0000-4000-8000-000000000001';
select is(
  public.second_step_try('50000000-0000-4000-8000-000000000001', 'totp', true),
  'ok', 'the code lock lasts 10 minutes'
);

-- Only the Auth server may call the password hook; only the functions count codes.
select ok(
  not has_function_privilege('anon', 'public.hook_password_verification_attempt(jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'public.hook_password_verification_attempt(jsonb)', 'execute'),
  'clients cannot call the password hook'
);
select ok(
  not has_function_privilege('authenticated', 'public.second_step_try(uuid, text, boolean)', 'execute')
  and not has_function_privilege('authenticated', 'public.auth_lock_check(text, uuid, boolean, integer, integer)', 'execute'),
  'clients cannot touch the lock counters'
);
select ok(
  has_function_privilege('supabase_auth_admin', 'public.hook_password_verification_attempt(jsonb)', 'execute')
  and to_regprocedure('public.hook_mfa_verification_attempt(jsonb)') is null,
  'the Auth server can call the password hook; the MFA hook is gone'
);

select * from finish();
rollback;
