-- Review of 21 Dec morning (F1 of report m1, G-22): the progress row says whether its lesson is
-- completable (docs/adr/0117, addendum of 21 Dec), so a teacher's lists can leave a coming-soon
-- lesson out as their "X of Y" already does. The column comes from v_completable_lessons, the one
-- home of the rule, through the view and through every function that builds the row by hand.
-- Also three rules of 20261221160000 that no test pinned (report r347, M02, M06, M22): a ready
-- video with a null or zero duration makes nothing completable; a lesson of a hidden unit has no
-- progress row even for the admin and the service role; the tries of an unpublished quiz still
-- count for the callers who read that quiz, as the view did before that migration.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- lesson1 of the world: a ready video, a published quiz and exam (completable). Beside it, in the
-- same unit: a coming-soon lesson, a recap item with a ready video, a lesson with only a published
-- quiz, two lessons whose ready video has no duration (null, 0), and a lesson with a ready video
-- and an unpublished quiz that kid1 tried twice. In a hidden unit: a lesson with a ready video.
insert into public.sections (id, subject_id, title, position, published) values
  ('24400000-0000-4000-8000-000000000001', tests.uid('subject'), 'Hidden unit', 2, false);
insert into public.lessons (id, section_id, title, status, position, kind) values
  ('24400000-0000-4000-8000-000000000011', tests.uid('section'), 'Coming soon', 'published', 2, 'lesson'),
  ('24400000-0000-4000-8000-000000000012', tests.uid('section'), 'Recap: live lesson', 'published', 3, 'recap'),
  ('24400000-0000-4000-8000-000000000013', tests.uid('section'), 'Quiz only', 'published', 4, 'lesson'),
  ('24400000-0000-4000-8000-000000000014', tests.uid('section'), 'Null duration', 'published', 5, 'lesson'),
  ('24400000-0000-4000-8000-000000000015', tests.uid('section'), 'Zero duration', 'published', 6, 'lesson'),
  ('24400000-0000-4000-8000-000000000016', tests.uid('section'), 'Unpublished quiz', 'published', 7, 'lesson'),
  ('24400000-0000-4000-8000-000000000017', '24400000-0000-4000-8000-000000000001', 'Hidden', 'published', 1, 'lesson');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('24400000-0000-4000-8000-000000000012', 'play-244-recap', 300, 'ready'),
  ('24400000-0000-4000-8000-000000000014', 'play-244-null', null, 'ready'),
  ('24400000-0000-4000-8000-000000000015', 'play-244-zero', 0, 'ready'),
  ('24400000-0000-4000-8000-000000000016', 'play-244-unpub', 300, 'ready'),
  ('24400000-0000-4000-8000-000000000017', 'play-244-hidden', 300, 'ready');
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('24400000-0000-4000-8000-000000000021', 'quiz', '24400000-0000-4000-8000-000000000013', 'Quiz only', true),
  ('24400000-0000-4000-8000-000000000022', 'quiz', '24400000-0000-4000-8000-000000000016', 'Unpublished quiz', false);
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('24400000-0000-4000-8000-000000000022', tests.uid('kid1'), 'submitted', now() - interval '2 hours', now() - interval '2 hours', 6, 8),
  ('24400000-0000-4000-8000-000000000022', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '1 hour', 3, 8);

create temp table tags (lesson_id uuid primary key, tag text);
insert into tags values
  (tests.uid('lesson1'), 'live'), ('24400000-0000-4000-8000-000000000011', 'soon'),
  ('24400000-0000-4000-8000-000000000012', 'recap'), ('24400000-0000-4000-8000-000000000013', 'quizonly'),
  ('24400000-0000-4000-8000-000000000014', 'nulldur'), ('24400000-0000-4000-8000-000000000015', 'zerodur'),
  ('24400000-0000-4000-8000-000000000016', 'unpubquiz'), ('24400000-0000-4000-8000-000000000017', 'hidden');

-- Every reader of the row, as the caller: the view, kid_lesson_progress, lesson_progress_of_kids
-- (by hand), class_lesson_progress and class_progress_by_kid (by hand, as jsonb). A reader that
-- refuses the caller is recorded as refused, one that answers nothing as no rows. The service
-- role cannot read schema tests, so the ids travel in settings.
create temp table seen (who text, src text, lesson_id uuid, completable boolean, quiz_tries integer, best_quiz numeric, note text);
grant all on seen, tags to authenticated, service_role;
select set_config('t244.kid', tests.uid('kid1')::text, true),
  set_config('t244.class', tests.uid('class1')::text, true);
create function pg_temp.collect(p_who text) returns void language plpgsql as $$
declare
  v_kid uuid := current_setting('t244.kid')::uuid;
  v_class uuid := current_setting('t244.class')::uuid;
begin
  insert into seen select p_who, 'view', v.lesson_id, v.completable, v.quiz_attempts_submitted, v.best_quiz_pct
    from public.v_lesson_progress v where v.kid_id = v_kid;
  begin
    insert into seen select p_who, 'kid_lesson_progress', v.lesson_id, v.completable, v.quiz_attempts_submitted, v.best_quiz_pct
      from public.kid_lesson_progress(v_kid) v;
  exception when insufficient_privilege then insert into seen (who, src, note) values (p_who, 'kid_lesson_progress', 'refused');
  end;
  insert into seen select p_who, 'lesson_progress_of_kids', v.lesson_id, v.completable, v.quiz_attempts_submitted, v.best_quiz_pct
    from public.lesson_progress_of_kids(array[v_kid]) v;
  begin
    insert into seen select p_who, 'class_lesson_progress', v.lesson_id, v.completable, v.quiz_attempts_submitted, v.best_quiz_pct
      from public.class_lesson_progress(v_class) v;
  exception when insufficient_privilege then insert into seen (who, src, note) values (p_who, 'class_lesson_progress', 'refused');
  end;
  begin
    insert into seen select p_who, 'class_progress_by_kid', (e ->> 'lesson_id')::uuid, (e ->> 'completable')::boolean,
        (e ->> 'quiz_attempts_submitted')::integer, (e ->> 'best_quiz_pct')::numeric
      from public.class_progress_by_kid(v_class) c cross join lateral jsonb_array_elements(c.lessons) e;
  exception when insufficient_privilege then insert into seen (who, src, note) values (p_who, 'class_progress_by_kid', 'refused');
  end;
  -- A reader that answered no row at all says so.
  insert into seen (who, src, note)
  select p_who, x.src, 'no rows'
  from unnest(array['view', 'kid_lesson_progress', 'lesson_progress_of_kids', 'class_lesson_progress',
    'class_progress_by_kid']) x(src)
  where not exists (select 1 from seen s where s.who = p_who and s.src = x.src);
end;
$$;
grant execute on function pg_temp.collect(text) to authenticated, service_role;

select tests.authenticate_kid(tests.uid('kid1'));
select pg_temp.collect('kid');
select tests.authenticate_as(tests.uid('parent1'));
select pg_temp.collect('parent');
select tests.authenticate_as(tests.uid('teacher1'));
select pg_temp.collect('teacher');
select tests.authenticate_as(tests.uid('editor'));
select pg_temp.collect('editor');
select tests.authenticate_as(tests.uid('admin'));
select pg_temp.collect('admin');
select tests.clear_authentication();
set local role service_role;
select set_config('request.jwt.claims', '{"role": "service_role"}', true);
select pg_temp.collect('service');
reset role;
select set_config('request.jwt.claims', '', true);

-- What each reader answered: per source, "tag=completable" in tag order, or "refused".
create temp view answered as
select s.who, s.src,
  coalesce(string_agg(t.tag || '=' || s.completable, ' ' order by t.tag) filter (where s.lesson_id is not null), max(s.note)) as rows
from seen s left join tags t on t.lesson_id = s.lesson_id
group by s.who, s.src;

create function pg_temp.answers(p_who text) returns text[] language sql as $$
  select array_agg(src || ': ' || rows order by src) from answered where who = p_who
$$;

-- The column, for every kind of caller and through every reader ---------------------------------
select is(pg_temp.answers('kid'), array[
  'class_lesson_progress: refused',
  'class_progress_by_kid: refused',
  'kid_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'lesson_progress_of_kids: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'view: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false'
], 'the kid: completable for a lesson with a video or a published quiz, not for a coming-soon lesson, a recap item or a video without a duration');
select is(pg_temp.answers('parent'), array[
  'class_lesson_progress: refused',
  'class_progress_by_kid: refused',
  'kid_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'lesson_progress_of_kids: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'view: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false'
], 'the parent reads the same column for their kid');
select is(pg_temp.answers('teacher'), array[
  'class_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'class_progress_by_kid: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'kid_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'lesson_progress_of_kids: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'view: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false'
], 'the teacher of the class reads it through the class readers too, class_progress_by_kid''s jsonb included');
select is(pg_temp.answers('editor'), array[
  'class_lesson_progress: refused',
  'class_progress_by_kid: refused',
  'kid_lesson_progress: refused',
  'lesson_progress_of_kids: no rows',
  'view: no rows'
], 'the editor reads no kid''s progress row at all');
select is(pg_temp.answers('admin'), array[
  'class_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'class_progress_by_kid: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'kid_lesson_progress: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'lesson_progress_of_kids: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'view: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false'
], 'the admin reads the same column through every reader, and no lesson of the hidden unit');
select is(pg_temp.answers('service'), array[
  'class_lesson_progress: refused',
  'class_progress_by_kid: refused',
  'kid_lesson_progress: refused',
  'lesson_progress_of_kids: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false',
  'view: live=true nulldur=false quizonly=true recap=false soon=false unpubquiz=true zerodur=false'
], 'the service role reads the same column (kid_lesson_progress is not for it), and no lesson of the hidden unit');

-- M06: a lesson of a hidden unit has no progress row, for any caller ---------------------------
select is(
  (select array_agg(distinct s.who || '/' || s.src order by s.who || '/' || s.src) from seen s
   join tags t on t.lesson_id = s.lesson_id where t.tag = 'hidden'),
  null,
  'no reader gives any caller, the admin and the service role included, a row for a lesson of a hidden unit'
);

-- M22: the tries of an unpublished quiz count for the callers who read that quiz ---------------
select is(
  (select array_agg(distinct format('%s %s %s', s.who, s.quiz_tries, s.best_quiz) order by format('%s %s %s', s.who, s.quiz_tries, s.best_quiz))
   from seen s join tags t on t.lesson_id = s.lesson_id where t.tag = 'unpubquiz' and s.who in ('admin', 'service')),
  array['admin 2 75.00', 'service 2 75.00'],
  'the admin and the service role count the 2 tries of an unpublished quiz and their best, through every reader, as before 20261221160000'
);

-- M02: a ready video with no duration makes nothing completable --------------------------------
select tests.authenticate_as(tests.uid('admin'));
select is(
  array[
    public.lesson_completable('24400000-0000-4000-8000-000000000014'),
    public.lesson_completable('24400000-0000-4000-8000-000000000015'),
    public.lesson_completable('24400000-0000-4000-8000-000000000016')
  ],
  array[false, false, true],
  'a ready video with a null or zero duration does not make a lesson completable; one with a duration does'
);
select is(
  (select array_agg(t.tag order by t.tag) from public.v_completable_lessons c join tags t on t.lesson_id = c.lesson_id),
  array['hidden', 'live', 'quizonly', 'unpubquiz'],
  'v_completable_lessons: the lessons with a video of some length or a published quiz, none else (the hidden unit''s too: the rule is not the live filter)'
);
select is(
  (select (lessons_total, lessons_completed)::text from public.v_section_progress
   where kid_id = tests.uid('kid1') and section_id = tests.uid('section')),
  '(3,1)',
  'the unit counts the 3 completable lessons only'
);
select tests.clear_authentication();

-- The counted readers take the rule from the row: the same totals as before ------------------
select tests.authenticate_as(tests.uid('teacher1'));
select is(
  (select (lessons_total, lessons_completed)::text from public.kids_progress_summary(tests.uid('class1'))
   where kid_id = tests.uid('kid1')),
  '(3,1)',
  'the class summary counts the same 3 completable lessons'
);
select tests.clear_authentication();
select is(
  (select (lessons_total, lessons_completed)::text from public.weekly_kid_summary(
    array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 day')),
  (select (count(*) filter (where public.lesson_completable(v.lesson_id)),
     count(v.completed_at) filter (where public.lesson_completable(v.lesson_id)))::text
   from public.v_lesson_progress v where v.kid_id = tests.uid('kid1')),
  'the weekly summary counts the completable lessons of the kid, as lesson_completable() says'
);

select * from finish();
rollback;
