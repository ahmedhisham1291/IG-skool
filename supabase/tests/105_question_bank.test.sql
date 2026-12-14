-- W10 question bank: the image bucket, save_question, save_assessment and import_lesson_pack.
-- Editors and admins with a strong session may write; teachers, parents, kids and weak sessions
-- may not, and nobody but editors and admins reads questions, keys or images.
begin;
create extension if not exists pgtap with schema extensions;

select plan(41);

select tests.make_world();
create temporary table saved (name text primary key, id uuid) on commit drop;
create temporary table pack (body jsonb) on commit drop;
grant all on saved, pack to authenticated;

-- The bucket -----------------------------------------------------------------------------------
select is((select public from storage.buckets where id = 'question-images'), false, 'the image bucket is private');
select is((select file_size_limit from storage.buckets where id = 'question-images'), 2097152::bigint, 'images are limited to 2 MiB');
select set_eq(
  $$ select unnest(allowed_mime_types) from storage.buckets where id = 'question-images' $$,
  array['image/png', 'image/jpeg', 'image/webp'],
  'only PNG, JPEG and WebP images are accepted'
);

select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('question-images', '30000000-0000-4000-8000-000000000001.png') $$,
  'an editor can upload an image'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('question-images', 'folder/../x.svg') $$,
  '42501', null, 'an editor cannot upload under another name or type'
);
select isnt_empty(
  $$ select 1 from storage.objects where bucket_id = 'question-images' $$,
  'an editor reads image objects'
);

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('question-images', '30000000-0000-4000-8000-000000000002.png') $$,
  '42501', null, 'an editor with a weak session cannot upload'
);
select is_empty($$ select 1 from storage.objects where bucket_id = 'question-images' $$, 'a weak session reads no images');

select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('question-images', '30000000-0000-4000-8000-000000000003.png') $$,
  '42501', null, 'a teacher cannot upload an image'
);
select is_empty($$ select 1 from storage.objects where bucket_id = 'question-images' $$, 'a teacher reads no images');

select tests.authenticate_as(tests.uid('parent1'));
select is_empty($$ select 1 from storage.objects where bucket_id = 'question-images' $$, 'a parent reads no images');

select tests.authenticate_kid(tests.uid('kid1'));
select is_empty($$ select 1 from storage.objects where bucket_id = 'question-images' $$, 'a kid reads no images');
-- Storage refuses direct deletes in SQL (only its API deletes), so the delete rule is checked
-- on the policies themselves.
select tests.clear_authentication();
select is(
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'question images:%'),
  3::bigint, 'the bucket has a read, an insert and a delete policy'
);
select is(
  (select bool_and(coalesce(qual, with_check) like '%is_editor()%' and coalesce(qual, with_check) like '%strong_session()%')
   from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'question images:%'),
  true, 'every image policy needs an editor with a strong session'
);

select tests.authenticate_anon();
select is_empty($$ select 1 from storage.objects where bucket_id = 'question-images' $$, 'anonymous callers read no images');

-- save_question ----------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('q', (public.save_question(
  '{"type": "exact", "stem_md": "Simplify $\\sqrt{12}$", "options": null, "marks": 2, "calculator": false, "tags": ["surds", "number"], "image_path": "30000000-0000-4000-8000-000000000001.png"}',
  '{"accepted": ["2sqrt(3)"]}',
  'Since $12 = 4 \times 3$, $\sqrt{12} = 2\sqrt{3}$.'
) ->> 'id')::uuid);
select results_eq(
  $$ select type::text, marks, calculator, tags, image_path from public.questions where id = (select id from saved where name = 'q') $$,
  $$ values ('exact', 2, false, array['surds', 'number'], '30000000-0000-4000-8000-000000000001.png') $$,
  'an editor creates a question'
);
select is(
  (select answer_key from public.question_keys where question_id = (select id from saved where name = 'q')),
  '{"accepted": ["2sqrt(3)"]}'::jsonb,
  'the key is stored with the question'
);
select lives_ok(
  $$ select public.save_question(
       '{"type": "exact", "stem_md": "Simplify $\\sqrt{12}$", "options": null, "marks": 3, "calculator": false, "tags": [], "image_path": null}',
       '{"accepted": ["2sqrt(3)", "2root3"]}', 'Updated', (select id from saved where name = 'q')) $$,
  'an editor updates a question and its key'
);
select results_eq(
  $$ select q.marks, q.image_path, k.solution_md from public.questions q join public.question_keys k on k.question_id = q.id
     where q.id = (select id from saved where name = 'q') $$,
  $$ values (3, null::text, 'Updated') $$,
  'the update replaces the question and the key'
);
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": [], "image_path": "../secret.png"}', '{"value": 1}', '') $$,
  '23514', null, 'an image path must be a bucket object name'
);
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}', '{"value": 1}', '', gen_random_uuid()) $$,
  'P0002', null, 'updating a question that does not exist fails'
);

select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}', '{"value": 1}', '') $$,
  '42501', null, 'a teacher cannot create a question'
);
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}', '{"value": 5}', '', tests.uid('question1')) $$,
  'P0002', null, 'a teacher cannot change a question'
);
select is_empty('select 1 from public.question_keys', 'a teacher reads no keys');

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": []}', '{"value": 1}', '') $$,
  '42501', null, 'an editor with a weak session cannot create a question'
);

select tests.authenticate_kid(tests.uid('kid1'));
select is_empty('select 1 from public.questions', 'a kid reads no questions from the bank');
select is_empty('select 1 from public.question_keys', 'a kid reads no keys');

select tests.authenticate_anon();
select throws_ok(
  $$ select public.save_question('{}', '{}', '') $$,
  '42501', null, 'anonymous callers cannot call save_question'
);

-- save_assessment --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('exam', (public.save_assessment(
  jsonb_build_object('kind', 'exam', 'title', 'Section test', 'section_id', tests.uid('section'), 'published', false),
  jsonb_build_array(
    jsonb_build_object('question_id', (select id from saved where name = 'q'), 'marks', 3),
    jsonb_build_object('question_id', tests.uid('question1'), 'marks', 5)
  )
) ->> 'id')::uuid);
select results_eq(
  $$ select time_limit_s, max_attempts, section_id from public.assessments where id = (select id from saved where name = 'exam') $$,
  $$ values (1200, 2, tests.uid('section')) $$,
  'an exam gets the default limits'
);
select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Section test', 'section_id', tests.uid('section'),
         'time_limit_s', 600, 'max_attempts', 3, 'published', true),
       jsonb_build_array(jsonb_build_object('question_id', tests.uid('question1'), 'marks', 4)),
       (select id from saved where name = 'exam')) $$,
  'an editor reorders and trims an exam'
);
select results_eq(
  $$ select question_id, position, marks from public.assessment_questions where assessment_id = (select id from saved where name = 'exam') $$,
  $$ values (tests.uid('question1'), 0, 4) $$,
  'the list of questions is replaced in order'
);
select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'quiz', 'title', 'Second quiz', 'lesson_id', tests.uid('lesson1')), '[]') $$,
  '23505', null, 'a lesson has at most one quiz'
);

select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.save_assessment(jsonb_build_object('kind', 'quiz', 'title', 'Nope'), '[]') $$,
  '42501', null, 'a teacher cannot create a quiz'
);

-- import_lesson_pack -----------------------------------------------------------------------------
insert into pack values ($json$
{
  "format": "ig-skool/lesson-pack", "version": 1,
  "lesson": { "title": "Imported", "summary": "", "notes_md": "Notes" },
  "questions": [
    { "ref": "a", "type": "mcq", "stem_md": "Pick", "options": [{"id": "a", "text_md": "1"}, {"id": "b", "text_md": "2"}],
      "answer_key": {"correct": "b"}, "solution_md": "It is b", "marks": 1, "calculator": true, "tags": ["t"] },
    { "ref": "b", "type": "numeric", "stem_md": "Value", "options": null,
      "answer_key": {"value": 2}, "solution_md": "", "marks": 2, "calculator": false, "tags": [] }
  ],
  "quiz": { "title": "Quiz", "questions": [{ "ref": "a" }] },
  "exam": { "title": "Exam", "time_limit_s": 900, "max_attempts": 1, "questions": [{ "ref": "b", "marks": 4 }] }
}
$json$);

select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('lesson', public.import_lesson_pack(tests.uid('section'), (select body from pack)));
select results_eq(
  $$ select title, status::text, notes_md from public.lessons where id = (select id from saved where name = 'lesson') $$,
  $$ values ('Imported', 'draft', 'Notes') $$,
  'import creates a draft lesson'
);
select results_eq(
  $$ select a.kind::text, a.published, a.time_limit_s, a.max_attempts, count(aq.*), sum(aq.marks)::integer
     from public.assessments a join public.assessment_questions aq on aq.assessment_id = a.id
     where a.lesson_id = (select id from saved where name = 'lesson')
     group by a.id order by a.kind $$,
  $$ values ('quiz', false, null::integer, null::integer, 1::bigint, 1), ('exam', false, 900, 1, 1::bigint, 4) $$,
  'import creates an unpublished quiz and exam with their marks'
);
select is(
  (select k.solution_md from public.question_keys k join public.questions q on q.id = k.question_id where q.stem_md = 'Pick'),
  'It is b', 'import stores keys and solutions'
);

select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.import_lesson_pack(tests.uid('section'), (select body from pack)) $$,
  '42501', null, 'a teacher cannot import a pack'
);

-- Audit ----------------------------------------------------------------------------------------
select tests.clear_authentication();
select isnt_empty(
  $$ select 1 from public.audit_log where entity = 'question_keys' and action = 'content.update'
     and entity_id = (select id::text from saved where name = 'q') and data -> 'changed' ? 'answer_key' $$,
  'a key change is audited by column name'
);
select is_empty(
  $$ select 1 from public.audit_log
     where entity in ('questions', 'question_keys', 'assessment_questions')
       and (data::text like '%2sqrt(3)%' or data::text like '%Updated%' or data::text like '%Simplify%' or data::text like '%It is b%') $$,
  'no stem, key or solution is copied into the audit log'
);
select is(
  (select actor_id from public.audit_log where entity = 'questions' and entity_id = (select id::text from saved where name = 'q') and action = 'content.insert'),
  tests.uid('editor'), 'the audit names the editor'
);
select isnt_empty(
  $$ select 1 from public.audit_log where entity = 'assessments' and entity_id = (select id::text from saved where name = 'exam') $$,
  'quizzes and exams are audited'
);

select * from finish();
rollback;
