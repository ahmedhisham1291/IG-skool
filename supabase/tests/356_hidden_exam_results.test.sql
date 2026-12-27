-- A-49 (docs/adr/0137, addendum): while a chapter's exam is hidden, its results are not announced, not
-- listed in the inbox and not in the weekly report. They are back with the chapter.
begin;
create extension if not exists pgtap with schema extensions;

select plan(19);

select tests.make_world();

create function pg_temp.id(n integer) returns uuid language sql immutable
  as $$ select ('35600000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into public.sections (id, subject_id, title, published, position) values
  (pg_temp.id(1), tests.uid('subject'), 'Hidden soon', true, 2),
  (pg_temp.id(2), tests.uid('subject'), 'Whole', true, 3);
insert into public.lessons (id, section_id, title, status, position) values
  (pg_temp.id(11), pg_temp.id(1), 'A', 'published', 1),
  (pg_temp.id(21), pg_temp.id(2), 'B', 'published', 1);
select tests.complete_lessons(array[pg_temp.id(11), pg_temp.id(21)]);
insert into public.assessments (id, kind, section_id, title, published) values
  (pg_temp.id(31), 'exam', pg_temp.id(1), 'Exam of A', true),
  (pg_temp.id(32), 'exam', pg_temp.id(2), 'Exam of B', true);
delete from public.attempts where assessment_id = tests.uid('exam1');
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  (pg_temp.id(41), pg_temp.id(31), tests.uid('kid1'), 'submitted', now() - interval '3 hours', now() - interval '2 hours', 8, 10),
  (pg_temp.id(42), pg_temp.id(32), tests.uid('kid1'), 'submitted', now() - interval '2 hours', now() - interval '1 hour', 6, 10);
-- The notes as send-notification writes them: a chapter exam's names the attempt, not a lesson.
delete from public.notifications where user_id in (tests.uid('kid1'), tests.uid('parent1'));
insert into public.notifications (user_id, kind, title, data)
select u.id, 'exam_result', 'Result ' || a.n, jsonb_build_object('attempt_id', pg_temp.id(a.n))
from (values (41), (42)) a(n), (values (tests.uid('kid1')), (tests.uid('parent1'))) u(id);

create function pg_temp.told(n integer) returns bigint language sql as $$
  select count(*) from public.notification_audience('exam_result', pg_temp.id(n)) $$;
create function pg_temp.week() returns text language sql as $$
  select concat_ws(' | ', exam_pcts_week::text, avg_grade_pct) from public.weekly_kid_summary(
    array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 day') $$;
create function pg_temp.inbox() returns text language sql as $$
  select concat_ws(' | ', (select string_agg(title, ', ' order by title) from public.my_notifications() where kind = 'exam_result'),
    public.unread_notification_count(array['exam_result'])) $$;

select is(pg_temp.told(41), 2::bigint, 'the exam of a whole chapter: its result goes to the kid and the parent');
select is(pg_temp.week(), '{80.00,60.00} | 70.00', 'and into the weekly report');
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.inbox(), 'Result 41, Result 42 | 2', 'the kid''s inbox lists both results');
select tests.clear_authentication();

update public.lessons set lab_slug = null where id = pg_temp.id(11);
select is(pg_temp.told(41), 0::bigint, 'a hidden chapter exam: its result is told to nobody');
select is(pg_temp.told(42), 2::bigint, 'the other one still is');
select is(pg_temp.week(), '{60.00} | 60.00', 'the weekly report leaves out the result with its grade');
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.inbox(), 'Result 42 | 1', 'the kid''s inbox and its number leave it out');
select is(public.hidden_exam_attempt_ids(), array[pg_temp.id(41)::text], 'by the attempt the note names');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.inbox(), 'Result 42 | 1', 'so do the parent''s');
select tests.authenticate_as(tests.uid('parent2'));
select is(public.hidden_exam_attempt_ids(), '{}'::text[], 'another family learns nothing of it');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select is(public.hidden_exam_attempt_ids(), '{}'::text[], 'nor does a weak session');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(format('select public.assessment_is_live(%L)', pg_temp.id(31)), '42501', null, 'the rule itself is asked by the server only');
select tests.authenticate_anon();
select throws_ok('select public.hidden_exam_attempt_ids()', '42501', null, 'and a signed-out caller asks nothing');
select tests.clear_authentication();
select is((select count(*) from public.notifications where data ->> 'attempt_id' = pg_temp.id(41)::text), 2::bigint, 'the notes are kept');

select tests.complete_lessons(array[pg_temp.id(11)]);
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.inbox(), 'Result 41, Result 42 | 2', 'and are back with the chapter');
select tests.clear_authentication();
select is(pg_temp.week(), '{80.00,60.00} | 70.00', 'as is the week');

-- The switch off: every published chapter shows its exam.
update public.lessons set lab_slug = null where id = pg_temp.id(11);
select tests.show_unfinished_lessons();
select is(pg_temp.told(41), 2::bigint, 'switched off, the result of an unfinished chapter is announced');
select is(pg_temp.week(), '{80.00,60.00} | 70.00', 'and reported');
select ok(not public.assessment_is_live(gen_random_uuid()), 'an unknown assessment is not live');

select * from finish();
rollback;
