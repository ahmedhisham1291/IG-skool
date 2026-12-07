-- W03: revoke_sessions(). (W27 removed the device code channels; W28 the local Send SMS hook.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

select tests.make_world();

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

select * from finish();
rollback;
