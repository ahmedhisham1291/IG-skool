-- W45 Lesson packs carry their diagrams: discard_lesson_import takes back a fresh pack import
-- when its pictures cannot be stored. It removes the lesson, its quiz and exam, and the questions
-- the same import made, and nothing else; only editors and admins with a strong session reach it.
-- Also the advisor tidy: handle_new_user() is a trigger only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(17);

select tests.make_world();
create temporary table saved (name text primary key, id uuid) on commit drop;
grant all on saved to authenticated, anon;

create temporary table pack (j jsonb) on commit drop;
grant select on pack to authenticated;
insert into pack select jsonb_build_object(
    'format', 'ig-skool/lesson-pack', 'version', 1,
    'lesson', jsonb_build_object('title', 'One', 'notes_md', '![A tree](diagrams/tree.png)'),
    'questions', jsonb_build_array(
      jsonb_build_object('ref', 'q', 'type', 'numeric', 'stem_md', 'Value', 'options', null,
        'answer_key', jsonb_build_object('value', 2), 'marks', 1, 'calculator', true, 'tags', '[]'::jsonb),
      jsonb_build_object('ref', 'bank', 'type', 'numeric', 'stem_md', 'Bank only', 'options', null,
        'answer_key', jsonb_build_object('value', 3), 'marks', 1, 'calculator', true, 'tags', '[]'::jsonb)),
    'exam', jsonb_build_object('title', 'Exam', 'questions', jsonb_build_array(jsonb_build_object('ref', 'q'))));

select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('one', public.import_lesson_pack(tests.uid('section'), (select j from pack)));
select is((select count(*) from public.questions where stem_md in ('Value', 'Bank only')), 2::bigint,
  'the import made its two questions');

-- The wrong roles and a weak session cannot discard it. ------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  'P0002', null, 'a parent cannot discard an import');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  'P0002', null, 'a teacher cannot discard an import');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  'P0002', null, 'a kid cannot discard an import');
select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  'P0002', null, 'a weak editor session cannot discard an import');
select tests.authenticate_anon();
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  '42501', null, 'an anonymous caller cannot call it');

select tests.clear_authentication();
select is((select count(*) from public.lessons where id = (select id from saved where name = 'one')), 1::bigint,
  'the import is still there after the refused calls');

-- Only a fresh draft import. -------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, tests.uid('lesson1')),
  'P0002', null, 'a published lesson is never discarded');
select tests.clear_authentication();
update public.lessons set created_at = now() - interval '1 hour' where id = tests.uid('lesson2');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.discard_lesson_import(%L) $$, tests.uid('lesson2')),
  'P0002', null, 'an older draft lesson is never discarded');
select throws_ok($$ select public.discard_lesson_import('00000000-0000-4000-8000-0000000000ff') $$,
  'P0002', null, 'an unknown lesson is refused');

-- The editor discards it: everything the import made goes, the rest stays. ------------------------
select lives_ok(format($$ select public.discard_lesson_import(%L) $$, (select id from saved where name = 'one')),
  'an editor discards a fresh import');
select tests.clear_authentication();
select is((select count(*) from public.lessons where id = (select id from saved where name = 'one')), 0::bigint,
  'the lesson is gone');
select is((select count(*) from public.assessments where lesson_id = (select id from saved where name = 'one')),
  0::bigint, 'its exam is gone');
select is((select count(*) from public.questions where stem_md in ('Value', 'Bank only')), 0::bigint,
  'its questions are gone, the bank-only one too');
select ok((select count(*) from public.questions) > 0 and exists (select 1 from public.lessons where id = tests.uid('lesson2')),
  'the other questions and lessons stay');

-- handle_new_user() is a trigger only. ----------------------------------------------------------
select ok(not has_function_privilege('anon', 'public.handle_new_user()', 'execute'),
  'anon cannot call handle_new_user()');
select ok(not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute'),
  'a signed-in user cannot call handle_new_user()');

select * from finish();
rollback;
