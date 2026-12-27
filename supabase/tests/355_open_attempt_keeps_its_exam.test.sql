-- B-32 (docs/adr/0137, addendum): when a chapter or a lesson turns incomplete, the kid with an open
-- attempt still reads the row of that one exam or quiz, so the phone can resume it. Nobody else does,
-- and nothing else opens.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();

create function pg_temp.id(n integer) returns uuid language sql immutable
  as $$ select ('35500000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into public.sections (id, subject_id, title, published, position) values
  (pg_temp.id(1), tests.uid('subject'), 'Chapter', true, 2);
insert into public.lessons (id, section_id, title, status, position) values
  (pg_temp.id(11), pg_temp.id(1), 'A', 'published', 1),
  (pg_temp.id(12), pg_temp.id(1), 'B', 'published', 2);
select tests.complete_lessons(array[pg_temp.id(11), pg_temp.id(12)]);
insert into public.assessments (id, kind, section_id, title, published) values
  (pg_temp.id(31), 'exam', pg_temp.id(1), 'Chapter exam', true);
-- kid1 has the exam and the quiz of B open and an earlier try at the exam; kid2, a sibling, has handed
-- in both; kid3 is of another family.
create function pg_temp.quiz(p_lesson uuid) returns uuid language sql stable security definer
  as $$ select a.id from public.assessments a where a.lesson_id = p_lesson and a.kind = 'quiz' $$;
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
  (pg_temp.id(41), pg_temp.id(31), tests.uid('kid1'), 'submitted', now(), 6, 10),
  (pg_temp.id(42), pg_temp.id(31), tests.uid('kid1'), 'in_progress', null, null, 10),
  (pg_temp.id(43), pg_temp.quiz(pg_temp.id(12)), tests.uid('kid1'), 'in_progress', null, null, 1),
  (pg_temp.id(44), pg_temp.id(31), tests.uid('kid2'), 'submitted', now(), 6, 10),
  (pg_temp.id(45), pg_temp.quiz(pg_temp.id(12)), tests.uid('kid2'), 'submitted', now(), 1, 1);
-- What the caller reads of the two: the exam, the quiz of B, and the lesson B itself.
create function pg_temp.reads() returns text language sql as $$
  select concat_ws('/', (select count(*) from public.assessments where id = pg_temp.id(31)),
    (select count(*) from public.assessments where id = pg_temp.quiz(pg_temp.id(12))),
    (select count(*) from public.lessons where id = pg_temp.id(12))) $$;

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), '1/1/1', 'a whole chapter: the kid reads the exam, the quiz and the lesson');
select tests.clear_authentication();
update public.lessons set lab_slug = null where id = pg_temp.id(12);

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), '1/1/0', 'B loses its lab: the kid still reads the exam and the quiz they have open, not the lesson');
select is((select array_agg(title order by title) from public.assessments
  where section_id = pg_temp.id(1) or lesson_id = pg_temp.id(12) or not public.lesson_is_live(lesson_id)),
  array['Chapter exam', 'Quiz'], 'and no other hidden row');
select is((select status || ' ' || attempts_used from public.kid_unit_test_progress(tests.uid('kid1')) where section_id = pg_temp.id(1)), 'in_progress 2',
  'the chapter lists the exam as in progress, so the kid finds the way back');
select is_empty($$ select 1 from public.chapter_exam_bests(array[tests.uid('kid1')]) $$, 'its grade still waits for the chapter');
select is(cardinality(public.my_open_assessment_ids()), 2, 'the helper names the two');
select tests.authenticate_kid(tests.uid('kid2'));
select is(pg_temp.reads(), '0/0/0', 'a sibling whose attempts are closed reads neither');
select tests.authenticate_kid(tests.uid('kid3'));
select is(pg_temp.reads(), '0/0/0', 'nor does another family''s kid');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.reads(), '0/0/0', 'nor the parent, who resumes nothing');
select is(public.my_open_assessment_ids(), '{}'::uuid[], 'for whom the helper is empty');
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.reads(), '1/1/1', 'an editor reads everything as before');
select tests.clear_authentication();

-- Asked once per statement, not once per row: the plan holds it as an InitPlan.
create function pg_temp.asked_once() returns boolean language plpgsql as $$
declare v_line text; v_sub text; v_found boolean := false;
begin
  for v_line in execute 'explain (verbose, costs off) select * from public.assessments' loop
    if v_line ~ '(InitPlan|SubPlan)' then v_sub := v_line; end if;
    if v_line ~ 'Output: .*my_open_assessment_ids' then v_found := v_sub ~ 'InitPlan'; end if;
  end loop;
  return v_found;
end $$;
select tests.authenticate_kid(tests.uid('kid1'));
select ok(pg_temp.asked_once(), 'the open attempts are looked up once per statement');
select tests.clear_authentication();

-- What stops an open attempt closes the row too.
savepoint before_stop;
update public.assessments set published = false where id = pg_temp.id(31);
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), '0/1/0', 'a retired exam is not read, open or not');
rollback to savepoint before_stop;
update public.sections set published = false where id = pg_temp.id(1);
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), '0/0/0', 'nor anything of a chapter taken off');
rollback to savepoint before_stop;
update public.attempts set status = 'submitted', submitted_at = now(), score = 1 where id in (pg_temp.id(42), pg_temp.id(43));
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), '0/0/0', 'once handed in, the kid reads neither until the chapter is whole');
select tests.clear_authentication();
select tests.complete_lessons(array[pg_temp.id(12)]);
select tests.authenticate_kid(tests.uid('kid2'));
select is(pg_temp.reads(), '1/1/1', 'then everybody does');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select is(cardinality(public.my_open_assessment_ids()), 0, 'a weak session gets nothing');
select tests.authenticate_anon();
select throws_ok($$ select public.my_open_assessment_ids() $$, '42501', null, 'and a signed-out caller may not ask');
select tests.clear_authentication();

select * from finish();
rollback;
