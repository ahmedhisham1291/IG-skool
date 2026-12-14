-- Review 14 Dec (E-3, E-7): save_assessment and save_question take the version (updated_at) the
-- panel's form was loaded with. A save over a row that changed since raises IG002 and changes
-- nothing; the current version saves and the answer carries the new one. A call without a
-- version is the publishing pipeline's (save_pack_*), which writes the repository's copy as it is.
-- A quiz turned into an exam with empty limits takes the admin's defaults.
begin;
create extension if not exists pgtap with schema extensions;

select plan(31);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon;

create function pg_temp.id(p_name text) returns uuid language sql as $$
  select (j ->> 'id')::uuid from saved where name = p_name $$;
create function pg_temp.version(p_name text) returns timestamptz language sql as $$
  select (j ->> 'updated_at')::timestamptz from saved where name = p_name $$;

-- Signatures and grants -------------------------------------------------------------------------
select has_function('public', 'save_assessment', array['jsonb', 'jsonb', 'uuid', 'timestamp with time zone'],
  'save_assessment takes the expected version');
select hasnt_function('public', 'save_assessment', array['jsonb', 'jsonb', 'uuid'],
  'the old save_assessment is gone');
select has_function('public', 'save_question', array['jsonb', 'jsonb', 'text', 'uuid', 'timestamp with time zone'],
  'save_question takes the expected version');
select hasnt_function('public', 'save_question', array['jsonb', 'jsonb', 'text', 'uuid'],
  'the old save_question is gone');
select ok(
  has_function_privilege('authenticated', 'public.save_assessment(jsonb, jsonb, uuid, timestamptz)', 'execute')
  and has_function_privilege('authenticated', 'public.save_question(jsonb, jsonb, text, uuid, timestamptz)', 'execute'),
  'signed-in callers may call both (RLS and strong_session decide)');
select ok(
  not has_function_privilege('anon', 'public.save_assessment(jsonb, jsonb, uuid, timestamptz)', 'execute')
  and not has_function_privilege('anon', 'public.save_question(jsonb, jsonb, text, uuid, timestamptz)', 'execute'),
  'anonymous callers may call neither');

-- save_assessment --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('qa', public.save_question(
  '{"type": "numeric", "stem_md": "A third of 9?", "options": null, "marks": 1, "calculator": true, "tags": []}',
  '{"value": 3}', 'Because 9 / 3 = 3.'));
insert into saved values ('quiz', public.save_assessment(
  jsonb_build_object('kind', 'quiz', 'title', 'Versioned quiz', 'section_id', tests.uid('section'), 'published', false),
  jsonb_build_array(jsonb_build_object('question_id', pg_temp.id('qa'), 'marks', 2))));
select is(
  pg_temp.version('quiz'),
  (select updated_at from public.assessments where id = pg_temp.id('quiz')),
  'a new quiz answers its id and its version');

-- A form loaded before the last change holds an older version.
select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'quiz', 'title', 'Stale title', 'section_id', tests.uid('section'), 'published', true),
       '[]'::jsonb, pg_temp.id('quiz'), pg_temp.version('quiz') - interval '1 minute') $$,
  'IG002', null, 'a save over a quiz that changed since is refused');
select results_eq(
  $$ select a.title, a.published, count(aq.question_id)::integer from public.assessments a
     left join public.assessment_questions aq on aq.assessment_id = a.id
     where a.id = pg_temp.id('quiz') group by a.title, a.published $$,
  $$ values ('Versioned quiz', false, 1) $$,
  'the refused save changed neither the settings nor the question list');

insert into saved values ('quiz2', public.save_assessment(
  jsonb_build_object('kind', 'quiz', 'title', 'Renamed quiz', 'section_id', tests.uid('section'), 'published', false),
  jsonb_build_array(jsonb_build_object('question_id', pg_temp.id('qa'), 'marks', 3)),
  pg_temp.id('quiz'), pg_temp.version('quiz')));
select results_eq(
  $$ select a.title, aq.marks from public.assessments a
     join public.assessment_questions aq on aq.assessment_id = a.id where a.id = pg_temp.id('quiz') $$,
  $$ values ('Renamed quiz', 3) $$,
  'a save over the current version is stored');
select ok(
  exists (select 1 from public.assessments where id = pg_temp.id('quiz2') and updated_at = pg_temp.version('quiz2')),
  'the save answers the id and the new version');

select throws_ok(
  $$ select public.save_assessment(jsonb_build_object('kind', 'quiz', 'title', 'Nope'), '[]'::jsonb,
       gen_random_uuid(), now()) $$,
  'P0002', null, 'a quiz that does not exist is not found, not a conflict');

-- E-7: the panel sends empty limits for a quiz turned into an exam; the settings fill them.
select tests.authenticate_as(tests.uid('admin'));
update public.app_settings set value = '900' where key = 'exam.default_time_limit_s';
update public.app_settings set value = '3' where key = 'exam.default_max_attempts';
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Now an exam', 'section_id', tests.uid('section'),
         'time_limit_s', null, 'max_attempts', null, 'published', false),
       jsonb_build_array(jsonb_build_object('question_id', pg_temp.id('qa'), 'marks', 3)),
       pg_temp.id('quiz'), pg_temp.version('quiz2')) $$,
  'a quiz is turned into an exam with empty limits');
select results_eq(
  $$ select kind::text, time_limit_s, max_attempts from public.assessments where id = pg_temp.id('quiz') $$,
  $$ values ('exam', 900, 3) $$,
  'the exam takes the admin''s defaults');

-- The pipeline's call carries no version and writes as before.
select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'From the pack', 'section_id', tests.uid('section'), 'published', false),
       '[]'::jsonb, pg_temp.id('quiz')) $$,
  'a save without a version (the publishing pipeline) is stored');

-- save_question ----------------------------------------------------------------------------------
insert into saved values ('q', public.save_question(
  '{"type": "numeric", "stem_md": "Half of 8?", "options": null, "marks": 1, "calculator": true, "tags": []}',
  '{"value": 4}', 'Because 8 / 2 = 4.'));
select is(
  pg_temp.version('q'),
  (select updated_at from public.questions where id = pg_temp.id('q')),
  'a new question answers its id and its version');

-- The worst case: a stale form puts back the key that was corrected meanwhile.
select throws_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "Half of 8?", "options": null, "marks": 1, "calculator": true, "tags": []}',
       '{"value": 5}', 'Stale', pg_temp.id('q'), pg_temp.version('q') - interval '1 minute') $$,
  'IG002', null, 'a save over a question that changed since is refused');
select results_eq(
  $$ select k.answer_key, k.solution_md from public.question_keys k where k.question_id = pg_temp.id('q') $$,
  $$ values ('{"value": 4}'::jsonb, 'Because 8 / 2 = 4.') $$,
  'the refused save left the key and the solution as they were');

insert into saved values ('q2', public.save_question(
  '{"type": "numeric", "stem_md": "Half of 10?", "options": null, "marks": 2, "calculator": true, "tags": []}',
  '{"value": 5}', 'Because 10 / 2 = 5.', pg_temp.id('q'), pg_temp.version('q')));
select results_eq(
  $$ select q.stem_md, q.marks, k.answer_key from public.questions q
     join public.question_keys k on k.question_id = q.id where q.id = pg_temp.id('q') $$,
  $$ values ('Half of 10?', 2, '{"value": 5}'::jsonb) $$,
  'a save over the current version stores the question and its key');
select ok(
  exists (select 1 from public.questions where id = pg_temp.id('q2') and updated_at = pg_temp.version('q2')),
  'the save answers the id and the new version');
select throws_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}',
       '{"value": 1}', '', gen_random_uuid(), now()) $$,
  'P0002', null, 'a question that does not exist is not found, not a conflict');
select lives_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "Half of 10?", "options": null, "marks": 2, "calculator": true, "tags": []}',
       '{"value": 5}', 'From the pack.', pg_temp.id('q')) $$,
  'a save without a version (the publishing pipeline) is stored');

-- The pipeline still imports and re-imports through both (save_pack_questions reads the id).
insert into saved values ('pack', jsonb_build_object(
  'format', 'ig-skool/lesson-pack', 'version', 1,
  'lesson', jsonb_build_object('title', 'Versioned lesson', 'notes_md', 'Notes'),
  'questions', jsonb_build_array(jsonb_build_object('ref', 'p1', 'type', 'numeric', 'stem_md', 'Two and two?',
    'options', null, 'answer_key', jsonb_build_object('value', 4), 'solution_md', 'Add.', 'marks', 1,
    'calculator', true, 'tags', '[]'::jsonb)),
  'quiz', jsonb_build_object('title', 'Quiz', 'questions', jsonb_build_array(jsonb_build_object('ref', 'p1'))),
  'exam', null));
insert into saved select 'import', public.import_lesson_pack_with_refs(tests.uid('section'), (select j from saved where name = 'pack'));
select is(
  (select count(*)::integer from public.assessment_questions aq join public.assessments a on a.id = aq.assessment_id
   where a.lesson_id = ((select j from saved where name = 'import') ->> 'lesson_id')::uuid),
  1, 'an imported pack makes its quiz with its question');
select tests.clear_authentication();
select lives_ok(
  $$ select public.sync_lesson_pack(((select j from saved where name = 'import') ->> 'lesson_id')::uuid,
       (select j from saved where name = 'pack'), (select j -> 'refs' from saved where name = 'import')) $$,
  'the pipeline syncs the pack again over its own questions');
select tests.authenticate_as(tests.uid('editor'));

-- Abuse: the wrong role, a weak session, anonymous callers --------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}',
       '{"value": 9}', '', pg_temp.id('q'), pg_temp.version('q2')) $$,
  'P0002', null, 'a teacher cannot change a question, with or without its version');
select throws_ok(
  $$ select public.save_assessment(jsonb_build_object('kind', 'quiz', 'title', 'Nope'), '[]'::jsonb,
       pg_temp.id('quiz'), now()) $$,
  'P0002', null, 'a teacher cannot change a quiz');

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}',
       '{"value": 9}', '', pg_temp.id('q'), now()) $$,
  'P0002', null, 'an editor with a weak session cannot change a question');
select throws_ok(
  $$ select public.save_assessment(jsonb_build_object('kind', 'quiz', 'title', 'Nope'), '[]'::jsonb) $$,
  '42501', null, 'an editor with a weak session cannot create a quiz');

select tests.authenticate_anon();
select throws_ok(
  $$ select public.save_question('{}', '{}', '', null, null) $$,
  '42501', null, 'anonymous callers cannot call save_question');
select throws_ok(
  $$ select public.save_assessment('{}', '[]', null, null) $$,
  '42501', null, 'anonymous callers cannot call save_assessment');

select tests.clear_authentication();
select results_eq(
  $$ select k.answer_key from public.question_keys k where k.question_id = pg_temp.id('q') $$,
  $$ values ('{"value": 5}'::jsonb) $$,
  'no refused call changed the key');

select * from finish();
