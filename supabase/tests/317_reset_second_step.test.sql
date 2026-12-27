-- An admin's reset of a second step is one transaction with its audit row (review A-47).
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

create function pg_temp.left_of(p_user uuid) returns text language sql as $$
  select concat_ws(' ',
    (select count(*) from public.whatsapp_steps where user_id = p_user),
    (select count(*) from public.totp_steps where user_id = p_user),
    (select count(*) from public.verified_sessions where user_id = p_user),
    (select count(*) from auth.sessions where user_id = p_user))
$$;
create function pg_temp.sign_in(p_user uuid) returns void language sql as $$
  with s as (insert into auth.sessions (id, user_id) values (gen_random_uuid(), p_user) returning id)
  insert into public.verified_sessions (session_id, user_id, method) select id, p_user, 'totp' from s
$$;
create function pg_temp.audited() returns setof jsonb language sql as $$
  select data from public.audit_log where action = 'user.reset_two_step' order by created_at, data::text desc
$$;

select ok(
  not has_function_privilege('authenticated', 'public.reset_second_step(uuid, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.reset_second_step(uuid, uuid)', 'execute'),
  'clients cannot call it'
);

delete from public.whatsapp_steps; delete from public.totp_steps;
delete from public.verified_sessions; delete from auth.sessions;
insert into public.whatsapp_steps (user_id, phone_e164, verified_at) values
  (tests.uid('teacher1'), '+201000000317', now()), (tests.uid('teacher2'), '+201000000318', now());
insert into public.totp_steps (user_id, secret_enc, confirmed_at) values
  (tests.uid('teacher1'), 'an encrypted phrase', now()), (tests.uid('teacher2'), null, null);
select pg_temp.sign_in(tests.uid('teacher1')), pg_temp.sign_in(tests.uid('teacher2'));
select is(pg_temp.left_of(tests.uid('teacher1')), '1 1 1 1', 'a teacher with both methods, signed in');

-- The sessions cannot be ended the first time --------------------------------------------------------
create function pg_temp.refuse() returns trigger language plpgsql as
  $$ begin raise exception 'no answer' using errcode = 'P0001'; end $$;
create trigger refuse_once before delete on auth.sessions for each row execute function pg_temp.refuse();
select throws_ok(
  $$ select public.reset_second_step(tests.uid('teacher1'), tests.uid('admin')) $$, 'P0001', null,
  'a reset that cannot sign the person out fails');
select is(pg_temp.left_of(tests.uid('teacher1')), '1 1 1 1', 'and has removed nothing');
select is((select count(*) from pg_temp.audited()), 0::bigint, 'nor said so');
drop trigger refuse_once on auth.sessions;

select is(public.reset_second_step(tests.uid('teacher1'), tests.uid('admin')), array['whatsapp', 'totp'],
  'the repeat removes both');
select is(pg_temp.left_of(tests.uid('teacher1')), '0 0 0 0', 'and signs out everywhere');
select results_eq($$ select actor_id, entity, entity_id, data from public.audit_log where action = 'user.reset_two_step' $$,
  $$ values (tests.uid('admin'), 'profiles', tests.uid('teacher1')::text, '{"removed_methods": ["whatsapp", "totp"]}'::jsonb) $$,
  'the audit row names the methods and the admin');

-- A second reset, after a new sign-in -----------------------------------------------------------------
select pg_temp.sign_in(tests.uid('teacher1'));
select is(public.reset_second_step(tests.uid('teacher1'), tests.uid('admin')) || pg_temp.left_of(tests.uid('teacher1')),
  array['0 0 0 0'], 'a second reset removes no method and still ends the sessions');
select is(public.reset_second_step(tests.uid('teacher2'), tests.uid('admin')) || pg_temp.left_of(tests.uid('teacher2')),
  array['whatsapp', '0 0 0 0'], 'a method that was only started goes too, and is not named');

select * from finish();
rollback;
