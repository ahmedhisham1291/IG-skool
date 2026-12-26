-- Review 15 Dec morning, second reading of the SQL (migration 20261215120100).
-- B-8: admin_people lists the second steps from whatsapp_steps and totp_steps (Supabase MFA is
-- off, so auth.mfa_factors is always empty), and stays admin only with a strong session.
-- B-9: the daily prune deletes expired kid sign-in codes and Auth's old audit trail; the
-- 10-minute housekeeping no longer scans auth.audit_log_entries.
-- B-10: sync_unit_test locks the assessment before the content_unit_tests row, as a staff hide
-- does. The race itself needs two sessions and is not shown here: the lock order is read from the
-- function's source (as 201 does) and its answers are pinned.
-- B-12: every change of a plan's columns is audited.
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

select tests.make_world();

create function pg_temp.src(p_name text) returns text language sql as $$
  select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = p_name $$;

-- B-8: second steps in admin_people -----------------------------------------------------------------
insert into public.whatsapp_steps (user_id, phone_e164, verified_at)
values (tests.uid('parent1'), '+201001234821', now());
insert into public.totp_steps (user_id, secret_enc, confirmed_at)
values (tests.uid('parent1'), 'v1.sealed words', now());
insert into public.whatsapp_steps (user_id, pending_phone_e164, pending_expires_at)
values (tests.uid('parent2'), '+201001239999', now() + interval '10 minutes');
insert into public.totp_steps (user_id, pending_secret_enc, pending_expires_at)
values (tests.uid('parent2'), 'v1.pending words', now() + interval '10 minutes');

select tests.authenticate_as(tests.uid('admin'));
select is(
  (select second_steps from public.admin_people(p_id => tests.uid('parent1'))),
  array['phone', 'totp'],
  'a verified WhatsApp number and a confirmed authenticator app are both listed'
);
select is(
  (select second_steps from public.admin_people(p_id => tests.uid('parent2'))),
  '{}'::text[],
  'a set-up that was never confirmed is not listed'
);
select is_empty(
  format($$ select 1 from public.admin_people(p_id => %L) p
            where row(p.*)::text ~ '(1234821|sealed)' $$, tests.uid('parent1')),
  'no number and no secret leaves the function'
);
select is(
  (select second_steps from public.admin_people(p_id => tests.uid('kid1'))),
  '{}'::text[],
  'a kid has no second step'
);
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.admin_people() $$, '42501', null,
  'an admin without a strong session is refused');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.admin_people() $$, '42501', null,
  'a parent with both steps is still refused');
select tests.clear_authentication();
select ok(pg_temp.src('admin_people') !~ 'mfa_factors', 'admin_people no longer reads auth.mfa_factors');

-- B-9: retention ------------------------------------------------------------------------------------
insert into public.device_codes (kid_id, created_by, code_hash, created_at, expires_at) values
  (tests.uid('kid1'), tests.uid('parent1'), repeat('b', 64), now() - interval '2 days 10 minutes', now() - interval '2 days'),
  (tests.uid('kid2'), tests.uid('parent1'), repeat('c', 64), now() - interval '70 minutes', now() - interval '1 hour');
insert into auth.audit_log_entries (id, payload, created_at) values
  ('20215000-0000-4000-8000-000000000001', '{}'::json, now() - interval '100 days'),
  ('20215000-0000-4000-8000-000000000002', '{}'::json, now() - interval '10 days');

select public.housekeeping_if_due();
select ok(
  exists (select 1 from auth.audit_log_entries where id = '20215000-0000-4000-8000-000000000001'),
  'the 10-minute housekeeping leaves Auth''s audit trail alone'
);
select ok(pg_temp.src('housekeeping_if_due') !~ 'audit_log_entries',
  'housekeeping_if_due does not touch auth.audit_log_entries');

select is(
  public.prune_old_rows() - 'notifications' - 'notification_events' - 'push_tickets' - 'audit_log',
  '{"device_codes": 1, "auth_audit_log": 1, "trial_memory": 0, "cron_run_details": 0}'::jsonb,
  'the daily prune deletes one old code and one old Auth audit entry'
);
select is(
  (select array_agg(code_hash) from public.device_codes where code_hash in (repeat('b', 64), repeat('c', 64))),
  array[repeat('c', 64)],
  'a code that expired two days ago is gone, one that expired an hour ago stays'
);
select is(
  (select array_agg(id::text) from auth.audit_log_entries
   where id in ('20215000-0000-4000-8000-000000000001', '20215000-0000-4000-8000-000000000002')),
  array['20215000-0000-4000-8000-000000000002'],
  'Auth audit entries inside 90 days stay'
);

-- B-10: sync_unit_test lock order and answers ------------------------------------------------------
select ok(split_part(pg_temp.src('sync_unit_test'), 'for update', 1)
    ~ 'from public\.assessments a where a\.id = v_recorded\s*$',
  'sync_unit_test locks the assessment first, in the statement that reads it');
select ok(split_part(pg_temp.src('sync_unit_test'), 'for update', 2)
    ~ '^\s*;\s*select u\.\* into v_known from public\.content_unit_tests u where u\.unit_key = p_unit_key\s*$',
  'and only then the content_unit_tests row');

create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to service_role;
insert into saved values ('test', jsonb_build_object(
  'format', 'ig-skool/unit-test', 'version', 1, 'title', 'Unit test',
  'questions', '[]'::jsonb, 'items', '[]'::jsonb));
insert into saved values ('items', jsonb_build_array(jsonb_build_object('question_id', tests.uid('question1'))));

set local role service_role;
insert into saved select 'first', public.sync_unit_test('year-8/01-locks', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test'), (select j from saved where name = 'items'), repeat('a', 64));
reset role;
create function pg_temp.exam() returns uuid language sql as $$
  select (j ->> 'assessment_id')::uuid from saved where name = 'first' $$;
select is((select j ->> 'created' from saved where name = 'first'), 'true', 'a first import makes the exam');
select is((select published from public.assessments where id = pg_temp.exam()), false, 'as a draft');

update public.assessments set published = true where id = pg_temp.exam();
set local role service_role;
insert into saved select 'second', public.sync_unit_test('year-8/01-locks', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test'), (select j from saved where name = 'items'), repeat('b', 64));
reset role;
select is((select j from saved where name = 'second'),
  jsonb_build_object('assessment_id', pg_temp.exam()::text, 'created', false),
  'a second import updates the same exam');
select is((select published from public.assessments where id = pg_temp.exam()), true,
  'a published unit test stays published');

update public.assessments set published = false where id = pg_temp.exam();
set local role service_role;
select lives_ok($$ select public.sync_unit_test('year-8/01-locks', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test'), (select j from saved where name = 'items'), repeat('c', 64)) $$,
  'a third import runs');
reset role;
select is((select published from public.assessments where id = pg_temp.exam()), false,
  'a unit test hidden by staff stays hidden');

-- B-12: plan changes ----------------------------------------------------------------------------------
create temporary table plan_audits on commit drop as
  select count(*) as n from public.audit_log where entity = 'plans' and action = 'plans.update';
update public.plans set billing_interval = 'year' where code = 'pro1.monthly';
select is(
  (select count(*) from public.audit_log where entity = 'plans' and action = 'plans.update') - (select n from plan_audits),
  1::bigint,
  'changing a plan''s billing interval adds exactly one plans.update entry'
);
select is(
  (select array[data #>> '{old,billing_interval}', data #>> '{new,billing_interval}'] from public.audit_log
   where entity = 'plans' and action = 'plans.update' order by created_at desc, id desc limit 1),
  array['month', 'year'],
  'the entry records the old and the new interval'
);

select * from finish();
rollback;
