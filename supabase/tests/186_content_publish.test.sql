-- W48 Publishing lessons from the repository: import_lesson_pack_with_refs (the panel's import,
-- with the ref -> question map), sync_lesson_pack (a newer pack updates the same lesson, the same
-- questions and the same quiz and exam without touching attempts), and the two service-only
-- tables content_sources and content_publish_tokens.
begin;
create extension if not exists pgtap with schema extensions;

select plan(31);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

create function pg_temp.question(p_ref text, p_stem text, p_value numeric)
returns jsonb language sql as $$
  select jsonb_build_object('ref', p_ref, 'type', 'numeric', 'stem_md', p_stem, 'options', null,
    'answer_key', jsonb_build_object('value', p_value), 'solution_md', 'Because.',
    'marks', 1, 'calculator', true, 'tags', '[]'::jsonb)
$$;

insert into saved values ('pack1', jsonb_build_object(
  'format', 'ig-skool/lesson-pack', 'version', 1,
  'lesson', jsonb_build_object('title', 'Synced lesson', 'notes_md', 'First notes'),
  'questions', jsonb_build_array(
    pg_temp.question('q', 'Exam question', 2),
    pg_temp.question('bank', 'Bank only', 3),
    pg_temp.question('qz', 'Quiz question', 4)),
  'quiz', jsonb_build_object('title', 'Quiz', 'questions', jsonb_build_array(jsonb_build_object('ref', 'qz'))),
  'exam', jsonb_build_object('title', 'Exam', 'questions', jsonb_build_array(jsonb_build_object('ref', 'q', 'marks', 5)))));

-- The import with refs, as the panel's editor ------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved select 'import', public.import_lesson_pack_with_refs(tests.uid('section'), (select j from saved where name = 'pack1'));
select tests.clear_authentication();

create function pg_temp.lesson() returns uuid language sql as $$
  select (j ->> 'lesson_id')::uuid from saved where name = 'import' $$;
create function pg_temp.ref(p text) returns uuid language sql as $$
  select (j -> 'refs' ->> p)::uuid from saved where name = 'import' $$;
create function pg_temp.assessment(p_kind text) returns uuid language sql as $$
  select id from public.assessments where lesson_id = pg_temp.lesson() and kind = p_kind::public.assessment_kind $$;

select is((select status::text from public.lessons where id = pg_temp.lesson()), 'draft',
  'the import made a draft lesson');
select is((select count(*) from jsonb_object_keys((select j -> 'refs' from saved where name = 'import'))),
  3::bigint, 'the import answers a question id for every ref');
select is((select stem_md from public.questions where id = pg_temp.ref('bank')), 'Bank only',
  'a ref points at its question');
select is((select marks from public.assessment_questions where assessment_id = pg_temp.assessment('exam')
  and question_id = pg_temp.ref('q')), 5, 'the exam item keeps its own marks');
select ok(not (select published from public.assessments where id = pg_temp.assessment('quiz')),
  'the imported quiz is not published');

-- The wrong roles ----------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(format($$ select public.import_lesson_pack_with_refs(%L, %L) $$, tests.uid('section'),
  (select j from saved where name = 'pack1')), '42501', null, 'a parent cannot import a pack');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(format($$ select public.import_lesson_pack_with_refs(%L, %L) $$, tests.uid('section'),
  (select j from saved where name = 'pack1')), '42501', null, 'a kid cannot import a pack');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.sync_lesson_pack(%L, %L, '{}') $$, pg_temp.lesson(),
  (select j from saved where name = 'pack1')), '42501', null, 'an editor cannot call sync_lesson_pack');
select throws_ok($$ select * from public.content_sources $$, '42501', null,
  'an editor cannot read content_sources');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok(format($$ select public.sync_lesson_pack(%L, %L, '{}') $$, pg_temp.lesson(),
  (select j from saved where name = 'pack1')), '42501', null, 'an admin cannot call sync_lesson_pack');
select throws_ok($$ select * from public.content_publish_tokens $$, '42501', null,
  'an admin cannot read content_publish_tokens');
select throws_ok($$ insert into public.content_publish_tokens (token_hash, expires_at)
  values (repeat('a', 64), now() + interval '1 hour') $$, '42501', null,
  'an admin cannot write a publishing key');
select tests.authenticate_anon();
select throws_ok($$ select * from public.content_sources $$, '42501', null,
  'an anonymous caller cannot read content_sources');
select throws_ok(format($$ select public.sync_lesson_pack(%L, '{}', '{}') $$, pg_temp.lesson()),
  '42501', null, 'an anonymous caller cannot call sync_lesson_pack');
select tests.clear_authentication();

-- A kid's attempt on the published exam -------------------------------------------------------------
update public.assessments set published = true, time_limit_s = 900 where id = pg_temp.assessment('exam');
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score)
values ('20000000-0000-4000-8000-0000000000aa', pg_temp.assessment('exam'), tests.uid('kid1'), 'submitted', now(), 5, 5);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded)
values ('20000000-0000-4000-8000-0000000000aa', pg_temp.ref('q'), '"2"', true, 5);
insert into saved select 'exam_before', to_jsonb(pg_temp.assessment('exam'));

-- A newer pack: q changes and moves to the quiz, qz leaves, q2 is new in the exam, the exam's
-- time limit is left out.
insert into saved values ('pack2', jsonb_build_object(
  'format', 'ig-skool/lesson-pack', 'version', 1,
  'lesson', jsonb_build_object('title', 'Synced lesson, second take', 'notes_md', 'New notes',
    'lab_slug', 'y8-1-1-test'),
  'questions', jsonb_build_array(
    pg_temp.question('q', 'Exam question, reworded', 7),
    pg_temp.question('bank', 'Bank only', 3),
    pg_temp.question('q2', 'A new exam question', 9)),
  'quiz', jsonb_build_object('title', 'Quiz', 'questions', jsonb_build_array(jsonb_build_object('ref', 'q'))),
  'exam', jsonb_build_object('title', 'Exam, second take', 'questions', jsonb_build_array(jsonb_build_object('ref', 'q2')))));

set local role service_role;
insert into saved select 'sync', public.sync_lesson_pack(pg_temp.lesson(),
  (select j from saved where name = 'pack2'), (select j -> 'refs' from saved where name = 'import'));
select throws_ok(format($$ select public.sync_lesson_pack(%L, %L, '{}') $$, '20000000-0000-4000-8000-000000000005',
  (select j from saved where name = 'pack2')), 'P0002', null, 'a lesson that does not exist is refused');
insert into public.content_sources (source_key, lesson_id, pack_hash, question_refs)
values ('year-8/01-integers/1-1-test', pg_temp.lesson(), repeat('b', 64), (select j from saved where name = 'sync'));
select throws_ok($$ insert into public.content_sources (source_key, lesson_id, pack_hash)
  values ('year-8/../x', gen_random_uuid(), repeat('b', 64)) $$, '23514', null,
  'a folder key outside the year/unit/lesson shape is refused');
select throws_ok($$ insert into public.content_publish_tokens (token_hash, expires_at)
  values (repeat('c', 64), now() + interval '1 day') $$, '23514', null,
  'a publishing key cannot live longer than three hours');
reset role;

select is((select j ->> 'q' from saved where name = 'sync')::uuid, pg_temp.ref('q'),
  'a known ref keeps its question id');
select is((select stem_md from public.questions where id = pg_temp.ref('q')), 'Exam question, reworded',
  'the question is updated in place');
select is((select (answer_key ->> 'value')::numeric from public.question_keys where question_id = pg_temp.ref('q')),
  7::numeric, 'its answer key is updated');
select ok(exists (select 1 from public.assessment_questions where assessment_id = pg_temp.assessment('quiz')
  and question_id = pg_temp.ref('q')), 'the question moved from the exam to the quiz');
select ok(exists (select 1 from public.assessment_questions where assessment_id = pg_temp.assessment('exam')
  and question_id = (select j ->> 'q2' from saved where name = 'sync')::uuid), 'a new ref is a new exam question');
select is((select count(*) from public.questions where id = pg_temp.ref('qz')), 1::bigint,
  'a question that left the pack stays in the bank');
select ok(not exists (select 1 from public.assessment_questions where question_id = pg_temp.ref('qz')),
  'and leaves the quiz');
select is(pg_temp.assessment('exam'), (select (j #>> '{}')::uuid from saved where name = 'exam_before'),
  'the exam is the same row');
select ok((select published from public.assessments where id = pg_temp.assessment('exam')),
  'the exam stays published');
select is((select time_limit_s from public.assessments where id = pg_temp.assessment('exam')), 900,
  'the exam keeps its time limit when the pack leaves it out');
select is((select count(*) from public.attempt_answers where attempt_id = '20000000-0000-4000-8000-0000000000aa'),
  1::bigint, 'the kid''s answer is still there');
select is((select score from public.attempts where id = '20000000-0000-4000-8000-0000000000aa'), 5::numeric,
  'and the attempt keeps its score');
select is((select title || ' | ' || notes_md || ' | ' || lab_slug || ' | ' || status
  from public.lessons where id = pg_temp.lesson()),
  'Synced lesson, second take | New notes | y8-1-1-test | draft', 'the lesson text is updated and its status kept');
select is((select count(*) from public.content_sources where lesson_id = pg_temp.lesson()), 1::bigint,
  'the service role records the folder of the lesson');

select * from finish();
rollback;
