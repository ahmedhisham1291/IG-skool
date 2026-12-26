-- W247 (adr 0129): disabling a parent or a kid stops them, and a parent's kids, at once and
-- without a trace in the kids' own rows; enabling restores the state before.
begin;
create extension if not exists pgtap with schema extensions;

select plan(34);

select tests.make_world();
create function tests.w247_guard(p_who text, p_session uuid) returns text language sql as $$
  select public.guard_call(tests.uid(p_who), p_session, array['parent', 'kid']::public.app_role[], false, 'w247', '[]')
    ->> 'outcome'
$$;
create function tests.w247_set(p_who text, p_off boolean, p_reason text default 'a good reason') returns timestamptz
language sql as $$ select public.admin_set_deactivated(tests.uid(p_who), p_off, p_reason) $$;

-- Live sessions of a parent, a kid of theirs, and another family's kid.
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('24700000-0000-4000-8000-000000000001', tests.uid('parent1'), now(), now()),
  ('24700000-0000-4000-8000-000000000002', tests.uid('kid1'), now(), now()),
  ('24700000-0000-4000-8000-000000000003', tests.uid('kid3'), now(), now());
insert into public.verified_sessions (session_id, user_id, method)
values ('24700000-0000-4000-8000-000000000001', tests.uid('parent1'), 'totp');
insert into public.kid_sessions (kid_id, device_id, session_id) values
  (tests.uid('kid1'), 'device one', '24700000-0000-4000-8000-000000000002'),
  (tests.uid('kid3'), 'device three', '24700000-0000-4000-8000-000000000003')
on conflict (kid_id) do update set session_id = excluded.session_id;
insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
values (tests.uid('kid1'), tests.uid('parent1'), repeat('7', 64), now() + interval '10 minutes');
select is(tests.w247_guard('parent1', '24700000-0000-4000-8000-000000000001'), 'ok', 'the parent''s session works');
select is(tests.w247_guard('kid1', '24700000-0000-4000-8000-000000000002'), 'ok', 'and the kid''s');

-- Who may, and how -------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ select tests.w247_set('parent1', true, null) $$, '22023', null, 'no reason, nobody is disabled');
select throws_ok($$ select tests.w247_set('parent1', true, 'no') $$, '22023', null, 'nor with two letters');
select throws_ok($$ select tests.w247_set('parent1', true, repeat('x', 301)) $$, '22023', null, 'nor with a novel');
select tests.clear_authentication();
select tests.create_user('24700000-0000-4000-8000-000000000009', 'admin');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ select public.admin_set_deactivated('24700000-0000-4000-8000-000000000009', true, 'a good reason') $$,
  '22023', null, 'another admin cannot be disabled here');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select tests.w247_set('kid1', true) $$, '42501', null, 'a parent cannot');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select tests.w247_set('parent1', true) $$, '42501', null, 'nor a kid');

-- A parent is disabled ---------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select isnt(tests.w247_set('parent1', true), null, 'an admin disables a parent');
select results_eq($$ select deactivated_at is null, parent_disabled from public.admin_people(p_id => tests.uid('kid1')) $$,
  $$ values (true, true) $$, 'the kid''s own row is not marked, and the people page says why the kid is stopped');
select tests.clear_authentication();
select is((select count(*) from auth.sessions where user_id in (tests.uid('parent1'), tests.uid('kid1'))), 0::bigint,
  'the parent and the kid are signed out');
select is((select count(*) from public.kid_sessions where kid_id = tests.uid('kid1')), 0::bigint, 'the kid''s device too');
select is((select count(*) from public.device_codes where kid_id = tests.uid('kid1') and used_at is null), 0::bigint,
  'and no code waits');
select is(tests.w247_guard('parent1', '24700000-0000-4000-8000-000000000001'), 'unauthenticated',
  'the old token is a dead session');
select is(tests.w247_guard('kid1', '24700000-0000-4000-8000-000000000002'), 'unauthenticated', 'the kid''s as well');
select is(tests.w247_guard('kid3', '24700000-0000-4000-8000-000000000003'), 'ok', 'another family goes on');

-- Signing in again, with the right password -----------------------------------------------------
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('24700000-0000-4000-8000-000000000004', tests.uid('parent1'), now(), now()),
  ('24700000-0000-4000-8000-000000000005', tests.uid('kid1'), now(), now());
insert into public.verified_sessions (session_id, user_id, method)
values ('24700000-0000-4000-8000-000000000004', tests.uid('parent1'), 'totp');
insert into public.kid_sessions (kid_id, device_id, session_id)
values (tests.uid('kid1'), 'device one', '24700000-0000-4000-8000-000000000005');
select is(tests.w247_guard('parent1', '24700000-0000-4000-8000-000000000004'), 'account_disabled',
  'a new session is told that the account is not available');
select is(tests.w247_guard('kid1', '24700000-0000-4000-8000-000000000005'), 'account_disabled', 'a kid''s too');
select is(public.session_strength(tests.uid('kid1'), '24700000-0000-4000-8000-000000000005'), null,
  'no session of a stopped kid has any strength');
select tests.authenticate_kid(tests.uid('kid1'));
select ok(not public.strong_session(), 'so strong_session() refuses');
select is_empty($$ select 1 from public.lessons $$, 'and the kid reads no lesson');
select is_empty($$ select 1 from public.my_access() $$, 'and has no access to report');
select tests.authenticate_as(tests.uid('parent1'));
select is_empty($$ select 1 from public.profiles where role = 'kid' $$, 'the parent reads no kid');
select tests.clear_authentication();
select is((select count(*) from public.notification_audience('kid_added', tests.uid('kid1'))), 0::bigint,
  'and nobody in the family is notified');

-- Repeats and the record -------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select isnt(tests.w247_set('parent1', true, 'another reason'), null, 'a repeat is answered');
select tests.clear_authentication();
select results_eq($$ select data ->> 'reason', actor_id from public.audit_log
  where action = 'user.deactivate' and entity_id = tests.uid('parent1')::text $$,
  $$ values ('a good reason', tests.uid('admin')) $$, 'and changes neither the record nor its reason');

-- A kid disabled on their own stays so when the parent is enabled ---------------------------------
select tests.authenticate_as(tests.uid('admin'));
select isnt(tests.w247_set('kid2', true), null, 'a kid is disabled');
select is(tests.w247_set('parent1', false, null), null, 'the parent is enabled again, with no reason needed');
select tests.clear_authentication();
select ok(public.account_active(tests.uid('parent1')) and public.account_active(tests.uid('kid1')),
  'the parent and the first kid are back');
select ok(not public.account_active(tests.uid('kid2')), 'the kid disabled on their own is not');
select is((select count(*) from public.profiles where parent_id = tests.uid('parent1')), 2::bigint, 'nothing was deleted');
select is(tests.w247_guard('parent1', '24700000-0000-4000-8000-000000000004'), 'ok', 'the parent''s session works again');
select ok(not has_function_privilege('authenticated', 'public.account_active(uuid)', 'execute'),
  'account_active() is not for clients');
select ok(not has_function_privilege('anon', 'public.admin_set_deactivated(uuid, boolean, text)', 'execute'),
  'nor admin_set_deactivated() for anon');

select * from finish();
rollback;
