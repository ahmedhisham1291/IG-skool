-- W29: kids' internal addresses are random and the kid domain stays closed (F-14).
begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

select tests.make_world();

create function pg_temp.add_user(p_id uuid, p_email text, p_meta jsonb default '{"provider": "email"}')
returns void language sql as $$
  insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email, p_meta, '{}', now(), now())
$$;

select throws_ok(
  $$ select pg_temp.add_user('61000000-0000-4000-8000-000000000001', 'some_kid@kids.igskool.invalid') $$,
  '42501', null, 'a sign-up cannot take a username-style kid address'
);
select throws_ok(
  $$ select pg_temp.add_user('61000000-0000-4000-8000-000000000002', 'Some_Kid@KIDS.igskool.invalid') $$,
  '42501', null, 'nor in other letter case'
);
select lives_ok(
  $$ select pg_temp.add_user('61000000-0000-4000-8000-000000000003',
       'kid-0123456789abcdef0123456789abcdef@kids.igskool.invalid',
       '{"role": "kid", "username": "rand_kid", "parent_id": "10000000-0000-4000-8000-000000000005"}') $$,
  'create-kid''s random address is accepted'
);
select throws_ok(
  $$ update auth.users set email = 'kid-ffffffffffffffffffffffffffffffff@kids.igskool.invalid'
     where id = tests.uid('parent1') $$,
  '42501', null, 'an adult cannot move into the kid domain'
);
select throws_ok(
  $$ update auth.users set email_change = 'kid-ffffffffffffffffffffffffffffffff@kids.igskool.invalid'
     where id = tests.uid('parent1') $$,
  '42501', null, 'nor ask to'
);
select throws_ok(
  $$ update auth.users set email = 'kid-eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee@kids.igskool.invalid'
     where id = '61000000-0000-4000-8000-000000000003' $$,
  '42501', null, 'a kid''s random address never changes'
);
select is(
  (select count(*)::integer from auth.users
   where email ~* '@kids\.igskool\.invalid$' and email !~ '^kid-[0-9a-f]{32}@kids\.igskool\.invalid$'),
  0, 'no kid-domain address derived from a username is left'
);

select * from finish();
rollback;
