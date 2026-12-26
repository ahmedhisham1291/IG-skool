-- W243 (adr 0128): an admin's own kids, kids an admin adds under a parent, the consent an admin
-- records, and the parent's notifications. (246 belongs to the switch for teachers.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(41);

select tests.make_world();

create function tests.w243_id(p_n integer) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-000000243' || lpad(p_n::text, 3, '0'))::uuid
$$;
create function tests.w243_hash(p_name text) returns text language sql immutable as $$
  select encode(sha256(convert_to(p_name, 'UTF8')), 'hex')
$$;
create function tests.w243_code(p_kid uuid, p_by uuid, p_hash text) returns uuid language sql as $$
  insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
  values (p_kid, p_by, tests.w243_hash(p_hash), now() + interval '10 minutes') returning id
$$;
create function tests.w243_version() returns text language sql stable as $$
  select value ->> 'version' from public.app_settings where key = 'consent.guardian'
$$;

-- Who may be a kid's parent, and the limit --------------------------------------------------------
update public.app_settings set value = '1' where key = 'family.max_kids';
select lives_ok(format($$ select tests.create_user(tests.w243_id(1), 'kid', 't_w243_1', %L) $$, tests.uid('admin')),
  'an admin may be a kid''s parent');
select lives_ok(format($$ select tests.create_user(tests.w243_id(2), 'kid', 't_w243_2', %L) $$, tests.uid('admin')),
  'and the family limit does not count an admin''s kids');
select throws_ok(format($$ select tests.create_user(tests.w243_id(3), 'kid', 't_w243_3', %L) $$, tests.uid('parent2')),
  '23514', null, 'it still counts a parent''s');
update public.app_settings set value = '10' where key = 'family.max_kids';
select throws_ok(format($$ select tests.create_user(tests.w243_id(3), 'kid', 't_w243_3', %L) $$, tests.uid('editor')),
  '23514', null, 'an editor cannot be a kid''s parent');
select throws_ok(format($$ select tests.create_user(tests.w243_id(3), 'kid', 't_w243_3', %L) $$, tests.uid('kid1')),
  '23514', null, 'nor a kid');
select throws_ok(format($$ update public.profiles set role = 'editor' where id = %L $$, tests.uid('admin')),
  'IG003', null, 'an admin with kids stays an admin');
select throws_ok(format($$ update public.profiles set role = 'admin' where id = %L $$, tests.uid('parent1')),
  'IG003', null, 'a parent with kids stays a parent');
select tests.create_user(tests.w243_id(9), 'admin');
select lives_ok($$ update public.profiles set role = 'editor' where id = tests.w243_id(9) $$,
  'an admin without kids can get another role');
update public.profiles set role = 'admin' where id = tests.w243_id(9);

-- Kid codes ---------------------------------------------------------------------------------------
select tests.w243_code(tests.w243_id(1), tests.uid('admin'), 'w243 own');
select is((select kid_id from public.find_kid_code(tests.w243_hash('w243 own'))), tests.w243_id(1),
  'an admin''s code finds the admin''s own kid');
select tests.w243_code(tests.uid('kid1'), tests.uid('admin'), 'w243 for parent');
select is((select parent_id from public.find_kid_code(tests.w243_hash('w243 for parent'))), tests.uid('parent1'),
  'an admin''s code for a parent''s kid is found, with the parent');
select tests.w243_code(tests.uid('kid3'), tests.uid('parent1'), 'w243 stranger');
select is_empty($$ select 1 from public.find_kid_code(tests.w243_hash('w243 stranger')) $$,
  'a code made by another family''s parent is not');
update public.profiles set deactivated_at = now() where id = tests.uid('parent1');
select is_empty($$ select 1 from public.find_kid_code(tests.w243_hash('w243 for parent')) $$,
  'nor an admin''s code while the parent is disabled');
update public.profiles set deactivated_at = null where id = tests.uid('parent1');
select ok(public.use_kid_code((select id from public.device_codes where code_hash = tests.w243_hash('w243 own')), tests.w243_id(1)),
  'the code of an admin''s kid can be used');
select ok(public.complete_kid_sign_in((select id from public.device_codes where code_hash = tests.w243_hash('w243 own')),
  tests.w243_id(1), 'device key', gen_random_uuid()), 'and the sign-in completes');
select is_empty($$ select 1 from public.notification_audience('kid_signed_in',
  (select id from public.device_codes where code_hash = tests.w243_hash('w243 own'))) $$,
  'an admin has no inbox, so nobody is notified');

-- The consent an admin records --------------------------------------------------------------------
insert into public.consents (parent_id, kid_id, text_version)
values (tests.uid('admin'), tests.w243_id(1), tests.w243_version());
select is((select method from public.consents where kid_id = tests.w243_id(1)), 'parent',
  'a consent is the parent''s own unless it says otherwise');
select is_empty($$ select 1 from public.notification_events where kind = 'kid_added' $$, 'and raises nothing');
insert into public.consents (parent_id, kid_id, text_version, method, recorded_by, accepted_at)
values (tests.uid('parent1'), tests.uid('kid1'), tests.w243_version(), 'admin', tests.uid('admin'), now() + interval '1 second');
select is((select count(*) from public.notification_events where kind = 'kid_added' and entity_id = tests.uid('kid1')),
  1::bigint, 'one an admin recorded raises the parent''s notification');
select results_eq($$ select user_id, recipient from public.notification_audience('kid_added', tests.uid('kid1')) $$,
  $$ values (tests.uid('parent1'), 'parent') $$, 'for the parent only');
select throws_ok($$ insert into public.consents (parent_id, kid_id, text_version, method, recorded_by)
  values (tests.uid('parent1'), tests.uid('kid2'), tests.w243_version(), 'parent', tests.uid('admin')) $$,
  '23514', null, 'a consent the parent gave names no admin');
select throws_ok($$ insert into public.consents (parent_id, kid_id, text_version, method)
  values (tests.uid('parent1'), tests.uid('kid2'), tests.w243_version(), 'email') $$, '23514', null,
  'there is no third way');
delete from auth.users where id = tests.w243_id(9);
select is((select count(*) from public.consents where method = 'admin'), 1::bigint,
  'the record stays when another admin is deleted');

-- Nobody signed in writes a consent, an admin included ---------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ insert into public.consents (parent_id, kid_id, text_version, method)
  values (tests.uid('parent1'), tests.uid('kid2'), tests.w243_version(), 'admin') $$, '42501', null,
  'a parent cannot forge an admin-recorded consent');
select throws_ok($$ update public.consents set method = 'parent' $$, '42501', null, 'nor rewrite one');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ insert into public.consents (parent_id, kid_id, text_version, method)
  values (tests.uid('parent1'), tests.uid('kid2'), tests.w243_version(), 'admin') $$, '42501', null,
  'an admin writes none directly either');

-- What the parent reads ---------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is((select recorded_by_admin from public.kid_consent(tests.uid('kid1'))), true,
  'the parent sees that an admin recorded it');
select ok((select char_length(words) > 100 and version = tests.w243_version() from public.kid_consent(tests.uid('kid1'))),
  'with the words of that version');
select throws_ok($$ select * from public.kid_consent(tests.uid('kid3')) $$, '42501', null,
  'not for another family''s kid');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.kid_consent(tests.uid('kid1')) $$, '42501', null, 'a kid does not read it');
select tests.authenticate_as(tests.uid('admin'));
select isnt_empty($$ select 1 from public.kid_consent(tests.uid('kid1')) $$, 'an admin does');
select tests.clear_authentication();
select ok(not has_function_privilege('anon', 'public.kid_consent(uuid)', 'execute'), 'anon cannot call kid_consent()');

-- An admin's code for a parent's kid --------------------------------------------------------------
select public.record_admin_kid_code(tests.uid('admin'), tests.uid('kid1'));
select public.record_admin_kid_code(tests.uid('admin'), tests.uid('kid1'));
select is((select count(*) from public.audit_log where action = 'device_code.create_for_parent'
  and actor_id = tests.uid('admin') and entity_id = tests.uid('kid1')::text), 2::bigint, 'each code is audited');
select is((select count(*) from public.notification_events where kind = 'kid_code_made'), 2::bigint,
  'and each one raises a notification');
select results_eq($$ select a.user_id, a.recipient, a.kid_id from public.notification_events e
  cross join lateral public.notification_audience(e.kind, e.entity_id) a where e.kind = 'kid_code_made' $$,
  $$ values (tests.uid('parent1'), 'parent', tests.uid('kid1')), (tests.uid('parent1'), 'parent', tests.uid('kid1')) $$,
  'for the kid''s parent, also when the code itself is gone');
select ok(not has_function_privilege('authenticated', 'public.record_admin_kid_code(uuid, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.record_admin_kid_code(uuid, uuid)', 'execute'),
  'record_admin_kid_code(): the service role only');

-- invite_target() -------------------------------------------------------------------------------
select is((select invited from public.invite_target((select email from auth.users where id = tests.uid('parent1')))),
  false, 'a person who signed up alone was not invited');
update auth.users set invited_at = now(), email_confirmed_at = null where id = tests.uid('parent2');
select results_eq($$ select role, confirmed, invited from public.invite_target(
  (select email from auth.users where id = tests.uid('parent2'))) $$, $$ values ('parent', false, true) $$,
  'an invited parent who has not opened the link is told apart');
select is_empty($$ select 1 from public.invite_target('nobody@example.com') $$, 'an unknown address finds nothing');
select ok(not has_function_privilege('authenticated', 'public.invite_target(text)', 'execute')
  and not has_function_privilege('anon', 'public.invite_target(text)', 'execute')
  and has_function_privilege('service_role', 'public.invite_target(text)', 'execute'),
  'invite_target(): the service role only');
select ok(public.may_have_kids('parent') and public.may_have_kids('admin') and not public.may_have_kids('editor')
  and not public.may_have_kids('teacher') and not public.may_have_kids('kid'), 'parents and admins have kids');
select ok(not has_function_privilege('authenticated', 'public.tell_parent_of_kid()', 'execute'),
  'the trigger function is not callable');

select * from finish();
rollback;
