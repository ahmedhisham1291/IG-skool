-- No password typed at sign-up survives the confirmation of the address (docs/adr/0132).
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();

create function pg_temp.password_of(p_user uuid) returns text language sql as $$
  select encrypted_password from auth.users where id = p_user
$$;
create function pg_temp.told(p_user uuid) returns integer language sql as $$
  select count(*)::integer from public.notification_events e
  join public.audit_log a on a.id = e.entity_id
  where e.kind = 'password_changed' and a.entity_id = p_user::text
$$;
-- A sign-up as Auth makes it: a user with a password, not confirmed, and an email sent.
create function pg_temp.sign_up(p_id uuid, p_password text, p_sent boolean default true) returns void
language plpgsql as $$
begin
  perform tests.create_user(p_id, 'parent');
  update auth.users set email_confirmed_at = null, confirmation_sent_at = case when p_sent then now() end
  where id = p_id;
  update auth.users set encrypted_password = p_password where id = p_id;
end $$;
\set new '''72000000-0000-4000-8000-000000000001'''
\set made '''72000000-0000-4000-8000-000000000002'''
\set invited '''72000000-0000-4000-8000-000000000003'''
\set both '''72000000-0000-4000-8000-000000000004'''

select ok(
  not has_function_privilege('authenticated', 'public.end_sign_up_password()', 'execute')
  and not has_function_privilege('anon', 'public.end_sign_up_password()', 'execute'),
  'no client may call it'
);

-- A self-made account ----------------------------------------------------------------------------
select pg_temp.sign_up(:new, 'a planted hash');
update auth.users set last_sign_in_at = now() where id = :new;
select is(pg_temp.password_of(:new), 'a planted hash', 'before the confirmation nothing is touched');
delete from public.audit_log;
delete from public.notification_events;
update auth.users set email_confirmed_at = now() where id = :new;
select is(pg_temp.password_of(:new), '', 'the confirmation ends the password of the sign-up');
select is(pg_temp.told(:new), 0, 'which is no news');
update auth.users set encrypted_password = 'the hash of the owner' where id = :new;
select is(pg_temp.password_of(:new), 'the hash of the owner', 'the password set after it stays');
select is(pg_temp.told(:new), 0, 'and a new parent is not told of their own first password');
update auth.users set encrypted_password = 'a later hash' where id = :new;
select is(pg_temp.told(:new), 1, 'a later change is told');

-- A confirmed account ------------------------------------------------------------------------------
update auth.users set last_sign_in_at = now(), confirmation_sent_at = now() where id = :new;
update auth.users set email = 'another@test.invalid', email_confirmed_at = now() + interval '1 minute'
where id = :new;
select is(pg_temp.password_of(:new), 'a later hash', 'a sign-in, a new email or a second confirmation change nothing');

-- An account an administrator makes confirmed: Auth inserts, then confirms, and sends nothing --------
select pg_temp.sign_up(:made, 'the hash an admin set', false);
update auth.users set email_confirmed_at = now() where id = :made;
select is(pg_temp.password_of(:made), 'the hash an admin set', 'an account made by an administrator keeps its password');
update auth.users set encrypted_password = 'a staff hash' where id in (tests.uid('admin'), tests.uid('teacher1'));
update auth.users set last_sign_in_at = now() where id in (tests.uid('admin'), tests.uid('teacher1'));
select is(pg_temp.password_of(tests.uid('admin')), 'a staff hash', 'an admin keeps theirs');
select is(pg_temp.password_of(tests.uid('teacher1')), 'a staff hash', 'and a teacher');

-- An invited parent: no password until the link is opened, then their own ----------------------------
select pg_temp.sign_up(:invited, null);
update auth.users set invited_at = now() where id = :invited;
update auth.users set email_confirmed_at = now() where id = :invited;
select is(pg_temp.password_of(:invited), null, 'an invited parent without a password is left alone');
update auth.users set encrypted_password = 'the hash they chose' where id = :invited;
select is(pg_temp.password_of(:invited), 'the hash they chose', 'and keeps the one they choose');

-- A password set in the same statement is the confirming person's --------------------------------------
select pg_temp.sign_up(:both, 'a planted hash');
update auth.users set email_confirmed_at = now(), encrypted_password = 'set with it' where id = :both;
select is(pg_temp.password_of(:both), 'set with it', 'a password set with the confirmation stays');

-- Kids ---------------------------------------------------------------------------------------------------
update auth.users set email_confirmed_at = null, confirmation_sent_at = now() where id = tests.uid('kid1');
update auth.users set email_confirmed_at = now() where id = tests.uid('kid1');
select is(pg_temp.password_of(tests.uid('kid1')), '', 'a kid has none before and after');
select ok(
  exists (select 1 from public.profiles where id = tests.uid('kid1') and role = 'kid' and deactivated_at is null),
  'and stays a kid'
);

-- An account in use without a password (Apple or Google) gets its first one by a reset ---------------------
update auth.users set encrypted_password = '' where id = tests.uid('parent2');
insert into public.parent_sessions (parent_id, device_id, session_id, platform)
values (tests.uid('parent2'), 'phone hash', gen_random_uuid(), 'app');
select is(pg_temp.told(tests.uid('parent2')), 0, 'a password that ends is no new password');
update auth.users set encrypted_password = 'a first hash' where id = tests.uid('parent2');
select is(pg_temp.told(tests.uid('parent2')), 1, 'the first password of an account in use is told');

select * from finish();
rollback;
