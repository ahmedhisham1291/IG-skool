-- W484 (docs/adr/0174): a kid sets the date and the book of a school exam.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();
update public.sections set book = 'Learner 8' where id = (select id from public.sections where published order by id limit 1);

select tests.authenticate_kid(tests.uid('kid1'));
select lives_ok($$ select public.set_exam_plan(current_date + 30, 'Learner 8') $$, 'a kid sets the exam');
select is((select exam_book from public.study_plans), 'Learner 8', 'and reads it');
select lives_ok('select public.set_weekly_goal(5)', 'the goal is set beside it');
select is((select exam_on from public.study_plans), current_date + 30, 'and leaves it alone');
select throws_ok($$ select public.set_exam_plan(current_date - 9, 'Learner 8') $$, '22023', null, 'not in the past');
select throws_ok($$ select public.set_exam_plan(current_date + 900, 'Learner 8') $$, '22023', null, 'nor years ahead');
select throws_ok($$ select public.set_exam_plan(current_date + 30, 'A free text') $$, '22023', null, 'only a book of the app');
select throws_ok($$ select public.set_exam_plan(current_date + 30, null) $$, '22023', null, 'the date needs its book');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select is((select exam_on from public.study_plans where kid_id = tests.uid('kid1')), current_date + 30, 'the parent reads it');
select throws_ok($$ select public.set_exam_plan(current_date + 30, 'Learner 8') $$, '42501', null, 'and has no exam');
select tests.clear_authentication();

select tests.authenticate_kid(tests.uid('kid1'));
select public.set_exam_plan(null, null);
select is((select exam_on from public.study_plans), null, 'two nulls take it away');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok($$ select public.set_exam_plan(current_date + 30, 'Learner 8') $$, '42501', null, 'a weak session is refused');
select tests.clear_authentication();

select * from finish();
rollback;
