-- 14-B2 (docs/adr/0129, 0137): the result of an exam that is unpublished or withdrawn is in no grade
-- and no history, so it is not in the weekly report, not in the inbox and not announced either. A
-- live exam is unchanged, and so is an open attempt.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

select tests.make_world();

create function pg_temp.id(n integer) returns uuid language sql immutable
  as $$ select ('36400000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into public.sections (id, subject_id, title, published, position)
select pg_temp.id(n), tests.uid('subject'), 'Chapter ' || n, true, n + 1 from generate_series(1, 3) n;
insert into public.lessons (id, section_id, title, status, position)
select pg_temp.id(10 + n), pg_temp.id(n), 'Lesson ' || n, 'published', 1 from generate_series(1, 3) n;
select tests.complete_lessons(array[pg_temp.id(11), pg_temp.id(12), pg_temp.id(13)]);
-- 1 is unpublished by hand, 2 is withdrawn, 3 stays live.
insert into public.assessments (id, kind, section_id, title, published)
select pg_temp.id(20 + n), 'exam', pg_temp.id(n), 'Exam ' || n, true from generate_series(1, 3) n;
insert into public.content_unit_tests (unit_key, assessment_id, test_hash) values ('year-9/364-test', pg_temp.id(22), repeat('b', 64));
delete from public.attempts where kid_id = tests.uid('kid1');
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select pg_temp.id(30 + n), pg_temp.id(20 + n), tests.uid('kid1'), 'submitted', now() - interval '3 hours', now() - (4 - n) * interval '10 minutes', x.score, 10
from (values (1, 9), (2, 8), (3, 6)) x(n, score);
delete from public.notifications where user_id in (tests.uid('kid1'), tests.uid('parent1'));
insert into public.notifications (user_id, kind, title, data)
select u.id, 'exam_result', 'Result ' || n, jsonb_build_object('attempt_id', pg_temp.id(30 + n)) from generate_series(1, 3) n,
  (values (tests.uid('kid1')), (tests.uid('parent1'))) u(id);

create function pg_temp.told(n integer) returns bigint language sql as $$
  select count(*) from public.notification_audience('exam_result', pg_temp.id(30 + n)) $$;
create function pg_temp.week() returns text language sql as $$
  select concat_ws(' | ', exam_pcts_week::text, avg_grade_pct) from public.weekly_kid_summary(
    array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 day') $$;
-- The inbox, its number, the history and the grade, all as the parent reads them.
create function pg_temp.parent_sees() returns text language plpgsql as $$
declare v text;
begin
  perform tests.authenticate_as(tests.uid('parent1'));
  select concat_ws(' | ',
    (select string_agg(title, ', ' order by title) from public.my_notifications() where kind = 'exam_result'),
    public.unread_notification_count(array['exam_result']),
    (select string_agg(h.percent::text, ', ' order by h.submitted_at) from public.v_attempt_history h where h.kid_id = tests.uid('kid1')),
    (select g.grade_pct from public.chapter_grades(array[tests.uid('kid1')]) g)) into v;
  perform tests.clear_authentication();
  return v;
end $$;
create function pg_temp.kid_inbox() returns text language plpgsql as $$
declare v text;
begin
  perform tests.authenticate_kid(tests.uid('kid1'));
  select concat_ws(' | ', string_agg(title, ', ' order by title), public.unread_notification_count(array['exam_result'])) into v
  from public.my_notifications() where kind = 'exam_result';
  perform tests.clear_authentication();
  return v;
end $$;

-- All three live -------------------------------------------------------------------------------------
select is(pg_temp.parent_sees(), 'Result 1, Result 2, Result 3 | 3 | 90.00, 80.00, 60.00 | 76.67', 'live exams: the parent''s inbox, history and grade hold all three');
select is(pg_temp.week(), '{90.00,80.00,60.00} | 76.67', 'and the weekly report');
select is(pg_temp.told(n), 2::bigint, 'the kid and the parent are told of result ' || n) from generate_series(1, 3) n;

-- Unpublished by hand --------------------------------------------------------------------------------
update public.assessments set published = false where id = pg_temp.id(21);
select is(pg_temp.parent_sees(), 'Result 2, Result 3 | 2 | 80.00, 60.00 | 70.00', 'unpublished: gone from the parent''s inbox as from the history and the grade');
select is(pg_temp.kid_inbox(), 'Result 2, Result 3 | 2', 'and from the kid''s inbox and its number');
select is(pg_temp.week(), '{80.00,60.00} | 70.00', 'and from the weekly report');
select is(pg_temp.told(1), 0::bigint, 'and a result handed in just before is told to nobody');
select is(pg_temp.told(2), 2::bigint, 'the others still are');

-- Withdrawn ------------------------------------------------------------------------------------------
select ok(public.withdraw_unit_test(pg_temp.id(22), 'Merged', current_date), 'the second exam is withdrawn');
select is(pg_temp.parent_sees(), 'Result 3 | 1 | 60.00 | 60.00', 'withdrawn: gone from the inbox, the history and the grade');
select is(pg_temp.kid_inbox(), 'Result 3 | 1', 'and from the kid''s inbox');
select is(pg_temp.week(), '{60.00} | 60.00', 'and from the weekly report');
select is(pg_temp.told(2), 0::bigint, 'and told to nobody');
select is(pg_temp.told(3), 2::bigint, 'the live one is unchanged');
select is((select count(*) from public.notifications where user_id = tests.uid('parent1')), 3::bigint, 'the notes themselves are kept');

-- The same with unfinished chapters shown --------------------------------------------------------------
select tests.show_unfinished_lessons();
select is(pg_temp.told(1) + pg_temp.told(2), 0::bigint, 'unfinished lessons shown: an unpublished exam is still told to nobody');
select is(pg_temp.week(), '{60.00} | 60.00', 'and not reported');

-- Back -------------------------------------------------------------------------------------------------
update public.assessments set published = true where id = pg_temp.id(21);
select is(pg_temp.parent_sees(), 'Result 1, Result 3 | 2 | 90.00, 60.00 | 75.00', 'published again: the note is back with the grade');
select is(pg_temp.week(), '{90.00,60.00} | 75.00', 'as is the week');

-- An open attempt does not ask this rule: with the chapter hidden it may finish, as before -------------
insert into public.attempts (id, assessment_id, kid_id, status, started_at) values
  (pg_temp.id(40), pg_temp.id(23), tests.uid('kid1'), 'in_progress', now());
delete from public.app_settings where key = 'feature.complete_lessons_only';
update public.lessons set lab_slug = null where id = pg_temp.id(13);
select ok(not public.assessment_is_live(pg_temp.id(23)), 'a hidden chapter: its exam is not live');
select ok(public.can_finish_attempt(tests.uid('kid1'), pg_temp.id(40)), 'its open attempt may still finish');
select tests.authenticate_kid(tests.uid('kid1'));
select is(public.my_open_assessment_ids(), array[pg_temp.id(23)], 'and is still open to the kid');
select tests.clear_authentication();

select * from finish();
rollback;
