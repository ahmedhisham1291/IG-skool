-- W440 (docs/adr/0160): what counts as an open mistake, and who may read how many there are.
begin;
create extension if not exists pgtap with schema extensions;

select plan(17);

select tests.make_world();

insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
  ('70000000-0000-4000-8000-000000000001', tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now(), 0, 10);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, answered_at) values
  ('70000000-0000-4000-8000-000000000001', tests.uid('question2'), '{"text":"5"}', false, 0, now() - interval '3 hours');

select is((select count(*)::int from public.open_mistakes(tests.uid('kid1'))), 1, 'a wrong quiz answer is an open mistake');
select is((select attempt_id from public.open_mistakes(tests.uid('kid1'))), '70000000-0000-4000-8000-000000000001'::uuid, 'with the attempt it was made in');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid3'))), 0, 'a wrong exam answer is not');

insert into public.practice_answers (kid_id, question_id, is_correct, answered_at) values
  (tests.uid('kid1'), tests.uid('question2'), false, now() - interval '2 hours');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid1'))), 1, 'wrong again in practice: it stays open');
update public.practice_answers set is_correct = true where kid_id = tests.uid('kid1');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid1'))), 0, 'right in practice: it is closed');
update public.practice_answers set answered_at = now() - interval '5 hours' where kid_id = tests.uid('kid1');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid1'))), 1, 'missed in a quiz after that: open again');

update public.lessons set status = 'draft' where id = tests.uid('lesson1');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid1'))), 0, 'nothing of a lesson the kid may not open');
update public.lessons set status = 'published' where id = tests.uid('lesson1');

select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(format('select lesson_id, mistakes from public.kid_mistakes(%L)', tests.uid('kid1')), format('select %L::uuid, 1', tests.uid('lesson1')), 'the kid reads their own count');
select throws_ok(format('select * from public.kid_mistakes(%L)', tests.uid('kid2')), '42501', null, 'not a sibling''s');
select throws_ok(format('select * from public.open_mistakes(%L)', tests.uid('kid1')), '42501', null, 'the list of questions is for functions only');
select throws_ok('select * from public.practice_answers', '42501', null, 'and so is the table');
select throws_ok(format('insert into public.practice_answers (kid_id, question_id, is_correct) values (%L, %L, true)', tests.uid('kid1'), tests.uid('question2')), '42501', null, 'a kid cannot mark a mistake as put right');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select results_eq(format('select mistakes from public.kid_mistakes(%L)', tests.uid('kid1')), 'select 1', 'the parent reads it');
select throws_ok(format('select * from public.kid_mistakes(%L)', tests.uid('kid3')), '42501', null, 'not for another family''s kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format('select * from public.kid_mistakes(%L)', tests.uid('kid1')), '42501', null, 'a weak session is refused');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format('select * from public.kid_mistakes(%L)', tests.uid('kid1')), '42501', null, 'an editor sees no kid');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok(format('select * from public.kid_mistakes(%L)', tests.uid('kid1')), '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

select * from finish();
rollback;
