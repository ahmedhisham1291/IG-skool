-- W66c (adr 0067): kids take end-of-unit tests (exams of a section). Access follows the section:
-- section_is_live(), can_access_section() (year and free period), the assessments read policy,
-- and kid_unit_test_progress() for the kid, the parent, the kid's teacher and admins only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

select tests.make_world();

-- A Year 7 unit test in the world's section (kid1, kid2 and kid3 are Year 7), and a Year 8 one.
insert into public.subjects (id, slug, title, published, school_year)
values ('30000000-0000-4000-8000-0000000066c0', 'year-8-unit', 'Year 8', true, 8);
insert into public.sections (id, subject_id, title, published)
values ('30000000-0000-4000-8000-0000000066c8', '30000000-0000-4000-8000-0000000066c0', 'Year 8 unit', true);
insert into public.assessments (id, kind, section_id, title, published) values
  ('30000000-0000-4000-8000-0000000066c1', 'exam', tests.uid('section'), 'Unit test', true),
  ('30000000-0000-4000-8000-0000000066c2', 'exam', '30000000-0000-4000-8000-0000000066c8', 'Year 8 unit test', true);
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('30000000-0000-4000-8000-0000000066c1', tests.uid('question1'), 0, 10);
insert into public.attempts (id, assessment_id, kid_id, status, started_at, deadline_at, submitted_at, score, max_score)
values ('30000000-0000-4000-8000-0000000066c9', '30000000-0000-4000-8000-0000000066c1', tests.uid('kid1'),
  'submitted', now() - interval '1 hour', now() - interval '30 minutes', now() - interval '40 minutes', 7, 10);

-- Kids and parents see a unit's exam once every lesson of the unit is complete (docs/adr/0137).
select tests.add_complete_lesson('30000000-0000-4000-8000-0000000066c8');
-- The helpers (service role) ----------------------------------------------------------------------
select ok(public.section_is_live(tests.uid('section')), 'a published section of a published subject is live');
select ok(public.can_access_section(tests.uid('kid1'), tests.uid('section')), 'a kid of the year may open the unit');
select ok(public.can_access_section(tests.uid('kid1'), '30000000-0000-4000-8000-0000000066c8'),
  'W191: so may a kid of another year');
select ok(public.can_access_section(tests.uid('editor'), '30000000-0000-4000-8000-0000000066c8'),
  'an editor is not limited');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_section(tests.uid('kid1'), tests.uid('section')), 'not outside the free period');
update public.app_settings set value = 'true' where key = 'free_period';
update public.sections set published = false where id = tests.uid('section');
select ok(not public.section_is_live(tests.uid('section')), 'a draft section is not live');
select ok(not public.can_access_section(tests.uid('kid1'), tests.uid('section')), 'nor open to kids');
select ok(not public.can_access_section(tests.uid('kid1'), gen_random_uuid()), 'an unknown section is not open');

-- Read policy ------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.assessments where id = '30000000-0000-4000-8000-0000000066c1'), 0::bigint,
  'a kid cannot read the unit test of a draft section');
select tests.clear_authentication();
update public.sections set published = true where id = tests.uid('section');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.assessments where id = '30000000-0000-4000-8000-0000000066c1'), 1::bigint,
  'a kid reads the unit test of a live section of their year');
select is((select count(*) from public.assessments where id = '30000000-0000-4000-8000-0000000066c2'), 1::bigint,
  'W191: and one of another year');
select throws_ok($$ select public.can_access_section(auth.uid(), gen_random_uuid()) $$, '42501', null,
  'a kid cannot call can_access_section');

-- Progress ----------------------------------------------------------------------------------------
select results_eq(
  format($$ select assessment_id, attempts_used, best_pct, status, max_attempts
     from public.kid_unit_test_progress(%L) where assessment_id = '30000000-0000-4000-8000-0000000066c1' $$, tests.uid('kid1')),
  $$ values ('30000000-0000-4000-8000-0000000066c1'::uuid, 1, 70.00::numeric, 'done', 2) $$,
  'the kid sees their unit test with one attempt and their best result');
select is(
  (select section_id from public.kid_attempt_history(tests.uid('kid1'))
   where assessment_id = '30000000-0000-4000-8000-0000000066c1'),
  tests.uid('section'), 'the attempt history names the unit test''s section');
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.kid_unit_test_progress(tests.uid('kid1'))), 2::bigint,
  'the parent sees their kid''s unit tests (W191: of every year)');
select is((select status from public.kid_unit_test_progress(tests.uid('kid2'))
    where assessment_id = '30000000-0000-4000-8000-0000000066c1'), 'not_started',
  'and a kid who has not started it');
select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*) from public.kid_unit_test_progress(tests.uid('kid1'))
    where assessment_id = '30000000-0000-4000-8000-0000000066c1'), 1::bigint,
  'the kid''s teacher sees it');
select tests.authenticate_as(tests.uid('teacher2'));
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another teacher cannot');
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another family cannot');
select tests.authenticate_kid(tests.uid('kid3'));
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another kid cannot');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'a kid session that is not the registered one cannot');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'a parent without the second step cannot');

select * from finish();
rollback;
