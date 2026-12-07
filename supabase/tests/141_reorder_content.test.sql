-- W23 reorder_content(): a whole order in one transaction, for editors and admins with a strong
-- session only; a stale or malformed list changes nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

select tests.make_world();
update public.lessons set position = 0 where id = tests.uid('lesson1');
update public.lessons set position = 1 where id = tests.uid('lesson2');
insert into public.lessons (id, section_id, title, status, position) values
  ('29000000-0000-4000-8000-000000000031', tests.uid('section'), 'Third', 'draft', 2);

create temporary view lesson_order as
  select array_agg(id order by position) as ids from public.lessons where section_id = '20000000-0000-4000-8000-000000000002';
grant select on lesson_order to authenticated;

select tests.authenticate_as(tests.uid('editor'));
select is(
  public.reorder_content('lesson',
    array['29000000-0000-4000-8000-000000000031', tests.uid('lesson1'), tests.uid('lesson2')]::uuid[],
    tests.uid('section')),
  3, 'an editor stores a new order of lessons in one call'
);
select is(
  (select ids from lesson_order),
  array['29000000-0000-4000-8000-000000000031', tests.uid('lesson1'), tests.uid('lesson2')]::uuid[],
  'the positions follow the order given'
);
select throws_ok(
  format($$ select public.reorder_content('lesson', array[%L, %L]::uuid[], %L) $$,
    tests.uid('lesson2'), tests.uid('lesson1'), tests.uid('section')),
  'PT409', null, 'a list missing a row is refused'
);
select is(
  (select ids from lesson_order),
  array['29000000-0000-4000-8000-000000000031', tests.uid('lesson1'), tests.uid('lesson2')]::uuid[],
  'and nothing moved'
);
select throws_ok(
  format($$ select public.reorder_content('lesson', array[%L, %L, %L]::uuid[], %L) $$,
    tests.uid('lesson2'), tests.uid('lesson2'), tests.uid('lesson1'), tests.uid('section')),
  '22023', null, 'a row twice is refused'
);
select throws_ok(
  format($$ select public.reorder_content('lesson', array[%L]::uuid[], %L) $$, tests.uid('lesson1'), tests.uid('subject')),
  'PT409', null, 'lessons of another list are refused'
);
select throws_ok(
  $$ select public.reorder_content('question', array[gen_random_uuid()], null) $$,
  '22023', null, 'an unknown kind is refused'
);
select is(
  public.reorder_content('subject', (select array_agg(id order by position, id) from public.subjects), null),
  0, 'an unchanged order writes nothing'
);

select tests.authenticate_as(tests.uid('admin'));
select is(
  public.reorder_content('section', array[tests.uid('section')]::uuid[], tests.uid('subject')),
  0, 'an admin may reorder too'
);

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  format($$ select public.reorder_content('lesson', array[%L, %L, '29000000-0000-4000-8000-000000000031']::uuid[], %L) $$,
    tests.uid('lesson1'), tests.uid('lesson2'), tests.uid('section')),
  '42501', null, 'a weak session cannot reorder'
);
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.reorder_content('subject', array['20000000-0000-4000-8000-000000000001']::uuid[], null) $$,
  '42501', null, 'a teacher cannot reorder'
);
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(
  $$ select public.reorder_content('subject', array['20000000-0000-4000-8000-000000000001']::uuid[], null) $$,
  '42501', null, 'a parent cannot reorder'
);
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(
  $$ select public.reorder_content('subject', array['20000000-0000-4000-8000-000000000001']::uuid[], null) $$,
  '42501', null, 'a kid cannot reorder'
);
select tests.authenticate_anon();
select throws_ok(
  $$ select public.reorder_content('subject', array['20000000-0000-4000-8000-000000000001']::uuid[], null) $$,
  '42501', null, 'anonymous callers cannot call it'
);

select * from finish();
rollback;
