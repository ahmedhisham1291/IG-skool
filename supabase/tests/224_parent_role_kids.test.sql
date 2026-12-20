-- Review 20 Dec morning (accounts, finding 3): a kid's parent is a parent, in both orders of an
-- admin's role change and a parent's new kid. check_family_kid_limit() refuses a kid whose parent
-- row is not a parent (it holds that row's lock), and profiles_parent_keeps_role refuses to move a
-- parent with kids to another role (set-role answers it as its conflict). Two connections at once
-- are shown in the pull request.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();

-- A kid is made only under a parent. -----------------------------------------------------------------
select throws_ok(
  format($$ select tests.create_user('22400000-0000-4000-8000-000000000001', 'kid', 't_kid_t', %L) $$,
    tests.uid('teacher1')),
  '23514', null, 'a kid under a teacher is refused'
);
select throws_ok(
  format($$ update public.profiles set parent_id = %L where id = %L $$, tests.uid('admin'), tests.uid('kid2')),
  '23514', null, 'and no kid is moved under an admin'
);
select lives_ok(
  format($$ select tests.create_user('22400000-0000-4000-8000-000000000002', 'kid', 't_kid_p', %L) $$,
    tests.uid('parent2')),
  'a kid under a parent is made as before'
);

-- A parent with kids stays a parent. ---------------------------------------------------------------
select throws_ok(
  format($$ update public.profiles set role = 'teacher' where id = %L $$, tests.uid('parent1')),
  'IG003', null, 'the role of a parent with kids cannot change'
);
select is((select role from public.profiles where id = tests.uid('parent1')), 'parent'::public.app_role,
  'the parent is still a parent');
select lives_ok(
  format($$ update public.profiles set display_name = 'Renamed parent' where id = %L $$, tests.uid('parent1')),
  'the rest of the parent''s row still changes'
);

-- Without kids, roles move both ways. --------------------------------------------------------------
select tests.create_user('22400000-0000-4000-8000-000000000003', 'parent');
select lives_ok(
  $$ update public.profiles set role = 'teacher' where id = '22400000-0000-4000-8000-000000000003' $$,
  'a parent with no kids can become a teacher'
);
select lives_ok(
  $$ update public.profiles set role = 'parent' where id = '22400000-0000-4000-8000-000000000003' $$,
  'and a teacher can become a parent again'
);
select is((select role from public.profiles where id = '22400000-0000-4000-8000-000000000003'),
  'parent'::public.app_role, 'the role is back');

select * from finish();
rollback;
