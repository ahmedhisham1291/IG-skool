-- W208 (adr 0118): the outline (kid_section_progress) lists a unit only when it shows a live
-- lesson, its own or one placed in it. A unit of draft lessons only, or with none, is left out for
-- the kid, the parent and the teacher alike; a unit showing only a coming-soon lesson or a placed
-- lesson stays. Abuse: another family's kid stays refused, a weak session reads nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();

-- In the world's subject: "Old demo" holds drafts only (the test project's "Number"), "Empty"
-- holds nothing, "Soon" a coming-soon lesson (published, nothing to complete), "Placed" only a
-- placement of the world's live lesson, "Placed draft" only a placement of the draft lesson.
insert into public.sections (id, subject_id, title, published, position, book) values
  ('24000000-0000-4000-8000-000000000001', tests.uid('subject'), 'Old demo', true, 1, null),
  ('24000000-0000-4000-8000-000000000002', tests.uid('subject'), 'Empty', true, 2, 'Learner 7'),
  ('24000000-0000-4000-8000-000000000003', tests.uid('subject'), 'Soon', true, 3, 'Learner 7'),
  ('24000000-0000-4000-8000-000000000004', tests.uid('subject'), 'Placed', true, 101, 'Learner 9'),
  ('24000000-0000-4000-8000-000000000005', tests.uid('subject'), 'Placed draft', true, 102, 'Learner 9');
insert into public.lessons (id, section_id, title, status, position) values
  ('24000000-0000-4000-8000-000000000011', '24000000-0000-4000-8000-000000000001', 'Demo one', 'draft', 1),
  ('24000000-0000-4000-8000-000000000012', '24000000-0000-4000-8000-000000000001', 'Demo two', 'draft', 2),
  ('24000000-0000-4000-8000-000000000013', '24000000-0000-4000-8000-000000000003', 'Coming soon', 'published', 1);
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '24000000-0000-4000-8000-000000000004', 1),
  (tests.uid('lesson2'), '24000000-0000-4000-8000-000000000005', 1);

create temporary table w208_expected on commit drop as
  select unnest(array[
    tests.uid('section'),
    '24000000-0000-4000-8000-000000000003'::uuid,
    '24000000-0000-4000-8000-000000000004'::uuid
  ]) as section_id;
grant select on w208_expected to authenticated;

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select tests.authenticate_kid(tests.uid('kid1'));
select set_eq(
  format($$ select section_id from public.kid_section_progress(%L) where subject_id = %L $$,
    tests.uid('kid1'), tests.uid('subject')),
  $$ select section_id from w208_expected $$,
  'the kid''s outline lists the units that show a live lesson, and no other');
select is(
  (select count(*)::integer from public.sections where id = '24000000-0000-4000-8000-000000000001'),
  0, 'nor is the unit itself readable: it holds no lesson a kid can open (docs/adr/0137)');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select set_eq(
  format($$ select section_id from public.kid_section_progress(%L) where subject_id = %L $$,
    tests.uid('kid1'), tests.uid('subject')),
  $$ select section_id from w208_expected $$,
  'the parent''s page of the child lists the same units');
select set_eq(
  format($$ select section_id from public.kid_section_progress(%L, %L) $$, tests.uid('kid1'), tests.uid('subject')),
  $$ select section_id from w208_expected $$,
  'and so does the outline of one subject');
select throws_ok(
  format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid3')),
  '42501', null, 'another family''s kid is still refused');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(
  format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'a weak session reads nothing');
select tests.clear_authentication();

-- Publishing a demo lesson brings its unit back; drafting the placed lesson takes its unit away.
update public.lessons set status = 'published' where id = '24000000-0000-4000-8000-000000000011';
update public.lessons set status = 'published' where id = tests.uid('lesson2');
select tests.authenticate_kid(tests.uid('kid1'));
select ok(
  exists (select 1 from public.kid_section_progress(tests.uid('kid1'))
          where section_id = '24000000-0000-4000-8000-000000000001'),
  'a unit is listed again once one of its lessons is live');
select ok(
  exists (select 1 from public.kid_section_progress(tests.uid('kid1'))
          where section_id = '24000000-0000-4000-8000-000000000005'),
  'a unit showing a placed lesson is listed once that lesson is live');
select is(
  (select count(*)::integer from public.kid_section_progress(tests.uid('kid1'))
   where section_id = '24000000-0000-4000-8000-000000000002'),
  0, 'a unit with no lesson at all is never listed');
select tests.clear_authentication();

select * from finish();
rollback;
