-- Review of 21 Dec morning (F-3, F-5): the rule of a completable lesson lives in one
-- security-invoker view, v_completable_lessons, which lesson_completable() asks about one id and the
-- progress views join once per statement; kid_lesson_placements() no longer builds the progress view.
-- The rule still runs with the caller's rights: a kid learns nothing about a draft lesson or a
-- lesson of a hidden unit, while the editor, who reads them, gets the true answer.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- A second unit (where lessons are placed), a hidden unit, and lessons of every kind:
-- a lesson of the hidden unit with a ready video, a coming-soon lesson (nothing to complete),
-- a recap item with a ready video, a lesson with a published quiz and no video.
insert into public.sections (id, subject_id, title, position, published) values
  ('24300000-0000-4000-8000-000000000001', tests.uid('subject'), 'Second unit', 1, true),
  ('24300000-0000-4000-8000-000000000002', tests.uid('subject'), 'Hidden unit', 2, false);
insert into public.lessons (id, section_id, title, status, position, kind) values
  ('24300000-0000-4000-8000-000000000011', '24300000-0000-4000-8000-000000000002', 'Hidden lesson', 'published', 1, 'lesson'),
  ('24300000-0000-4000-8000-000000000012', tests.uid('section'), 'Coming soon', 'published', 3, 'lesson'),
  ('24300000-0000-4000-8000-000000000013', tests.uid('section'), 'Recap: lesson one', 'published', 4, 'recap'),
  ('24300000-0000-4000-8000-000000000014', tests.uid('section'), 'Quiz only', 'published', 5, 'lesson');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('24300000-0000-4000-8000-000000000011', 'play-243-hidden', 300, 'ready'),
  ('24300000-0000-4000-8000-000000000013', 'play-243-recap', 300, 'ready');
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('24300000-0000-4000-8000-000000000021', 'quiz', '24300000-0000-4000-8000-000000000014', 'Quiz only', true);
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '24300000-0000-4000-8000-000000000001', 1),
  ('24300000-0000-4000-8000-000000000011', '24300000-0000-4000-8000-000000000001', 2),
  (tests.uid('lesson2'), '24300000-0000-4000-8000-000000000001', 3),
  ('24300000-0000-4000-8000-000000000012', '24300000-0000-4000-8000-000000000001', 4),
  (tests.uid('lesson1'), '24300000-0000-4000-8000-000000000002', 1);

-- lesson_completable() as the kid --------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is(public.lesson_completable(tests.uid('lesson2')), false,
  'a kid asking about a draft lesson with a ready video gets false');
select is(public.lesson_completable('24300000-0000-4000-8000-000000000011'), false,
  'a kid asking about a lesson of a hidden unit with a ready video gets false');
select is(
  array[
    public.lesson_completable(tests.uid('lesson1')),
    public.lesson_completable('24300000-0000-4000-8000-000000000014'),
    public.lesson_completable('24300000-0000-4000-8000-000000000012'),
    public.lesson_completable('24300000-0000-4000-8000-000000000013'),
    public.lesson_completable(gen_random_uuid())
  ],
  array[true, true, false, false, false],
  'a live lesson with a video or a quiz is completable; a coming-soon lesson, a recap item and an unknown id are not'
);
select set_eq(
  $$ select lesson_id from public.v_completable_lessons
     where lesson_id in ('20000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000004',
       '24300000-0000-4000-8000-000000000011', '24300000-0000-4000-8000-000000000012',
       '24300000-0000-4000-8000-000000000013', '24300000-0000-4000-8000-000000000014') $$,
  array[tests.uid('lesson1'), '24300000-0000-4000-8000-000000000014'::uuid],
  'the kid''s list of completable lessons names the same ones, and no draft or hidden one'
);
select is(
  (select array_agg(l.completable order by l.position) from (
    select l.position, public.completable(l) as completable from public.lessons l
    where l.section_id = tests.uid('section')) l),
  array[true, false, false, true],
  'the computed field lessons.completable follows the same rule'
);

-- lesson_completable() as the editor ---------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select is(
  array[public.lesson_completable(tests.uid('lesson2')), public.lesson_completable('24300000-0000-4000-8000-000000000011')],
  array[true, true],
  'the editor, who reads drafts and hidden units, gets the true answer'
);

-- kid_lesson_placements() for every caller of the kid ---------------------------------------
create temp table placed (who text, rows text);
grant all on placed to authenticated;
select tests.authenticate_kid(tests.uid('kid1'));
insert into placed select 'kid', string_agg(format('%s/%s/%s', lesson_id, section_id, position), ' ')
  from public.kid_lesson_placements(tests.uid('kid1'));
select tests.authenticate_as(tests.uid('parent1'));
insert into placed select 'parent', string_agg(format('%s/%s/%s', lesson_id, section_id, position), ' ')
  from public.kid_lesson_placements(tests.uid('kid1'));
select tests.authenticate_as(tests.uid('teacher1'));
insert into placed select 'teacher', string_agg(format('%s/%s/%s', lesson_id, section_id, position), ' ')
  from public.kid_lesson_placements(tests.uid('kid1'));
select tests.authenticate_as(tests.uid('admin'));
insert into placed select 'admin', string_agg(format('%s/%s/%s', lesson_id, section_id, position), ' ')
  from public.kid_lesson_placements(tests.uid('kid1'));
select tests.clear_authentication();

select is(
  (select rows from placed where who = 'kid'),
  format('%s/24300000-0000-4000-8000-000000000001/1 24300000-0000-4000-8000-000000000012/24300000-0000-4000-8000-000000000001/4',
    tests.uid('lesson1')),
  'the kid''s placements: a live lesson and a coming-soon one in a published unit, in order; not a draft, not a lesson of a hidden unit, nothing placed in a hidden unit'
);
select is(
  (select array_agg(rows order by who) from placed where who <> 'kid'),
  (select array_fill(rows, array[3]) from placed where who = 'kid'),
  'the parent, the teacher and the admin read the same placements of the kid'
);
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(
  format('select * from public.kid_lesson_placements(%L)', tests.uid('kid1')), '42501', null,
  'another family''s parent still cannot read the kid''s placements'
);
select tests.clear_authentication();

-- The progress views join the rule once: no call per row --------------------------------------
-- The plan of each read names every function it calls per row in its filters and output; the
-- views now join v_completable_lessons and chapter_exam_bests() instead.
create function pg_temp.plan_of(p_query text) returns text language plpgsql as $$
declare
  v_plan json;
begin
  execute 'explain (verbose, format json) ' || p_query into v_plan;
  return v_plan::text;
end;
$$;
select tests.authenticate_kid(tests.uid('kid1'));
create temp table plans as
select v.name, pg_temp.plan_of(format('select * from public.%I where kid_id = %L', v.name, tests.uid('kid1'))) as plan
from unnest(array['v_section_progress', 'v_subject_progress', 'v_unit_test_progress']) as v(name)
-- A plan does not open a function: v_subject_progress is these two, so their text is searched too.
union all
select p.proname, p.prosrc from pg_proc p
where p.oid in ('public.subject_progress_of_kids(uuid[])'::regprocedure, 'public.lesson_progress_of_kids(uuid[], uuid)'::regprocedure);
select tests.clear_authentication();

select is(
  (select array_agg(name order by name) from plans where plan like '%lesson_completable(%'),
  null,
  'no progress view calls lesson_completable() per row'
);
select is(
  (select array_agg(name order by name) from plans where plan like '%chapter_exam_best_pct(%'),
  null,
  'v_section_progress does not compute the chapter bests once per unit'
);
select * from finish();
rollback;
