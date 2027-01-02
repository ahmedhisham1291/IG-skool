-- docs/adr/0204: the answers of an open exam are kept by the functions only, while it is open only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('398-' || k)::uuid $$;
insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts)
values (pg_temp.id('exam'), 'exam', tests.uid('section'), 'Exam', true, 2700, 4);
insert into public.attempts (id, assessment_id, kid_id, status, deadline_at, max_score) values
  (pg_temp.id('open'), pg_temp.id('exam'), tests.uid('kid1'), 'in_progress', now() + interval '45 minutes', 1),
  (pg_temp.id('closed'), pg_temp.id('exam'), tests.uid('kid2'), 'submitted', now(), 1);
insert into public.attempts (id, assessment_id, kid_id, status, max_score)
values (pg_temp.id('quiz'), tests.uid('quiz1'), tests.uid('kid2'), 'in_progress', 1);

select ok(public.save_exam_draft(pg_temp.id('open'), '[1]', now()), 'an open exam keeps its answers');
select ok(public.save_exam_draft(pg_temp.id('open'), '[1, 2]', now()), 'and the newer ones after them');
select is((select answers from public.exam_drafts where attempt_id = pg_temp.id('open')), '[1, 2]'::jsonb, 'one row, the last answers');
select ok(not public.save_exam_draft(pg_temp.id('closed'), '[1]', now()), 'a closed exam keeps none');
select ok(not public.save_exam_draft(pg_temp.id('quiz'), '[1]', now()), 'nor a quiz');
select ok(not public.save_exam_draft(gen_random_uuid(), '[1]', now()), 'nor an unknown attempt');

select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok('select * from public.exam_drafts', '42501', null, 'a kid does not read the table');
select throws_ok(format('insert into public.exam_drafts values (%L, ''[]'', now())', pg_temp.id('open')), '42501', null, 'nor writes it');
select throws_ok(format('select public.save_exam_draft(%L, ''[]'', now())', pg_temp.id('open')), '42501', null, 'nor calls the function');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok('select * from public.exam_drafts', '42501', null, 'nor does a parent');
select tests.clear_authentication();

select is((public.score_attempt(pg_temp.id('open'), 'submitted', now())).status, 'submitted'::public.attempt_status, 'the exam is handed in');
select is_empty('select 1 from public.exam_drafts', 'and its draft is gone');

select * from finish();
rollback;
