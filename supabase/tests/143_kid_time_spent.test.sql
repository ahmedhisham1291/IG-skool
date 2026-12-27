-- W23 kid_time_spent(): video watched and closed exam time of one child, for whoever may see the
-- child (the kid, their parent, their teachers, admins), from data already kept.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();
update public.assessments set max_attempts = 3 where id = tests.uid('exam1');
update public.attempts set started_at = submitted_at - interval '10 minutes' where id = tests.uid('attempt1');

select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  format('select video_s, exam_s, exams from public.kid_time_spent(%L)', tests.uid('kid1')),
  $$ values (590::bigint, 600::bigint, 1) $$,
  'a parent sees the video watched and the time of a submitted exam'
);

select tests.clear_authentication();
insert into public.attempts (assessment_id, kid_id, status, started_at, deadline_at, score, max_score)
values (tests.uid('exam1'), tests.uid('kid1'), 'expired', now() - interval '2 hours', now() - interval '100 minutes', 0, 10);
insert into public.attempts (assessment_id, kid_id, status, started_at, deadline_at, max_score)
values (tests.uid('exam1'), tests.uid('kid1'), 'in_progress', now() - interval '5 minutes', now() + interval '15 minutes', 10);
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
values (tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now() - interval '3 days', now(), 1, 1);

select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format('select exam_s, exams from public.kid_time_spent(%L)', tests.uid('kid1')),
  $$ values (1800::bigint, 2) $$,
  'an expired exam counts up to its deadline; open exams and quizzes do not count'
);

select tests.authenticate_as(tests.uid('teacher1'));
select lives_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), 'the kid''s teacher may read it');
select tests.authenticate_as(tests.uid('admin'));
select lives_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), 'an admin may read it');

select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), '42501', null, 'another family is refused');
select tests.authenticate_as(tests.uid('teacher2'));
select throws_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), '42501', null, 'another teacher is refused');
select tests.authenticate_kid(tests.uid('kid3'));
select throws_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), '42501', null, 'another kid is refused');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), '42501', null, 'a weak session is refused');
select tests.authenticate_anon();
select throws_ok(format('select public.kid_time_spent(%L)', tests.uid('kid1')), '42501', null, 'anonymous callers are refused');

select * from finish();
rollback;
