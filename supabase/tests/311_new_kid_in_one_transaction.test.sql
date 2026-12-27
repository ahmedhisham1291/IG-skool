-- A-38 (adr 0130): a kid made by the functions gets its profile, year, consent, audit row, notice
-- and paid place in the transaction in which Auth makes the user, or does not exist at all.
begin;
create extension if not exists pgtap with schema extensions;

select plan(37);

select tests.make_world();

create function tests.a38_id(p_n integer) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-000000038' || lpad(p_n::text, 3, '0'))::uuid
$$;
create function tests.a38_version() returns text language sql stable as $$
  select value ->> 'version' from public.app_settings where key = 'consent.guardian'
$$;
create function tests.a38_meta(p_n integer, p_parent uuid, p_by uuid, p_change jsonb default '{}')
returns jsonb language sql stable as $$
  select jsonb_build_object('role', 'kid', 'username', 't_a38_' || p_n, 'parent_id', p_parent,
    'display_name', 'Omar', 'new_kid', jsonb_build_object('by', p_by, 'school_year', 9,
      'consent_text_version', tests.a38_version()) || p_change)
$$;
create function tests.a38_insert(p_n integer, p_meta jsonb) returns void language sql as $$
  insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', tests.a38_id(p_n), 'authenticated', 'authenticated',
    'kid-' || lpad(p_n::text, 32, '0') || '@kids.igskool.invalid', p_meta, '{}', now(), now())
$$;
-- As the Auth admin API does, in one transaction: the user without a role, then its app_metadata.
create function tests.a38_make(p_n integer, p_meta jsonb) returns void language plpgsql as $$
begin
  perform tests.a38_insert(p_n, '{"provider": "email"}');
  update auth.users set raw_app_meta_data = raw_app_meta_data || p_meta where id = tests.a38_id(p_n);
end;
$$;

-- A paying family ---------------------------------------------------------------------------------
insert into public.subscriptions (parent_id, plan_id, status, provider, provider_ref, current_period_end)
select tests.uid('parent2'), p.id, 'active', 'mock', 'a38 subscription', now() + interval '20 days'
from public.plans p where p.level = 3 order by p.id limit 1;

select tests.a38_make(1, tests.a38_meta(1, tests.uid('parent2'), tests.uid('parent2')));
select results_eq(
  $$ select role::text, username, parent_id, display_name, school_year::integer from public.profiles where id = tests.a38_id(1) $$,
  $$ values ('kid', 't_a38_1', tests.uid('parent2'), 'Omar', 9) $$, 'the profile has its year at once');
select results_eq(
  $$ select parent_id, text_version, method, recorded_by from public.consents where kid_id = tests.a38_id(1) $$,
  $$ values (tests.uid('parent2'), tests.a38_version(), 'parent', null::uuid) $$, 'and the parent''s consent');
select results_eq(
  $$ select action, actor_id from public.audit_log where entity_id = tests.a38_id(1)::text $$,
  $$ values ('kid.create', tests.uid('parent2')) $$, 'and the audit row');
select is((select kind from public.entitlements where user_id = tests.a38_id(1)), 'pro', 'and its paid place');
select is((select raw_app_meta_data from auth.users where id = tests.a38_id(1)),
  jsonb_build_object('provider', 'email', 'role', 'kid', 'username', 't_a38_1', 'parent_id', tests.uid('parent2'),
    'display_name', 'Omar'), 'the details do not stay in the app_metadata, which every token carries');

-- An admin, under a parent and for the admin's own account ----------------------------------------
select tests.a38_make(2, tests.a38_meta(2, tests.uid('parent1'), tests.uid('admin')));
select results_eq(
  $$ select parent_id, method, recorded_by from public.consents where kid_id = tests.a38_id(2) $$,
  $$ values (tests.uid('parent1'), 'admin', tests.uid('admin')) $$, 'an admin''s says who recorded it');
select is((select count(*) from public.notification_events where kind = 'kid_added' and entity_id = tests.a38_id(2)),
  1::bigint, 'and tells the parent');
select is((select raw_app_meta_data::text ~ tests.uid('admin')::text from auth.users where id = tests.a38_id(2)),
  false, 'the kid''s tokens do not name the admin');
select tests.a38_insert(3, tests.a38_meta(3, tests.uid('admin'), tests.uid('admin')));
select is((select method from public.consents where kid_id = tests.a38_id(3)), 'parent', 'an admin''s own kid works too');

-- The same as Auth really does it, in two statements: the adder's own kid is first a parent's
-- profile, which the second statement makes a kid under the admin (W416).
update public.app_settings set value = '1' where key = 'family.max_kids';
select lives_ok($$ select tests.a38_make(6, tests.a38_meta(6, tests.uid('admin'), tests.uid('admin'))) $$,
  'an admin adds a kid to their own account the way Auth makes it');
select results_eq(
  $$ select role::text, username, parent_id, school_year::integer from public.profiles where id = tests.a38_id(6) $$,
  $$ values ('kid', 't_a38_6', tests.uid('admin'), 9) $$, 'the kid is the admin''s, with its year');
select results_eq(
  $$ select parent_id, method, recorded_by from public.consents where kid_id = tests.a38_id(6) $$,
  $$ values (tests.uid('admin'), 'parent', null::uuid) $$, 'with the admin''s own consent');
select results_eq(
  $$ select action, actor_id from public.audit_log where entity_id = tests.a38_id(6)::text $$,
  $$ values ('kid.create', tests.uid('admin')) $$, 'and the audit row');
select lives_ok($$ select tests.a38_make(7, tests.a38_meta(7, tests.uid('admin'), tests.uid('admin'))) $$,
  'and one more than a family may have');
select throws_ok($$ select tests.a38_make(8, tests.a38_meta(8, tests.uid('parent2'), tests.uid('parent2'))) $$,
  '23514', 'a family can have at most 1 kids', 'a parent at the limit is still refused');
select throws_ok($$ select tests.a38_make(8, tests.a38_meta(8, tests.uid('parent2'), tests.uid('admin'))) $$,
  '23514', 'a family can have at most 1 kids', 'also when an admin adds the kid');
update public.app_settings set value = '10' where key = 'family.max_kids';
select throws_ok($$ select tests.a38_make(8, tests.a38_meta(8, tests.uid('editor'), tests.uid('editor'))) $$,
  '23514', 'a kid''s parent must be a parent or an admin', 'an editor cannot have kids');
select throws_ok($$ select tests.a38_make(8, tests.a38_meta(8, tests.uid('kid1'), tests.uid('admin'))) $$,
  '23514', 'a kid''s parent must be a parent or an admin', 'nor can a kid');
select is_empty($$ select 1 from auth.users where id = tests.a38_id(8) $$, 'and nothing of these is left');

-- A kid that exists is never moved under an admin, whoever made it ---------------------------------
select throws_ok($$ update public.profiles set parent_id = tests.uid('admin') where id = tests.a38_id(1) $$,
  '23514', 'a kid is not moved under an admin', 'not a parent''s kid');
select throws_ok($$ update public.profiles set parent_id = tests.uid('admin') where id = tests.a38_id(2) $$,
  '23514', 'a kid is not moved under an admin', 'nor one an admin added under a parent');
select tests.create_user(tests.a38_id(9), 'admin');
select throws_ok($$ update public.profiles set parent_id = tests.a38_id(9) where id = tests.a38_id(6) $$,
  '23514', 'a kid is not moved under an admin', 'nor one admin''s kid under another');
-- Nobody signed in can write the two columns, so nobody can turn an account into a kid.
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ update public.profiles set role = 'kid', parent_id = tests.uid('admin'), username = 't_a38_x'
  where id = tests.uid('parent2') $$, '42501', null, 'an admin cannot make a parent a kid');
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok($$ update public.profiles set role = 'kid', parent_id = tests.uid('admin'), username = 't_a38_x'
  where id = tests.uid('parent2') $$, '42501', null, 'nor can a parent themselves');
select tests.clear_authentication();

-- Auth may one day insert the user with its app_metadata in one statement --------------------------
select tests.a38_insert(4, tests.a38_meta(4, tests.uid('parent2'), tests.uid('parent2')));
select is((select count(*) from public.consents where kid_id = tests.a38_id(4)), 1::bigint,
  'the consent is stored on an insert as well, once');
select is((select raw_app_meta_data ? 'new_kid' from auth.users where id = tests.a38_id(4)), false,
  'and the details are gone');

-- Whatever fails, nothing is left ------------------------------------------------------------------
select throws_ok(format('select tests.a38_make(5, tests.a38_meta(5, %L, %L, %L))', tests.uid('parent2'),
  tests.uid('parent2'), '{"consent_text_version": "no such version"}'), '23503', null, 'an unknown consent version is refused');
select throws_ok(format('select tests.a38_make(5, tests.a38_meta(5, %L, %L, %L))', tests.uid('parent2'),
  tests.uid('parent2'), '{"consent_text_version": null}'), '22023', null, 'so is none');
select throws_ok(format('select tests.a38_make(5, tests.a38_meta(5, %L, %L, %L))', tests.uid('parent2'),
  tests.uid('parent2'), '{"by": null}'), '22023', null, 'and nobody as the one who adds');
select throws_ok(format('select tests.a38_make(5, tests.a38_meta(5, %L, %L))', tests.uid('parent2'),
  tests.uid('parent1')), '42501', null, 'and another parent');
select throws_ok(format('select tests.a38_make(5, tests.a38_meta(5, %L, %L) || %L)', tests.uid('parent2'),
  tests.uid('parent2'), '{"role": "teacher", "parent_id": null}'), '42501', null, 'and an account that is no kid');
select is_empty($$ select 1 from auth.users where id = tests.a38_id(5) $$, 'no user is left');
select is_empty($$ select 1 from public.profiles where id = tests.a38_id(5) $$, 'no profile');
select is_empty($$ select 1 from public.audit_log where entity_id = tests.a38_id(5)::text $$, 'no audit row');

-- Who may call it ----------------------------------------------------------------------------------
select ok(not has_function_privilege('anon', 'public.finish_new_kid(uuid, jsonb)', 'execute'), 'not anon');
select ok(not has_function_privilege('authenticated', 'public.finish_new_kid(uuid, jsonb)', 'execute'), 'not a signed-in user');
select ok(not has_function_privilege('service_role', 'public.finish_new_kid(uuid, jsonb)', 'execute'),
  'nor the functions: only the triggers');

select * from finish();
rollback;
