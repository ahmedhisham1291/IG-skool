-- P-20 (docs/adr/0137, addendum): whether a chapter's exam is shown is worked out from that chapter's
-- lessons, and the progress reads ask it for the exams the kids handed in. It counts calls, as 242
-- counts rows, so a slow runner changes nothing. The second half holds the rule itself: the same
-- answer for every chapter as the body of #430, kept below, over a generated catalogue.
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

select tests.make_world();

-- 300 lessons in 30 chapters of two subjects: chapters 1 to 10 complete, 11 complete but for a draft
-- and a withdrawn lesson, 12 complete but for a recap, 13 of recaps only, 14 unpublished, 15 empty of
-- published lessons, the others with one lesson or more unfinished.
create function pg_temp.id(k text, n integer) returns uuid language sql immutable
  as $$ select md5('354-' || k || ':' || n)::uuid $$;
insert into public.subjects (id, slug, title, published, school_year) values
  (pg_temp.id('subject', 1), 'cost-354-1', 'Cost 1', true, 7), (pg_temp.id('subject', 2), 'cost-354-2', 'Cost 2', true, 8),
  (pg_temp.id('subject', 3), 'cost-354-3', 'Cost 3', false, 8);
insert into public.sections (id, subject_id, title, position, published)
select pg_temp.id('unit', u), pg_temp.id('subject', case when u = 30 then 3 else 1 + u % 2 end), 'Unit ' || u, u, u <> 14
from generate_series(1, 30) u;
insert into public.lessons (id, section_id, title, position, status, kind, notes_md, lab_slug)
select pg_temp.id('lesson', i), pg_temp.id('unit', 1 + (i - 1) / 10),
  case when (i > 120 and i <= 130) or i = 111 then 'Recap: ' else 'Lesson ' end || i, i,
  case when (i > 140 and i <= 150) or i = 101 then 'draft' else 'published' end::public.lesson_status,
  case when (i > 120 and i <= 130) or i = 111 then 'recap' else 'lesson' end,
  'Notes', case when i <= 100 or i in (103, 104, 105, 106, 107, 108, 109, 110) or i between 112 and 120 then 'y7-test-lab' end
from generate_series(1, 300) i;
update public.lessons set status = 'draft', withdrawn_on = current_date, withdrawn_reason = 'Merged into another lesson' where id = pg_temp.id('lesson', 102);
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
select pg_temp.id('lesson', i), 'play-354-' || i, 300, 'ready' from generate_series(1, 300) i;
insert into public.assessments (id, kind, lesson_id, title, published)
select pg_temp.id('quiz', i), 'quiz', pg_temp.id('lesson', i), 'Quiz ' || i, true
from generate_series(1, 300) i where not ((i > 120 and i <= 130) or i = 111);
insert into public.questions (id, type, stem_md, marks) values (pg_temp.id('question', 1), 'numeric', 'One', 1);
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select a.id, pg_temp.id('question', 1), 1, 1 from public.assessments a where a.title like 'Quiz %'
  and exists (select 1 from generate_series(1, 300) i where a.id = pg_temp.id('quiz', i));
insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts)
select pg_temp.id('exam', u), 'exam', pg_temp.id('unit', u), 'Exam ' || u, true, 2700, 2 from generate_series(1, 30) u;
-- Placed lessons: a complete one in chapter 1, an unfinished one in 3, a draft in 5, an unfinished
-- recap in 8 and one whose own chapter is unpublished in 10.
insert into public.lesson_placements (lesson_id, section_id, position) values
  (pg_temp.id('lesson', 21), pg_temp.id('unit', 1), 99), (pg_temp.id('lesson', 161), pg_temp.id('unit', 3), 99),
  (pg_temp.id('lesson', 101), pg_temp.id('unit', 5), 99), (pg_temp.id('lesson', 111), pg_temp.id('unit', 8), 99),
  (pg_temp.id('lesson', 131), pg_temp.id('unit', 10), 99);
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select pg_temp.id('exam', u), k.id, 'submitted', now() - interval '2 hours', now() - interval '1 hour', u % 7 + 3, 10
from generate_series(1, 6) u, (values (tests.uid('kid1')), (tests.uid('kid2')), (tests.uid('kid3'))) k(id);
analyze public.lessons;
analyze public.assessments;
analyze public.sections;
analyze public.attempts;

-- The measure: the two helpers that read a lesson, wrapped so that each call moves a sequence.
create temporary sequence published_calls;
create temporary sequence parts_calls;
alter function public.lesson_is_published(uuid) rename to counted_is_published;
alter function public.lesson_missing_parts(uuid) rename to counted_missing_parts;
create function public.lesson_is_published(p_lesson uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform nextval('pg_temp.published_calls');
  return public.counted_is_published(p_lesson);
end $$;
create function public.lesson_missing_parts(p_lesson uuid) returns text[]
language plpgsql stable security definer set search_path = '' as $$
begin
  perform nextval('pg_temp.parts_calls');
  return public.counted_missing_parts(p_lesson);
end $$;
-- How often a read asked them, together or one of them.
create function pg_temp.calls(p_query text, p_which text) returns bigint language plpgsql as $$
begin
  perform setval('pg_temp.published_calls', 1, false), setval('pg_temp.parts_calls', 1, false);
  execute 'select count(*) from (' || p_query || ') q';
  return case p_which when 'published' then nextval('pg_temp.published_calls') else nextval('pg_temp.parts_calls') end - 1;
end $$;
grant usage, update, select on sequence published_calls, parts_calls to authenticated;

-- One chapter ---------------------------------------------------------------------------------------
select ok(public.section_exam_is_live(pg_temp.id('unit', 1)), 'the exam of a whole chapter is shown');
select cmp_ok(pg_temp.calls(format('select * from public.section_exam_is_live(%L)', pg_temp.id('unit', 1)), 'published'), '<=', 11::bigint,
  'and that touches the 11 lessons the chapter shows, not the 300 of the catalogue');
select cmp_ok(pg_temp.calls(format('select * from public.section_exam_is_live(%L)', pg_temp.id('unit', 1)), 'parts'), '<=', 11::bigint,
  'nor the parts of more of them');

-- The reads of a kid and the weekly report ----------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select cmp_ok(pg_temp.calls('select * from public.assessments', 'published'), '<=', 1000::bigint,
  'the assessments table asks each quiz once and each chapter''s lessons once');
select cmp_ok(pg_temp.calls(format('select * from public.kid_subject_progress(%L)', tests.uid('kid1')), 'published'), '<=', 2500::bigint,
  'a kid''s subjects do not ask per subject for the whole catalogue');
select cmp_ok(pg_temp.calls(format('select * from public.kid_section_progress(%L)', tests.uid('kid1')), 'published'), '<=', 2500::bigint,
  'nor do the chapters');
select cmp_ok(pg_temp.calls(format('select * from public.kid_unit_test_progress(%L)', tests.uid('kid1')), 'published'), '<=', 2500::bigint,
  'nor does the list of chapter exams');
select tests.clear_authentication();
select cmp_ok(pg_temp.calls(format('select * from public.weekly_kid_summary(array[%L, %L, %L]::uuid[], now() - interval ''7 days'', now())',
  tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')), 'parts'), '<=', 600::bigint,
  'the weekly report asks for the parts of a lesson once and of the exams'' chapters twice, not once per kid');

-- The rule is the same ------------------------------------------------------------------------------
create function pg_temp.exam_is_live_430(p_section uuid) returns boolean language plpgsql stable as $$
begin
  return public.section_is_published(p_section)
    and (not public.complete_lessons_only() or coalesce((
      select bool_and(public.lesson_is_complete(l.id))
      from (select l.id from public.lessons l where l.section_id = p_section
        union select lp.lesson_id from public.lesson_placements lp where lp.section_id = p_section) as x(id)
      join public.lessons l on l.id = x.id
      where l.kind <> 'recap' and public.lesson_is_published(l.id)
    ), false));
end $$;
create function pg_temp.disagreements() returns bigint language sql as $$
  select count(*) from public.sections s
  where public.section_exam_is_live(s.id) is distinct from pg_temp.exam_is_live_430(s.id) $$;
create function pg_temp.live_units() returns integer[] language sql as $$
  select array_agg(u order by u) from generate_series(1, 30) u where public.section_exam_is_live(pg_temp.id('unit', u)) $$;
select is(pg_temp.disagreements(), 0::bigint, 'every chapter has the answer it had');
select is(pg_temp.live_units(), array[1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  'whole chapters only: an unfinished placed lesson hides one (3); drafts, withdrawn lessons and recaps do not');
select is((select array_agg(section_id order by section_id) from public.chapter_exam_bests(array[tests.uid('kid1')])),
  (select array_agg(pg_temp.id('unit', u) order by pg_temp.id('unit', u)) from unnest(array[1, 2, 4, 5, 6]) u),
  'the grades follow: the exam of chapter 3 gives none');
select is((select grade_pct from public.chapter_grades(array[tests.uid('kid1')])), 66.00,
  'the grade is the average over the shown chapters');
select is((select grade_pct from public.chapter_grades(array[tests.uid('kid1')], pg_temp.id('subject', 1))), 70.00,
  'and of one subject over its own');
select tests.show_unfinished_lessons();
select is(pg_temp.disagreements(), 0::bigint, 'with the switch off too');
select is(cardinality(pg_temp.live_units()), 28, 'where every chapter that is published shows its exam');

select * from finish();
rollback;
