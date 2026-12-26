-- Review of 21 December, night: kid_lesson_placements(p_kid) lists placements for a kid only.
-- can_see_kid() lets an admin pass any id, so only an admin shows that an adult's id gets nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

select tests.make_world();

insert into public.sections (id, subject_id, title, position, published) values
  ('24800000-0000-4000-8000-000000000001', tests.uid('subject'), 'Placed unit', 50, true);
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '24800000-0000-4000-8000-000000000001', 0);

select tests.authenticate_as(tests.uid('admin'));
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('parent1'))), 0,
  'a parent''s id gets no placement, also for an admin');
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('teacher1'))), 0,
  'a teacher''s id gets no placement, also for an admin');
select results_eq(
  format($$ select lesson_id, section_id from public.kid_lesson_placements(%L) $$, tests.uid('kid1')),
  format($$ values (%L::uuid, '24800000-0000-4000-8000-000000000001'::uuid) $$, tests.uid('lesson1')),
  'a kid''s id gets the placement');

select * from finish();
rollback;
