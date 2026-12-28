-- Review of 21 Dec morning (F-1): a kid who retries quizzes must not make the Learn page's reads
-- grow with lessons times attempts. v_lesson_progress grouped every attempt per kid and lesson in
-- one aggregate; inside v_section_progress and v_subject_progress the planner could put that
-- aggregate on the inner side of a nested loop and compute it again for every lesson row, so a kid
-- with about 2,000 quiz attempts over 300 lessons made kid_subject_progress run for 25 s locally
-- (the hosted database stops a statement at 8 s). The tries are now read per kid and lesson.
-- The world: one subject of 300 live lessons in 25 units, each with a ready video and a published
-- quiz; kid1 with 2,100 submitted quiz attempts and 1,200 other kids with 30 each, after analyze,
-- so that the statistics expect few attempts per kid. The reads run as kid1 under the hosted
-- statement limit of 8 s, and the measure below counts rows, so it does not depend on timing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.make_world();

insert into public.subjects (id, slug, title, published, school_year)
values ('30000000-0000-4000-8000-000000000242', 'scale-242', 'Scale 242', true, 7);
insert into public.sections (id, subject_id, title, position, published)
select md5('242-unit:' || u)::uuid, '30000000-0000-4000-8000-000000000242', 'Unit ' || u, u, true
from generate_series(1, 25) u;
insert into public.lessons (id, section_id, title, position, status)
select md5('242-lesson:' || i)::uuid, md5('242-unit:' || (1 + (i - 1) % 25))::uuid, 'Lesson ' || i, i, 'published'
from generate_series(1, 300) i;
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
select md5('242-lesson:' || i)::uuid, 'play-242-' || i, 300, 'ready' from generate_series(1, 300) i;
insert into public.assessments (id, kind, lesson_id, title, published)
select md5('242-quiz:' || i)::uuid, 'quiz', md5('242-lesson:' || i)::uuid, 'Quiz ' || i, true
from generate_series(1, 300) i;
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at)
select tests.uid('kid1'), md5('242-lesson:' || i)::uuid, 290, 96, now() from generate_series(1, 300) i;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select md5('242-quiz:' || (1 + g % 300))::uuid, tests.uid('kid1'), 'submitted',
  now() - make_interval(mins => g), now() - make_interval(mins => g) + interval '3 min', g % 9, 8
from generate_series(1, 2100) g;
-- Other families: 1,200 kids with 30 tries each, so that the statistics expect about 30 attempts
-- per kid, as on a real database where most kids have few, while kid1 has 2,100.
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', md5('242-parent:' || p)::uuid, 'authenticated', 'authenticated',
  'parent-242-' || p || '@test.invalid', jsonb_build_object('role', 'parent'), '{}'::jsonb, now(), now()
from generate_series(1, 150) p;
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', md5('242-kid:' || k)::uuid, 'authenticated', 'authenticated',
  'kid-242-' || k || '@test.invalid',
  jsonb_build_object('role', 'kid', 'username', 'kid_242_' || k, 'parent_id', md5('242-parent:' || (1 + (k - 1) / 8))::uuid),
  '{}'::jsonb, now(), now()
from generate_series(1, 1200) k;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select md5('242-quiz:' || (1 + (k * 7 + n * 13) % 300))::uuid, md5('242-kid:' || k)::uuid, 'submitted',
  now() - make_interval(hours => n), now() - make_interval(hours => n) + interval '3 min', 5, 8
from generate_series(1, 1200) k, generate_series(1, 30) n;
analyze public.attempts;
analyze public.assessments;
analyze public.lessons;
analyze public.lesson_videos;
analyze public.lesson_progress;
analyze public.sections;
analyze public.profiles;

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
-- The measure: run the read with explain (analyze, format json) and add up the rows that enter
-- every aggregate that reads attempts directly, with no aggregate below it (the rows of its input
-- times its loops). One pass over
-- the kid's tries is about 2,100 rows wherever the planner puts it; the same aggregate computed
-- again for each lesson row is about 2,100 times 300. Counting rows, not milliseconds, keeps the
-- test steady on a slow runner, and it holds for any plan: a rescanned sort or hash still feeds
-- its aggregate again on every loop.
create function pg_temp.aggregated_attempt_rows(p_query text) returns bigint language plpgsql as $$
declare
  v_plan jsonb;
begin
  execute 'explain (analyze, format json) ' || p_query into v_plan;
  return (
    with recursive node(n) as (
      select v_plan -> 0 -> 'Plan'
      union all
      select c from node cross join lateral jsonb_array_elements(coalesce(node.n -> 'Plans', '[]'::jsonb)) c
    )
    select coalesce(sum((c ->> 'Actual Rows')::numeric * (c ->> 'Actual Loops')::numeric), 0)::bigint
    from node cross join lateral jsonb_array_elements(node.n -> 'Plans') c
    where node.n ->> 'Node Type' = 'Aggregate'
      and c ->> 'Parent Relationship' = 'Outer'
      and c::text like '%"Relation Name": "attempts"%'
      and c::text not like '%"Node Type": "Aggregate"%'
  );
end;
$$;
-- v_subject_progress reads the tries inside subject_progress_of_kids(), which explain does not open
-- (28 December, 13-P1), so for the subjects the table's own counter says how many tries were read.
create function pg_temp.attempt_rows_read(p_query text) returns bigint language plpgsql as $$
declare
  v_before bigint;
begin
  select seq_tup_read + coalesce(idx_tup_fetch, 0) into v_before from pg_stat_xact_all_tables where relid = 'public.attempts'::regclass;
  execute 'select count(q::text) from (' || p_query || ') q';
  return (select seq_tup_read + coalesce(idx_tup_fetch, 0) from pg_stat_xact_all_tables where relid = 'public.attempts'::regclass) - v_before;
end;
$$;
create temp table measured (label text primary key, rows_in bigint, rows_out bigint);
grant all on measured to authenticated;

select tests.authenticate_kid(tests.uid('kid1'));
set local statement_timeout = '8s';
insert into measured values
  ('units', pg_temp.aggregated_attempt_rows(format(
    'select * from public.v_section_progress where kid_id = %L', tests.uid('kid1'))),
   (select count(*) from public.kid_section_progress(tests.uid('kid1')))),
  ('subjects', pg_temp.attempt_rows_read(format(
    'select * from public.v_subject_progress where kid_id = %L', tests.uid('kid1'))),
   (select count(*) from public.kid_subject_progress(tests.uid('kid1')))),
  ('lessons', pg_temp.aggregated_attempt_rows(format(
    'select * from public.v_lesson_progress where kid_id = %L', tests.uid('kid1'))),
   (select count(*) from public.kid_lesson_progress(tests.uid('kid1'))));
reset statement_timeout;
select tests.clear_authentication();

select diag(string_agg(label || ': ' || rows_in || ' tries read, ' || rows_out || ' rows', '; '))
from measured;

select is(
  (select array_agg(rows_out order by label) from measured),
  (select array[
    (select count(*) from public.lessons l where public.lesson_is_live(l.id)),
    (select count(*) from public.subjects su where su.published and exists (
      select 1 from public.lessons l join public.sections s on s.id = l.section_id
      where s.subject_id = su.id and public.lesson_is_live(l.id))),
    (select count(*) from public.sections s join public.subjects su on su.id = s.subject_id
      where s.published and su.published and exists (
        select 1 from public.lessons l where l.section_id = s.id and public.lesson_is_live(l.id)))
  ]::bigint[]),
  'within 8 s, the kid''s lesson, subject and unit reads answer one row per live lesson, subject and unit'
);
select cmp_ok((select rows_in from measured where label = 'units'), '<', 21000::bigint,
  'the kid''s units: the 2,100 tries are aggregated about once, not once per lesson');
select cmp_ok((select rows_in from measured where label = 'subjects'), '<', 21000::bigint,
  'the kid''s subjects: the 2,100 tries are aggregated about once, not once per lesson');
select cmp_ok((select rows_in from measured where label = 'lessons'), '<', 21000::bigint,
  'the kid''s lessons: the 2,100 tries are aggregated about once');
select is(
  (select (quiz_attempts_submitted, best_quiz_pct, status)::text from public.v_lesson_progress
   where kid_id = tests.uid('kid1') and lesson_id = md5('242-lesson:1')::uuid),
  '(7,75.00,completed)',
  'the tries are still counted: 7 submitted tries of lesson 1, the best 6 of 8'
);
select is(
  (select (lessons_total, lessons_completed)::text from public.v_subject_progress
   where kid_id = tests.uid('kid1') and subject_id = '30000000-0000-4000-8000-000000000242'),
  '(300,300)',
  'the subject still counts its 300 completable lessons'
);

select * from finish();
rollback;
