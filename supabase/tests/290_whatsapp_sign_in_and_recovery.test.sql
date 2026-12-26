-- Sign-in by WhatsApp number and recovery by either channel (docs/adr/0131).
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();

-- The tables: nobody but the service role ------------------------------------------------------
select ok(
  not has_table_privilege('authenticated', 'public.password_resets', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.password_resets', 'select,insert,update,delete')
  and not has_table_privilege('authenticated', 'public.email_changes', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.email_changes', 'select,insert,update,delete'),
  'clients cannot touch reset tickets or email changes'
);
select ok(
  (select bool_and(c.relrowsecurity) from pg_class c
   where c.oid in ('public.password_resets'::regclass, 'public.email_changes'::regclass)),
  'row-level security is on'
);
select ok(
  not has_function_privilege('anon', 'public.find_parent_by_phone(text)', 'execute')
  and not has_function_privilege('authenticated', 'public.find_parent_by_phone(text)', 'execute')
  and not has_function_privilege('authenticated', 'public.session_proved_email(uuid, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.note_account_change(uuid, text, jsonb)', 'execute'),
  'clients cannot call the helpers'
);

-- A number stands for its parent ---------------------------------------------------------------
insert into public.whatsapp_steps (user_id, phone_e164, verified_at)
values (tests.uid('parent1'), '+201001234821', now()), (tests.uid('teacher1'), '+201001234822', now());
insert into public.whatsapp_steps (user_id, pending_phone_e164, pending_expires_at)
values (tests.uid('parent2'), '+201001234823', now() + interval '10 minutes');
select is(public.find_parent_by_phone('+201001234821'), tests.uid('parent1'), 'a verified number of a parent');
select is(public.find_parent_by_phone('+201001234822'), null, 'staff sign in by email only');
select is(public.find_parent_by_phone('+201001234823'), null, 'a pending number stands for nobody');
update public.profiles set deactivated_at = now() where id = tests.uid('parent1');
select is(public.find_parent_by_phone('+201001234821'), null, 'nor does a closed account''s');
update public.profiles set deactivated_at = null where id = tests.uid('parent1');

-- A session that began with a code by email ----------------------------------------------------
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('61000000-0000-4000-8000-000000000001', tests.uid('parent1'), now(), now()),
  ('61000000-0000-4000-8000-000000000002', tests.uid('parent1'), now(), now()),
  ('61000000-0000-4000-8000-000000000003', tests.uid('parent1'), now() - interval '2 hours', now());
insert into auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) values
  (gen_random_uuid(), '61000000-0000-4000-8000-000000000001', now(), now(), 'otp'),
  (gen_random_uuid(), '61000000-0000-4000-8000-000000000002', now(), now(), 'password'),
  (gen_random_uuid(), '61000000-0000-4000-8000-000000000003', now(), now(), 'otp');
select ok(public.session_proved_email(tests.uid('parent1'), '61000000-0000-4000-8000-000000000001'), 'a fresh email code');
select ok(not public.session_proved_email(tests.uid('parent1'), '61000000-0000-4000-8000-000000000002'), 'not a password');
select ok(not public.session_proved_email(tests.uid('parent1'), '61000000-0000-4000-8000-000000000003'), 'not an old one');
select ok(not public.session_proved_email(tests.uid('parent2'), '61000000-0000-4000-8000-000000000001'), 'not another account''s');

-- Notices ---------------------------------------------------------------------------------------
delete from public.audit_log;
delete from public.notification_events;
delete from public.app_settings where key = 'feature.whatsapp_codes';
update auth.users set encrypted_password = 'a first hash' where id = tests.uid('parent1');
delete from public.audit_log;
delete from public.notification_events;
update auth.users set encrypted_password = 'a second hash' where id = tests.uid('parent1');
select is(
  (select count(*)::int from public.audit_log a
   where a.action = 'account.password_changed' and a.entity_id = tests.uid('parent1')::text),
  1, 'every new password is in the audit log'
);
select is(
  (select array_agg(kind) from public.notification_events), array['password_changed'],
  'and is told to its owner, also while WhatsApp is off'
);
select public.note_account_change(tests.uid('parent1'), 'number_changed');
select is(
  (select count(*)::int from public.notification_events where kind = 'number_changed'), 0,
  'a number is not: it cannot be changed then'
);
delete from public.audit_log;
delete from public.notification_events;
insert into public.app_settings (key, value) values ('feature.whatsapp_codes', 'true');
update auth.users set encrypted_password = 'a third hash' where id = tests.uid('parent1');
select results_eq(
  $$ select x.user_id, x.recipient from public.notification_events e,
       lateral public.notification_audience(e.kind, e.entity_id) x where e.kind = 'password_changed' $$,
  $$ values (tests.uid('parent1'), 'self') $$,
  'with WhatsApp on, its owner alone is told'
);
update auth.users set encrypted_password = '' where id = tests.uid('parent2');
delete from public.audit_log;
update auth.users set encrypted_password = 'a first hash' where id = tests.uid('parent2');
select is((select count(*)::int from public.audit_log), 0, 'a first password is no change');
-- An Apple or Google account in use gets its first password by a reset.
update auth.users set encrypted_password = '' where id = tests.uid('parent1');
delete from public.audit_log;
delete from public.notification_events;
update auth.users set encrypted_password = 'a first hash' where id = tests.uid('parent1');
select is(
  (select count(*)::int from public.notification_events e join public.audit_log a on a.id = e.entity_id
   where e.kind = 'password_changed' and a.entity_id = tests.uid('parent1')::text),
  1, 'the first password of an account with a second step is told'
);
update public.whatsapp_steps set verified_at = null, phone_e164 = null where user_id = tests.uid('parent1');
insert into public.totp_steps (user_id, secret_enc, confirmed_at)
values (tests.uid('parent1'), 'sealed words', now())
on conflict (user_id) do update set secret_enc = excluded.secret_enc, confirmed_at = excluded.confirmed_at;
update auth.users set encrypted_password = '' where id = tests.uid('parent1');
delete from public.notification_events;
update auth.users set encrypted_password = 'another first hash' where id = tests.uid('parent1');
select is((select count(*)::int from public.notification_events), 1, 'also with an authenticator app alone');
select throws_ok(
  $$ select public.note_account_change(tests.uid('parent1'), 'role_changed') $$, '22023', null,
  'only the known changes'
);

-- Clean-up ---------------------------------------------------------------------------------------
insert into public.password_resets values (tests.uid('parent1'), repeat('a', 64), now() - interval '1 minute');
insert into public.email_changes values
  (tests.uid('parent1'), 'late@example.com', repeat('b', 64), now() - interval '1 minute');
select public.prune_second_steps();
select ok(
  not exists (select 1 from public.password_resets) and not exists (select 1 from public.email_changes),
  'the daily clean-up forgets what nobody finished'
);

select * from finish();
rollback;
