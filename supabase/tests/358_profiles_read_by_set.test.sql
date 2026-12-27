-- F-1 (27 December night): the read policy of profiles takes the caller's kids from
-- visible_kid_ids(), once per statement, where it asked is_parent_of() and teaches_kid() per row.
-- First: every kind of caller reads the rows the per-row rule gave. Then: the read of the website's
-- parent pages does not ask is_parent_of() per profile. It counts calls, so a slow runner changes
-- nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
-- 400 more kids in 200 more families, so that a rule asked per profile shows in the count.
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', md5('358-parent:' || p)::uuid, 'authenticated', 'authenticated',
  'parent-358-' || p || '@test.invalid', jsonb_build_object('role', 'parent'), '{}'::jsonb, now(), now()
from generate_series(1, 200) p;
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', md5('358-kid:' || k)::uuid, 'authenticated', 'authenticated',
  'kid-358-' || k || '@test.invalid',
  jsonb_build_object('role', 'kid', 'username', 'kid_358_' || k, 'parent_id', md5('358-parent:' || (1 + (k - 1) / 2))::uuid),
  '{}'::jsonb, now(), now()
from generate_series(1, 400) k;
analyze public.profiles;

-- The rule as it was, asked per id: the policy of 6 December and the restrictive strong_session_read.
create function pg_temp.readable_before() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.profiles p
  where (p.id = auth.uid() or public.is_parent_of(p.id) or public.teaches_kid(p.id) or public.is_admin())
    and (p.id = auth.uid() or public.strong_session())
$$;
grant execute on function pg_temp.readable_before() to authenticated;
create function pg_temp.same_as_before(p_who text) returns text language sql as $$
  select set_eq('select id from public.profiles', 'select pg_temp.readable_before()', p_who || ' reads what the per-row rule gave')
$$;

-- Who reads which rows ------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select set_eq('select id from public.profiles', array[tests.uid('parent1'), tests.uid('kid1'), tests.uid('kid2')],
  'a parent reads the own row and the own kids, no other family and no other parent');
select pg_temp.same_as_before('a parent');
select is_empty(format('select 1 from public.profiles where id in (%L, %L)', tests.uid('kid3'), tests.uid('parent2')),
  'nor when asked for another family by id');

-- The website signs in: one session per parent, so the older one is replaced (docs/adr/0132).
do $$ begin
  perform set_config('test.replaced', auth.jwt() ->> 'session_id', true);
  perform tests.ensure_session(tests.uid('parent1'), md5('358-newer')::uuid);
  perform tests.ensure_verified(tests.uid('parent1'), md5('358-newer')::uuid);
end $$;
select results_eq('select id from public.profiles', array[tests.uid('parent1')], 'a replaced parent session reads the own row only');
select pg_temp.same_as_before('a replaced parent session');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select results_eq('select id from public.profiles', array[tests.uid('parent1')], 'a weak parent session reads the own row only');
select pg_temp.same_as_before('a weak parent session');

select tests.authenticate_kid(tests.uid('kid1'));
select results_eq('select id from public.profiles', array[tests.uid('kid1')], 'a kid reads the own row: no sibling, no parent');
select pg_temp.same_as_before('a kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select results_eq('select id from public.profiles', array[tests.uid('kid1')], 'a kid session that is not the registered one reads the own row only');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('teacher1'));
select set_eq('select id from public.profiles', array[tests.uid('teacher1'), tests.uid('kid1')],
  'a teacher reads the own row and the kids of the own classes');
select pg_temp.same_as_before('a teacher');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('editor'));
select results_eq('select id from public.profiles', array[tests.uid('editor')], 'an editor reads no other person');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select pg_temp.same_as_before('an admin');
select ok((select count(*) from public.profiles) >= 609, 'an admin reads everybody');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select results_eq('select id from public.profiles', array[tests.uid('admin')], 'a weak admin session reads the own row only');
select tests.clear_authentication();

-- What it costs -------------------------------------------------------------------------------------
-- The policy holds the function itself, not its name, so the counter goes into is_parent_of(),
-- which hands on to a copy of its body.
create temporary sequence parent_calls;
grant usage, update, select on sequence parent_calls to authenticated;
do $$ begin
  execute replace(pg_get_functiondef('public.is_parent_of(uuid)'::regprocedure), 'public.is_parent_of(', 'public.counted_is_parent_of(');
end $$;
create or replace function public.is_parent_of(kid uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform nextval('pg_temp.parent_calls');
  return public.counted_is_parent_of(kid);
end $$;
create function pg_temp.parent_calls(p_query text) returns bigint language plpgsql as $$
begin
  perform setval('pg_temp.parent_calls', 1, false);
  -- Every column, as the page reads them: a bare count lets the planner drop the progress joins.
  execute 'select count(q::text) from (' || p_query || ') q';
  return nextval('pg_temp.parent_calls') - 1;
end $$;

select tests.authenticate_as(tests.uid('parent1'));
select set_eq(
  format('select distinct kid_id from public.v_subject_progress where kid_id = any (array[%L, %L]::uuid[])', tests.uid('kid1'), tests.uid('kid2')),
  array[tests.uid('kid1'), tests.uid('kid2')], 'a parent reads the subjects of two kids in one read');
select cmp_ok(pg_temp.parent_calls('select * from public.profiles'), '<=', 20::bigint,
  'reading profiles asks is_parent_of() for the caller''s kids, not for each of 600 profiles');
select cmp_ok(pg_temp.parent_calls(
  format('select * from public.v_subject_progress where kid_id = any (array[%L, %L]::uuid[])', tests.uid('kid1'), tests.uid('kid2'))), '<=', 60::bigint,
  'nor does the read of the website''s parent pages');
select is_empty(format('select 1 from public.v_subject_progress where kid_id = any (array[%L]::uuid[])', tests.uid('kid3')),
  'which gives nothing for another family''s kid');

select * from finish();
rollback;
