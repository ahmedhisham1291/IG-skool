-- Review 20 Dec morning (accounts, finding 2): a child has at most one unused sign-in code. The table
-- holds the rule (a unique index on device_codes (kid_id) where used_at is null), issue_device_code()
-- calls for one child wait for each other, and restore_kid_code() leaves a code used when a newer
-- one was made meanwhile. Two calls at once are shown with two connections in the pull request.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();

create function pg_temp.unused(p_kid uuid)
returns text[]
language sql
as $$
  select coalesce(array_agg(d.code_hash order by d.code_hash), '{}')
  from public.device_codes d where d.kid_id = p_kid and d.used_at is null
$$;

-- The table refuses a second unused code for one child. ---------------------------------------------
insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
values (tests.uid('kid1'), tests.uid('parent1'), repeat('1', 64), now() + interval '10 minutes');
select throws_ok(
  $$ insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
     values (tests.uid('kid1'), tests.uid('parent1'), repeat('2', 64), now() + interval '10 minutes') $$,
  '23505', null, 'a second unused code for one child is refused'
);
select lives_ok(
  $$ insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
     values (tests.uid('kid2'), tests.uid('parent1'), repeat('3', 64), now() + interval '10 minutes') $$,
  'another child of the family has a code of their own'
);
delete from public.device_codes;

-- issue_device_code() replaces the older code. -------------------------------------------------------
select isnt(public.issue_device_code(tests.uid('kid1'), tests.uid('parent1'), repeat('4', 64)), null,
  'a code is made');
select isnt(public.issue_device_code(tests.uid('kid1'), tests.uid('parent1'), repeat('5', 64)), null,
  'and a second one');
select is(pg_temp.unused(tests.uid('kid1')), array[repeat('5', 64)], 'issuing twice leaves one unused code, the newer');

-- restore_kid_code() gives a used code back only while no newer code was made. -----------------------
select ok(
  public.use_kid_code((select id from public.device_codes where code_hash = repeat('5', 64)), tests.uid('kid1')),
  'the code is used for a sign-in'
);
select public.restore_kid_code((select id from public.device_codes where code_hash = repeat('5', 64)));
select is(pg_temp.unused(tests.uid('kid1')), array[repeat('5', 64)],
  'Auth failed: with no newer code, the code is given back');

select public.use_kid_code((select id from public.device_codes where code_hash = repeat('5', 64)), tests.uid('kid1'));
select public.issue_device_code(tests.uid('kid1'), tests.uid('parent1'), repeat('6', 64));
select lives_ok(
  format($$ select public.restore_kid_code(%L) $$,
    (select id from public.device_codes where code_hash = repeat('5', 64))),
  'a restore while a newer code exists does not fail'
);
select is(pg_temp.unused(tests.uid('kid1')), array[repeat('6', 64)],
  'and leaves exactly one unused code, the newer one');

select * from finish();
rollback;
