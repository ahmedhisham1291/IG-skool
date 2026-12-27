-- Review of 13 Dec: progress summaries read one kid at a time (B-2), attachment links follow the
-- kid's school year (B-3), the year helpers answer for the caller only (B-5), and coverage beyond
-- the end of a shortened video does not count (A-5).
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

select tests.make_world();

-- A live Year 8 lesson with a lesson-wide attachment.
insert into public.subjects (id, slug, title, published, school_year)
values ('30000000-0000-4000-8000-000000000181', 'year-8-review', 'Year 8 review', true, 8);
insert into public.sections (id, subject_id, title, published)
values ('30000000-0000-4000-8000-000000000182', '30000000-0000-4000-8000-000000000181', 'Year 8 section', true);
insert into public.lessons (id, section_id, title, status)
values ('30000000-0000-4000-8000-000000000183', '30000000-0000-4000-8000-000000000182', 'Year 8 lesson', 'published');

-- B-2 ------------------------------------------------------------------------------------------
-- Another family's kid (kid3, parent2, class2) has 3000 attempts. Before the fix, every summary
-- grouped all attempts per kid and lesson before joining, so any caller read all of them. Now
-- the kid id reaches the scan of attempts and only the caller's kids' rows are read.
-- The counter is the number of attempts rows read by any scan in this transaction (sequential
-- plus heap fetches through an index), so it does not depend on which scan the planner picks.
-- enable_seqscan is off because this world has three kids: with real statistics (thousands of
-- kids) the kid_id index is the cheap path, but here a sequential scan per kid could look as cheap.
-- The setting only removes the cost choice; it cannot make the old shape read fewer rows, since
-- no plan can push a join condition into the aggregate.
insert into public.attempts (assessment_id, kid_id, status, submitted_at, score, max_score)
select tests.uid('quiz1'), tests.uid('kid3'), 'submitted', now() - make_interval(secs => g), 1, 10
from generate_series(1, 3000) g;
-- With statistics that know those 3000 rows, a plan that is not driven by the kid ids read them all
-- (review of #300): the reads must stay low after analyze too.
analyze public.attempts;
set local enable_seqscan = off;

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
create function pg_temp.attempt_reads() returns bigint language sql as $$
  select coalesce(seq_tup_read, 0) + coalesce(idx_tup_fetch, 0)
  from pg_stat_xact_user_tables where relid = 'public.attempts'::regclass
$$;
create temp table reads (label text primary key, n bigint);

insert into reads values ('start', pg_temp.attempt_reads());
select tests.authenticate_as(tests.uid('parent1'));
create temp table parent_rows as select * from public.kids_progress_summary();
select tests.clear_authentication();
insert into reads values ('parent', pg_temp.attempt_reads());
select tests.authenticate_as(tests.uid('teacher1'));
select count(*) from public.kids_progress_summary(tests.uid('class1'));
select tests.clear_authentication();
insert into reads values ('teacher summary', pg_temp.attempt_reads());
select tests.authenticate_as(tests.uid('teacher1'));
select count(*) from public.class_lesson_progress(tests.uid('class1'));
select tests.clear_authentication();
insert into reads values ('teacher class', pg_temp.attempt_reads());

select is(
  (select array_agg((kid_id, lessons_completed, avg_best_exam_pct)::text order by kid_id) from parent_rows),
  array[
    format('(%s,1,)', tests.uid('kid1')), -- a lesson's own exam is no grade since W192 (adr 0112)
    format('(%s,0,)', tests.uid('kid2'))
  ], 'a parent''s summary still lists their own kids with the same figures'
);
select cmp_ok(
  (select n from reads where label = 'parent') - (select n from reads where label = 'start'), '<', 100::bigint,
  'a parent''s summary does not read another family''s attempts'
);
select cmp_ok(
  (select n from reads where label = 'teacher summary') - (select n from reads where label = 'parent'), '<', 100::bigint,
  'a teacher''s class summary does not read the attempts of kids outside the class'
);
select cmp_ok(
  (select n from reads where label = 'teacher class') - (select n from reads where label = 'teacher summary'), '<', 100::bigint,
  'a teacher''s class grid does not read the attempts of kids outside the class'
);
set local enable_seqscan = on;

-- B-3 ------------------------------------------------------------------------------------------
create function pg_temp.may_read(p_user text, p_lesson uuid) returns boolean language sql as $$
  select public.attachment_may_read(tests.uid(p_user), p_lesson, null, null, tests.uid('editor'))
$$;
select is(pg_temp.may_read('kid1', '30000000-0000-4000-8000-000000000183'), true,
  'W191: a Year 7 kid gets a link to a Year 8 lesson''s attachment');
select is(pg_temp.may_read('kid1', tests.uid('lesson1')), true,
  'a Year 7 kid still gets their own year''s lesson attachment');
select is(
  array[pg_temp.may_read('parent1', '30000000-0000-4000-8000-000000000183'),
        pg_temp.may_read('teacher1', '30000000-0000-4000-8000-000000000183'),
        pg_temp.may_read('editor', '30000000-0000-4000-8000-000000000183'),
        pg_temp.may_read('admin', '30000000-0000-4000-8000-000000000183')],
  array[true, true, true, true], 'parents and staff are not limited by year'
);
update public.profiles set school_year = 8 where id = tests.uid('kid1');
select is(
  array[pg_temp.may_read('kid1', '30000000-0000-4000-8000-000000000183'), pg_temp.may_read('kid1', tests.uid('lesson1'))],
  array[true, true], 'W191: after a move to Year 8 the kid gets Year 8 and Year 7 attachments'
);
update public.profiles set school_year = 7 where id = tests.uid('kid1');

-- B-5 ------------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent2'));
select is(
  array[
    public.year_allows_subject(tests.uid('kid1'), tests.uid('subject')),
    public.year_allows_section(tests.uid('kid1'), tests.uid('section')),
    public.year_allows_lesson(tests.uid('kid1'), tests.uid('lesson1')),
    public.year_allows_subject(tests.uid('kid1'), '30000000-0000-4000-8000-000000000181'),
    public.year_allows_lesson(tests.uid('kid1'), '30000000-0000-4000-8000-000000000183')
  ],
  array[false, false, false, false, false],
  'another family''s parent learns nothing about a kid''s year from the helpers'
);
select is(public.year_allows_lesson(tests.uid('parent2'), '30000000-0000-4000-8000-000000000183'), true,
  'an adult asking about themselves is not limited by year');
select tests.authenticate_kid(tests.uid('kid1'));
select is(
  array[
    public.year_allows_lesson(tests.uid('kid1'), tests.uid('lesson1')),
    public.year_allows_lesson(tests.uid('kid1'), '30000000-0000-4000-8000-000000000183')
  ],
  array[true, true], 'W191: a kid asking about themselves gets true for every year'
);
select is(
  (select array_agg(id order by id) from public.subjects where id in (tests.uid('subject'), '30000000-0000-4000-8000-000000000181')),
  (select array_agg(id order by id) from (values (tests.uid('subject')), ('30000000-0000-4000-8000-000000000181'::uuid)) v(id)),
  'W191: a kid reads their own year''s subject and another year''s'
);
select tests.clear_authentication();
-- The service role has no usage on schema tests: kid1 and lesson1 are written out.
set local role service_role;
select is(
  array[
    public.year_allows_lesson('10000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000003'),
    public.year_allows_lesson('10000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000183'),
    public.can_access_lesson('10000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000183')
  ],
  array[true, true, true], 'the service role still gets the true answer for any user (W191: every year)'
);
reset role;

-- A-5 ------------------------------------------------------------------------------------------
-- kid2 watched [300, 600) of a 600 s video (50%); the video is then replaced by a 400 s one.
alter table public.lesson_progress disable trigger lesson_progress_updated_at;
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, watched_ranges, updated_at)
values (tests.uid('kid2'), tests.uid('lesson1'), 300, 50, '{[300,600)}', now() - interval '1 hour');
update public.lesson_videos set duration_s = 400 where lesson_id = tests.uid('lesson1');

select public.save_watch(tests.uid('kid2'), tests.uid('lesson1'), '[[0, 10]]', 10, 2, 75);
select is(
  (select (watched_s, watched_pct)::text from public.lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  '(300,50.00)', 'coverage beyond the new end adds nothing, and nothing goes down'
);
update public.lesson_progress set updated_at = now() - interval '1 hour'
where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1');
select public.save_watch(tests.uid('kid2'), tests.uid('lesson1'), '[[10, 250]]', 250, 2, 75);
select is(
  (select (watched_s, watched_pct)::text from public.lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  '(350,87.50)', 'the percentage counts the seconds inside the current video only'
);

select * from finish();
rollback;
