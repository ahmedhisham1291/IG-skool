-- W486 (docs/adr/0176): one question of each chapter of a book, for the kid alone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

select tests.make_world();
update public.app_settings set value = 'false' where key = 'feature.complete_lessons_only';
create temp table quiz on commit drop as
  select s.id, s.lesson_id, l.section_id from public.assessments s join public.lessons l on l.id = s.lesson_id
  where s.kind = 'quiz' and s.published and l.kind = 'lesson' and public.lesson_is_live(s.lesson_id) order by s.id limit 1;
update public.sections set book = 'Learner 8' where id = (select section_id from quiz);

select is(public.draw_placement(tests.uid('kid1'), 'Learner 8'), 1, 'one question of the chapter');
select ok((select q.question_id in (select aq.question_id from public.assessment_questions aq join public.assessments a on a.id = aq.assessment_id
  where a.kind = 'quiz') from public.placement_questions q where q.kid_id = tests.uid('kid1')), 'it is a quiz question, never one of an exam');
select is(public.draw_placement(tests.uid('kid1'), 'No such book'), 0, 'an unknown book has none');
select is((select count(*)::int from public.placement_questions), 0, 'and the older test is gone');

update public.questions set image_path = '70000000-0000-4000-8000-000000000001.png';
select is(public.draw_placement(tests.uid('kid1'), 'Learner 8'), 0, 'a question with a picture file is not asked');
update public.questions set image_path = null;
update public.app_settings set value = 'false' where key = 'free_period';
update public.lessons set is_free = false;
select is(public.draw_placement(tests.uid('kid1'), 'Learner 8'), 0, 'nor one of a lesson closed to the kid');
update public.app_settings set value = 'true' where key = 'free_period';
select is(public.draw_placement(tests.uid('kid1'), 'Learner 8'), 1, 'open again, it is');

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::int from public.my_placement() where is_correct is null and book = 'Learner 8'), 1, 'the kid sees the chapter, not answered yet');
select throws_ok('select * from public.placement_questions', '42501', null, 'but not the table');
select throws_ok(format('select public.draw_placement(%L, %L)', tests.uid('kid1'), 'Learner 8'), '42501', null, 'and draws nothing themselves');
select tests.clear_authentication();
select tests.authenticate_kid(tests.uid('kid2'));
select is((select count(*)::int from public.my_placement()), 0, 'another kid sees their own only');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok('select * from public.my_placement()', '42501', null, 'a parent has none');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok('select * from public.my_placement()', '42501', null, 'a weak session is refused');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select * from public.my_placement()', '42501', null, 'and a signed-out caller');
select tests.clear_authentication();

select * from finish();
rollback;
