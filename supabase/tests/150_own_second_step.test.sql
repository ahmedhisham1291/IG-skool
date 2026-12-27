-- W28 the second step on our own functions (adr 0026): the tables are for the functions only,
-- strong_session() asks verified_sessions and not the aal claim, set-up and removal rules.
begin;
create extension if not exists pgtap with schema extensions;

select plan(39);

select tests.make_world();
-- The rules of the second step, so with the one of parents on (docs/adr/0132); the session below is
-- parent1's one session throughout, and only the verified row decides.
update public.app_settings set value = 'true' where key = 'feature.parent_second_step';
insert into public.parent_sessions (parent_id, device_id, session_id, platform)
values (tests.uid('parent1'), 'test-device', '60000000-0000-4000-8000-000000000001', 'app');

-- The tables: nobody but the service role -----------------------------------------------------

select ok(
  not has_table_privilege('authenticated', 'public.whatsapp_steps', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.whatsapp_steps', 'select,insert,update,delete'),
  'whatsapp_steps: no access for clients'
);
select ok(
  not has_table_privilege('authenticated', 'public.totp_steps', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.totp_steps', 'select,insert,update,delete'),
  'totp_steps: no access for clients'
);
select ok(
  not has_table_privilege('authenticated', 'public.verified_sessions', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.verified_sessions', 'select,insert,update,delete'),
  'verified_sessions: no access for clients'
);
select ok(
  has_table_privilege('service_role', 'public.verified_sessions', 'select,insert,delete'),
  'the service role writes verified_sessions'
);

select tests.authenticate_as(tests.uid('admin'));
select throws_ok('select 1 from public.totp_steps', '42501', null, 'even a strong admin cannot read secrets');
select throws_ok(
  $$ insert into public.verified_sessions (session_id, user_id, method) values (gen_random_uuid(), tests.uid('admin'), 'totp') $$,
  '42501', null, 'a client cannot make its own session strong'
);
select tests.clear_authentication();

-- strong_session() for adults ------------------------------------------------------------------

select tests.authenticate_as(tests.uid('parent1'), 'aal1', '60000000-0000-4000-8000-000000000001');
select ok(not public.strong_session(), 'a first-step adult session is weak');
select results_eq('select id from public.profiles', array[tests.uid('parent1')], 'it reads only its own profile');

-- An aal2 claim without a row is still weak: the claim is not used.
select set_config('request.jwt.claims', jsonb_build_object(
  'sub', tests.uid('parent1'), 'role', 'authenticated', 'aal', 'aal2',
  'session_id', '60000000-0000-4000-8000-000000000001')::text, true);
select ok(not public.strong_session(), 'an aal2 claim alone is not strong');

-- A row of another user for this session id does not count.
select tests.clear_authentication();
insert into public.verified_sessions (session_id, user_id, method)
values ('60000000-0000-4000-8000-000000000001', tests.uid('parent2'), 'totp');
select tests.authenticate_as(tests.uid('parent1'), 'aal1', '60000000-0000-4000-8000-000000000001');
select ok(not public.strong_session(), 'a verified row of another user does not make it strong');
select tests.clear_authentication();
delete from public.verified_sessions where session_id = '60000000-0000-4000-8000-000000000001';

-- The row for this session and this user does.
insert into public.verified_sessions (session_id, user_id, method)
values ('60000000-0000-4000-8000-000000000001', tests.uid('parent1'), 'whatsapp');
select tests.authenticate_as(tests.uid('parent1'), 'aal1', '60000000-0000-4000-8000-000000000001');
select ok(public.strong_session(), 'a verified session is strong');
select is((select count(*)::integer from public.attempts where kid_id = tests.uid('kid1')), 1, 'and reads the kid''s attempts');
select is(
  (select row(role, strong, has_second_step)::text from public.my_access()),
  '(parent,t,f)', 'my_access(): role and strength in one call'
);

-- revoke_sessions() forgets verified sessions with the Auth sessions.
select tests.clear_authentication();
select public.revoke_sessions(tests.uid('parent1'));
select is(
  (select count(*)::integer from public.verified_sessions where user_id = tests.uid('parent1')), 0,
  'revoke_sessions() deletes the verified sessions'
);
select tests.authenticate_as(tests.uid('parent1'), 'aal1', '60000000-0000-4000-8000-000000000001');
select ok(not public.strong_session(), 'after revoke_sessions() the session is not strong');
select tests.clear_authentication();

-- session_strength(), the rule the functions' guard uses.
insert into auth.sessions (id, user_id) values ('60000000-0000-4000-8000-000000000002', tests.uid('teacher1'));
select is(public.session_strength(tests.uid('teacher1'), '60000000-0000-4000-8000-000000000002'), 'weak', 'session_strength(): weak');
insert into public.verified_sessions (session_id, user_id, method)
values ('60000000-0000-4000-8000-000000000002', tests.uid('teacher1'), 'totp');
select is(public.session_strength(tests.uid('teacher1'), '60000000-0000-4000-8000-000000000002'), 'strong', 'session_strength(): strong');
select is(public.session_strength(tests.uid('teacher2'), '60000000-0000-4000-8000-000000000002'), null, 'session_strength(): another user''s session');
select is(public.session_strength(tests.uid('teacher1'), gen_random_uuid()), null, 'session_strength(): no live session');
select public.end_session(tests.uid('teacher1'), '60000000-0000-4000-8000-000000000002');
select is(public.session_strength(tests.uid('teacher1'), '60000000-0000-4000-8000-000000000002'), null, 'end_session() signs one session out');

-- Set-up and removal ---------------------------------------------------------------------------

insert into public.totp_steps (user_id, pending_secret_enc, pending_expires_at)
values (tests.uid('parent2'), 'v1.sealed words', now() + interval '10 minutes');
select ok(
  not public.confirm_second_step(tests.uid('parent2'), 'totp', true, 100, 'v1.another secret'),
  'a secret other than the checked one is not confirmed (F-17)'
);
select ok(public.confirm_second_step(tests.uid('parent2'), 'totp', true, 100, 'v1.sealed words'), 'the first method is confirmed');
select is((select last_step from public.totp_steps where user_id = tests.uid('parent2')), 100::bigint, 'with its step used');
insert into public.whatsapp_steps (user_id, pending_phone_e164, pending_expires_at)
values (tests.uid('parent2'), '+201001234821', now() + interval '10 minutes');
select ok(
  not public.confirm_second_step(tests.uid('parent2'), 'whatsapp', true, null, '+201001234821'),
  'a first-step session cannot confirm a second method'
);
select ok(not public.remove_second_step(tests.uid('parent2'), 'totp'), 'the last method cannot be removed');
select ok(
  not public.confirm_second_step(tests.uid('parent2'), 'whatsapp', false, null, '+201005550123'),
  'a number replaced after its code was checked is not confirmed (F-17)'
);
select ok(public.confirm_second_step(tests.uid('parent2'), 'whatsapp', false, null, '+201001234821'), 'a strong session adds a method');
select ok(not public.use_totp_step(tests.uid('parent2'), 100), 'a used step is refused');
select ok(public.use_totp_step(tests.uid('parent2'), 101), 'a later step is accepted once');
select ok(public.remove_second_step(tests.uid('parent2'), 'totp'), 'one of two methods can go');
select throws_ok(
  $$ insert into public.whatsapp_steps (user_id, phone_e164, verified_at) values (tests.uid('admin'), '0100 123', now()) $$,
  '23514', null, 'numbers are E.164'
);

-- One number per account (docs/adr/0123) ---------------------------------------------------------

select lives_ok(
  $$ insert into public.whatsapp_steps (user_id, pending_phone_e164, pending_expires_at) values
     (tests.uid('admin'), '+201001234821', now() + interval '10 minutes'),
     (tests.uid('teacher1'), '+201005550777', now() + interval '10 minutes'),
     (tests.uid('parent1'), '+201005550777', now() + interval '10 minutes') $$,
  'a pending number is no claim: it may be verified or pending elsewhere'
);
select throws_ok(
  $$ select public.confirm_second_step(tests.uid('admin'), 'whatsapp', false, null, '+201001234821') $$,
  '23505', null, 'a number verified by another account cannot be confirmed'
);
select ok(
  public.confirm_second_step(tests.uid('parent1'), 'whatsapp', false, null, '+201005550777'),
  'the first account to prove a number gets it, whoever started first'
);
select ok(
  (select w.verified_at is null from public.whatsapp_steps w where w.user_id = tests.uid('admin')),
  'the refused account has no verified number'
);
delete from public.whatsapp_steps w where w.user_id = tests.uid('parent1');
select ok(
  public.confirm_second_step(tests.uid('teacher1'), 'whatsapp', false, null, '+201005550777'),
  'a number given up is free again'
);

-- Clean-up and cascades ------------------------------------------------------------------------

insert into public.verified_sessions (session_id, user_id, method)
values ('60000000-0000-4000-8000-000000000003', tests.uid('admin'), 'totp');
select public.prune_second_steps();
select ok(
  not exists (select 1 from public.verified_sessions where session_id = '60000000-0000-4000-8000-000000000003'),
  'the daily clean-up removes rows whose Auth session is gone'
);
select tests.create_user('60000000-0000-4000-8000-000000000009', 'parent');
insert into public.whatsapp_steps (user_id, phone_e164, verified_at)
values ('60000000-0000-4000-8000-000000000009', '+201005550888', now());
insert into public.totp_steps (user_id, secret_enc, confirmed_at)
values ('60000000-0000-4000-8000-000000000009', 'v1.sealed words', now());
delete from auth.users where id = '60000000-0000-4000-8000-000000000009';
select ok(
  not exists (select 1 from public.whatsapp_steps where user_id = '60000000-0000-4000-8000-000000000009')
  and not exists (select 1 from public.totp_steps where user_id = '60000000-0000-4000-8000-000000000009'),
  'deleting the user deletes the number and the secret'
);

-- Only the functions call the helpers.
select ok(
  not has_function_privilege('authenticated', 'public.session_strength(uuid, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.confirm_second_step(uuid, text, boolean, bigint, text)', 'execute')
  and not has_function_privilege('authenticated', 'public.remove_second_step(uuid, text)', 'execute')
  and not has_function_privilege('authenticated', 'public.end_session(uuid, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.prune_second_steps()', 'execute'),
  'clients cannot call the second-step helpers'
);

select * from finish();
rollback;
