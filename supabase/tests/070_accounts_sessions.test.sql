-- W03: device code channels and revoke_sessions().
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

select tests.make_world();

-- Device code channels.
select lives_ok(
  $$ insert into public.device_codes (kid_id, created_by, code_hash) values (tests.uid('kid1'), tests.uid('parent1'), 'h') $$,
  'an app code stores a hash'
);
select lives_ok(
  $$ insert into public.device_codes (kid_id, created_by, channel) values (tests.uid('kid1'), tests.uid('parent1'), 'whatsapp') $$,
  'a WhatsApp code stores no hash'
);
select throws_ok(
  $$ insert into public.device_codes (kid_id, created_by, channel) values (tests.uid('kid1'), tests.uid('parent1'), 'app') $$,
  '23514', null, 'an app code needs a hash'
);
select throws_ok(
  $$ insert into public.device_codes (kid_id, created_by, channel, code_hash) values (tests.uid('kid1'), tests.uid('parent1'), 'whatsapp', 'h') $$,
  '23514', null, 'a WhatsApp code holds no hash'
);

-- revoke_sessions keeps the given session and removes the others of that user only.
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('30000000-0000-4000-8000-000000000001', tests.uid('kid1'), now(), now()),
  ('30000000-0000-4000-8000-000000000002', tests.uid('kid1'), now(), now()),
  ('30000000-0000-4000-8000-000000000003', tests.uid('kid2'), now(), now());

select is(
  public.revoke_sessions(tests.uid('kid1'), '30000000-0000-4000-8000-000000000002'),
  1, 'revoke_sessions removes the other session'
);
select results_eq(
  $$ select id from auth.sessions where user_id in (tests.uid('kid1'), tests.uid('kid2')) order by id $$,
  array['30000000-0000-4000-8000-000000000002'::uuid, '30000000-0000-4000-8000-000000000003'::uuid],
  'the kept session and other users'' sessions stay'
);
select is(public.revoke_sessions(tests.uid('kid1')), 1, 'without a kept session every session goes');

-- Only the service role may call it.
select ok(
  not has_function_privilege('authenticated', 'public.revoke_sessions(uuid, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.revoke_sessions(uuid, uuid)', 'execute'),
  'signed-in and anonymous users cannot call revoke_sessions'
);
select ok(
  has_function_privilege('service_role', 'public.revoke_sessions(uuid, uuid)', 'execute'),
  'the service role can call revoke_sessions'
);

-- The local Send SMS hook (seeds/local_auth_hooks.sql) keeps codes for the fixed test numbers only.
select is(
  local_dev.send_sms('{"sms": {"phone": "15555550100", "otp": "123456", "sms_type": "mfa"}}'),
  '{}'::jsonb, 'the local hook accepts a test number'
);
select is(local_dev.latest_code('+1 555 555 0100'), '123456', 'the code is kept for the test');
select is(
  local_dev.send_sms('{"sms": {"phone": "201000000000", "otp": "654321"}}') -> 'error' ->> 'http_code',
  '400', 'the local hook refuses any other number'
);
select ok(
  not has_schema_privilege('authenticated', 'local_dev', 'usage'),
  'signed-in users cannot reach the local outbox'
);

select * from finish();
rollback;
