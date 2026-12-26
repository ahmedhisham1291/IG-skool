-- W36: guard_call() gives the same outcomes as the guard's separate checks, in the same order,
-- and counts the rate limits only for an authorized call.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

select tests.make_world();

create function pg_temp.guard(
  p_user text, p_session uuid, p_roles public.app_role[], p_allow_weak boolean default false,
  p_limits jsonb default '[{"max": 2, "window_s": 60}, {"max": 3, "window_s": 3600}]'
)
returns text language sql as $$
  select public.guard_call(tests.uid(p_user), p_session, p_roles, p_allow_weak, 'fn:test:' || p_user, p_limits) ->> 'outcome'
$$;

-- Sessions: a verified one for parent1, a first-step one for parent2, a registered one for kid1.
select tests.ensure_session(tests.uid('parent1'), '90000000-0000-4000-8000-000000000001');
select tests.ensure_verified(tests.uid('parent1'), '90000000-0000-4000-8000-000000000001');
select tests.ensure_session(tests.uid('parent2'), '90000000-0000-4000-8000-000000000002');
insert into public.kid_sessions (kid_id, device_id, session_id)
values (tests.uid('kid1'), 'test-device', '90000000-0000-4000-8000-000000000003')
on conflict (kid_id) do update set session_id = excluded.session_id;
select tests.ensure_session(tests.uid('kid1'), '90000000-0000-4000-8000-000000000003');

select is(pg_temp.guard('parent1', '90000000-0000-4000-8000-000000000001', '{parent}'), 'ok', 'a verified adult passes');
select is(
  public.guard_call(tests.uid('kid1'), '90000000-0000-4000-8000-000000000003', '{kid}', false, 'fn:test:kid1', '[]') - 'outcome',
  jsonb_build_object('strong', true, 'role', 'kid', 'display_name', (select display_name from public.profiles where id = tests.uid('kid1')), 'username', 't_kid1'),
  'a registered kid passes, with the profile fields the functions need'
);
select is(pg_temp.guard('parent1', gen_random_uuid(), '{parent}'), 'unauthenticated', 'a session that is not live is refused');
select is(pg_temp.guard('parent1', '90000000-0000-4000-8000-000000000003', '{parent}'), 'unauthenticated', 'another user''s session is refused');
select is(
  (select public.guard_call(gen_random_uuid(), gen_random_uuid(), '{parent}', false, 'k', '[]') ->> 'outcome'),
  'unauthenticated', 'an unknown user is refused'
);
select is(pg_temp.guard('parent1', '90000000-0000-4000-8000-000000000001', '{admin}'), 'forbidden', 'the wrong role is forbidden');
select is(pg_temp.guard('parent2', '90000000-0000-4000-8000-000000000002', '{parent}'), 'weak_session', 'a first-step session is weak');
select is(pg_temp.guard('parent2', '90000000-0000-4000-8000-000000000002', '{parent}', true), 'ok', 'unless the function allows it');

select is(pg_temp.guard('parent1', '90000000-0000-4000-8000-000000000001', '{parent}'), 'ok', 'the second call is inside the limit');
select is(pg_temp.guard('parent1', '90000000-0000-4000-8000-000000000001', '{parent}'), 'rate_limited', 'the third call in a minute is limited');
select is(
  (select count from public.rate_limits where key = 'fn:test:parent2:60'), 1,
  'refused calls are not counted: only the allowed weak call of parent2 is'
);

update public.profiles set deactivated_at = now() where id = tests.uid('kid1');
select is(pg_temp.guard('kid1', '90000000-0000-4000-8000-000000000003', '{kid}'), 'account_disabled', 'a deactivated user is refused');

select ok(
  not has_function_privilege('authenticated', 'public.guard_call(uuid, uuid, public.app_role[], boolean, text, jsonb)', 'execute')
  and not has_function_privilege('anon', 'public.guard_call(uuid, uuid, public.app_role[], boolean, text, jsonb)', 'execute')
  and has_function_privilege('service_role', 'public.guard_call(uuid, uuid, public.app_role[], boolean, text, jsonb)', 'execute'),
  'only the service role can call guard_call'
);

select * from finish();
rollback;
