-- W206 (adr 0117): a quiz that a pack adds to a lesson already live is published with it (a
-- coming-soon lesson filled later), a quiz of a draft lesson waits for the lesson, and a quiz staff
-- hid stays hidden when the pack is synced again. Only the service role may sync.
begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

create function pg_temp.pack(p_title text, p_quiz boolean) returns jsonb language sql as $$
  select jsonb_build_object(
    'format', 'ig-skool/lesson-pack', 'version', 1,
    'lesson', jsonb_build_object('title', p_title),
    'questions', case when p_quiz then jsonb_build_array(jsonb_build_object(
      'ref', 'qz', 'type', 'numeric', 'stem_md', 'How many factors does $12$ have?', 'options', null,
      'answer_key', jsonb_build_object('value', 6), 'solution_md', 'Six.', 'marks', 1,
      'calculator', false, 'tags', '[]'::jsonb)) else '[]'::jsonb end)
    || case when p_quiz then jsonb_build_object('quiz', jsonb_build_object('title', 'Quiz',
      'questions', jsonb_build_array(jsonb_build_object('ref', 'qz')))) else '{}'::jsonb end
$$;

-- A coming-soon lesson: imported without a quiz, then published.
select tests.authenticate_as(tests.uid('editor'));
insert into saved select 'live', public.import_lesson_pack_with_refs(tests.uid('section'), pg_temp.pack('Factors', false));
insert into saved select 'draft', public.import_lesson_pack_with_refs(tests.uid('section'), pg_temp.pack('Multiples', false));
select tests.clear_authentication();
update public.lessons set status = 'published' where id = (select (j ->> 'lesson_id')::uuid from saved where name = 'live');

create function pg_temp.quiz(p text) returns public.assessments language sql as $$
  select a.* from public.assessments a
  where a.lesson_id = (select (j ->> 'lesson_id')::uuid from saved where name = p) and a.kind = 'quiz' $$;

-- Its pack now brings a quiz.
select lives_ok($$ select public.sync_lesson_pack((select (j ->> 'lesson_id')::uuid from saved where name = 'live'),
  pg_temp.pack('Factors', true), '{}'::jsonb) $$, 'the filled pack syncs');
select ok((pg_temp.quiz('live')).published, 'the new quiz of a live lesson is published');

select public.sync_lesson_pack((select (j ->> 'lesson_id')::uuid from saved where name = 'draft'),
  pg_temp.pack('Multiples', true), '{}'::jsonb);
select ok(not (pg_temp.quiz('draft')).published, 'the new quiz of a draft lesson waits for the lesson');

-- Staff hide the live quiz; the next sync keeps it hidden.
update public.assessments set published = false where id = (pg_temp.quiz('live')).id;
select public.sync_lesson_pack((select (j ->> 'lesson_id')::uuid from saved where name = 'live'),
  pg_temp.pack('Factors', true), (select jsonb_build_object('qz', aq.question_id)
    from public.assessment_questions aq where aq.assessment_id = (pg_temp.quiz('live')).id));
select ok(not (pg_temp.quiz('live')).published, 'a quiz staff hid stays hidden');
select is((select count(*) from public.assessments a where a.lesson_id =
  (select (j ->> 'lesson_id')::uuid from saved where name = 'live')), 1::bigint, 'still one quiz');

-- The wrong role.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select public.sync_lesson_pack((select (j ->> 'lesson_id')::uuid from saved where name = 'live'),
  pg_temp.pack('Factors', true), '{}'::jsonb) $$, '42501', null, 'an editor may not sync a pack');

select * from finish();
rollback;
