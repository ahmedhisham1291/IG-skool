-- W352 (docs/adr/0135): figures of questions. The drawn form sits in questions, the author's form
-- and the solution's figure with the answer key; no kid, parent or teacher reads any of the three
-- (the functions send the drawn form); an edit in the panel keeps them, a pack replaces them.
begin;
create extension if not exists pgtap with schema extensions;

select plan(45);

select tests.make_world();
create temporary table saved (name text primary key, id uuid) on commit drop;
create temporary table figures (name text primary key, body jsonb) on commit drop;
grant all on saved, figures to authenticated, service_role;
insert into figures values
  ('drawn', '{"v": 1, "figure": {"kind": "bricks", "rows": [[null], ["2", "5"]]}}'),
  ('solution', '{"v": 1, "figure": {"kind": "bricks", "rows": [["7"], ["2", "5"]]}}'),
  ('source', '{"figure": {"kind": "bricks", "rule": "add", "rows": [[null], ["2", "5"]]}, "figure_check": {"measure": "brick", "row": 0, "column": 0}}');

-- The columns --------------------------------------------------------------------------------------
select has_column('public', 'questions', 'figure', 'questions holds the drawn form');
select has_column('public', 'question_keys', 'figure_source', 'the author''s form sits with the key');
select has_column('public', 'question_keys', 'solution_figure', 'the solution''s figure sits with the key');
select hasnt_column('public', 'questions', 'figure_source', 'the author''s form is not beside the question');
select hasnt_column('public', 'questions', 'solution_figure', 'the solution''s figure is not beside the question');
select is(
  (select count(*) from information_schema.columns
   where table_schema = 'public' and column_name in ('figure', 'figure_source', 'solution_figure')),
  3::bigint, 'no view or other table shows a figure column'
);

select results_eq(
  $$ select value, is_public from public.app_settings where key = 'feature.question_figures' $$,
  $$ values ('false'::jsonb, true) $$, 'figures are switched off until the apps can draw them'
);

-- An editor saves a question with its figures -----------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved select 'q', (public.save_question(
  jsonb_build_object('type', 'numeric', 'stem_md', 'What is on top?', 'options', null, 'marks', 1, 'calculator', false, 'tags', '[]'::jsonb,
    'figure', (select body from figures where name = 'drawn'),
    'figure_source', (select body from figures where name = 'source'),
    'solution_figure', (select body from figures where name = 'solution')),
  '{"value": 7}', '2 + 5 = 7') ->> 'id')::uuid;
select is(
  (select figure from public.questions where id = (select id from saved where name = 'q')),
  (select body from figures where name = 'drawn'), 'the drawn form is stored with the question'
);
select results_eq(
  $$ select figure_source, solution_figure from public.question_keys where question_id = (select id from saved where name = 'q') $$,
  $$ select (select body from figures where name = 'source'), (select body from figures where name = 'solution') $$,
  'the author''s form and the solution''s figure are stored with the key, where an editor reads them'
);

-- The panel's question form sends no figure keys: they stay.
select lives_ok(
  $$ select public.save_question(
       '{"type": "numeric", "stem_md": "What number is on top?", "options": null, "marks": 2, "calculator": false, "tags": []}',
       '{"value": 7}', 'Add them.', (select id from saved where name = 'q')) $$,
  'an editor changes the words'
);
select results_eq(
  $$ select q.stem_md, q.figure, k.figure_source, k.solution_figure
     from public.questions q join public.question_keys k on k.question_id = q.id
     where q.id = (select id from saved where name = 'q') $$,
  $$ select 'What number is on top?', (select body from figures where name = 'drawn'),
       (select body from figures where name = 'source'), (select body from figures where name = 'solution') $$,
  'and all three figures are kept'
);

-- The checks ---------------------------------------------------------------------------------------
select throws_ok(
  $$ update public.questions set figure = (select body -> 'figure' from figures where name = 'source') where id = (select id from saved where name = 'q') $$,
  '23514', null, 'an author''s figure is refused beside the question'
);
select throws_ok(
  $$ update public.questions set figure = (select body from figures where name = 'source') where id = (select id from saved where name = 'q') $$,
  '23514', null, 'and so is the whole of the author''s form'
);
select throws_ok(
  $$ update public.questions set figure = (select body || '{"figure_check": {"by_eye": "x"}}' from figures where name = 'drawn') where id = (select id from saved where name = 'q') $$,
  '23514', null, 'a drawn form with a checking field is refused'
);
select throws_ok(
  $$ update public.questions set figure = jsonb_build_object('v', 1, 'figure', repeat('x', 17000)) where id = (select id from saved where name = 'q') $$,
  '23514', null, 'an oversized figure is refused'
);
select throws_ok(
  $$ update public.questions set figure = '"text"' where id = (select id from saved where name = 'q') $$,
  '23514', null, 'a figure is an object'
);
select throws_ok(
  $$ update public.question_keys set solution_figure = '{"kind": "bricks"}' where question_id = (select id from saved where name = 'q') $$,
  '23514', null, 'the solution''s figure is a drawn form too'
);
select throws_ok(
  $$ update public.question_keys set figure_source = to_jsonb(repeat('x', 100)) where question_id = (select id from saved where name = 'q') $$,
  '23514', null, 'the author''s form is an object'
);

-- Who reads them -----------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is_empty('select figure from public.questions', 'a kid reads no figure from the bank: the functions send the drawn form');
select is_empty('select figure_source from public.question_keys', 'a kid reads no author''s form');
select is_empty('select solution_figure from public.question_keys', 'a kid reads no solution figure');
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": true, "tags": [], "figure": null}', '{"value": 1}', '') $$,
  '42501', null, 'a kid saves no question'
);
select tests.authenticate_as(tests.uid('parent1'));
select is_empty('select figure from public.questions', 'a parent reads no figure from the bank');
select is_empty('select figure_source, solution_figure from public.question_keys', 'a parent reads neither key column');
select tests.authenticate_as(tests.uid('teacher1'));
select is_empty('select figure from public.questions', 'a teacher reads no figure from the bank');
select is_empty('select figure_source, solution_figure from public.question_keys', 'a teacher reads neither key column');
select tests.authenticate_as(tests.uid('editor'), 'aal1');
select is_empty('select figure from public.questions', 'an editor with a weak session reads no figure');
select is_empty('select figure_source, solution_figure from public.question_keys', 'nor a key column');
select tests.authenticate_as(tests.uid('admin'));
select isnt_empty('select 1 from public.question_keys where figure_source is not null', 'an admin reads the author''s form');
select tests.authenticate_anon();
select throws_ok('select figure from public.questions', '42501', null, 'anonymous callers have no access to questions');
select throws_ok('select figure_source from public.question_keys', '42501', null, 'nor to the keys');

-- The panel cannot change the answer under a figure (W356) --------------------------------------------
select tests.clear_authentication();
insert into saved select 'guarded', (public.save_question(
  jsonb_build_object('type', 'numeric', 'stem_md', 'The top brick?', 'marks', 1, 'calculator', false,
    'figure', (select body from figures where name = 'drawn'),
    'figure_source', (select body from figures where name = 'source')),
  '{"value": 7}', 'Add.') ->> 'id')::uuid;
insert into saved select 'solved', (public.save_question(
  jsonb_build_object('type', 'numeric', 'stem_md', 'Only the solution has one', 'marks', 1, 'calculator', false,
    'figure', null, 'solution_figure', (select body from figures where name = 'solution'),
    'figure_source', (select body from figures where name = 'source')),
  '{"value": 7}', 'Add.') ->> 'id')::uuid;
insert into saved select 'plain', (public.save_question(
  '{"type": "numeric", "stem_md": "No figure", "marks": 1, "calculator": false}', '{"value": 7}', '') ->> 'id')::uuid;
insert into saved select 'choice', (public.save_question(
  jsonb_build_object('type', 'mcq', 'stem_md', 'The top brick?', 'marks', 1, 'calculator', false,
    'options', '[{"id": "a", "text_md": "7"}, {"id": "b", "text_md": "9"}]'::jsonb,
    'figure', (select body from figures where name = 'drawn'),
    'figure_source', (select body from figures where name = 'source')),
  '{"correct": "a"}', '') ->> 'id')::uuid;
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select public.save_question('{"type": "mcq", "stem_md": "The top brick?", "marks": 1, "calculator": false,
       "options": [{"id": "a", "text_md": "8"}, {"id": "b", "text_md": "9"}]}',
     '{"correct": "a"}', '', (select id from saved where name = 'choice')) $$,
  'IG005', null, 'another text for the right option is another answer, under the same letter');
select is((select options -> 0 ->> 'text_md' from public.questions where id = (select id from saved where name = 'choice')),
  '7', 'and the option keeps its text');
select lives_ok(
  $$ select public.save_question('{"type": "mcq", "stem_md": "The top brick?", "marks": 1, "calculator": false,
       "options": [{"id": "a", "text_md": "7"}, {"id": "b", "text_md": "10"}]}',
     '{"correct": "a"}', '', (select id from saved where name = 'choice')) $$,
  'a wrong option may get another text');
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "New words", "marks": 1, "calculator": false}',
     '{"value": 8}', 'Add.', (select id from saved where name = 'guarded')) $$,
  'IG005', null, 'another answer is refused while the question has a figure');
select is((select stem_md from public.questions where id = (select id from saved where name = 'guarded')),
  'The top brick?', 'and nothing of that save is kept');
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": false}',
     '{"value": 8}', '', (select id from saved where name = 'solved')) $$,
  'IG005', null, 'also when only the solution has a figure');
select lives_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "New words", "marks": 2, "calculator": false}',
     '{"value": 7}', 'Better words.', (select id from saved where name = 'guarded')) $$,
  'the words may change while the answer stays');
select isnt((select figure from public.questions where id = (select id from saved where name = 'guarded')),
  null, 'and the figure stays');
select lives_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "No figure", "marks": 1, "calculator": false}',
     '{"value": 8}', '', (select id from saved where name = 'plain')) $$,
  'a question without a figure takes another answer as before');
select tests.clear_authentication();
select lives_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1, "calculator": false, "figure": null}',
     '{"value": 9}', '', (select id from saved where name = 'guarded')) $$,
  'a caller that sends the figure, or none, changes both together');

-- A pack replaces the figures, by ref --------------------------------------------------------------
select tests.clear_authentication();
set local role service_role;
insert into saved select 'pack', (public.save_pack_questions(
  jsonb_build_object('questions', jsonb_build_array(jsonb_build_object(
    'ref', 'q1', 'type', 'numeric', 'stem_md', 'With a figure', 'options', null, 'marks', 1, 'calculator', false, 'tags', '[]'::jsonb,
    'answer_key', '{"value": 7}'::jsonb, 'solution_md', '',
    'figure', (select body from figures where name = 'drawn'),
    'solution_figure', null,
    'figure_source', (select body from figures where name = 'source')))),
  '{}') ->> 'q1')::uuid;
select results_eq(
  $$ select q.figure is not null, k.figure_source is not null, k.solution_figure is null
     from public.questions q join public.question_keys k on k.question_id = q.id
     where q.id = (select id from saved where name = 'pack') $$,
  $$ values (true, true, true) $$, 'a pack''s question is stored with its figure'
);
select is(
  public.save_pack_questions(
    '{"questions": [{"ref": "q1", "type": "numeric", "stem_md": "Without", "options": null, "marks": 1, "calculator": false, "tags": [], "answer_key": {"value": 7}, "solution_md": ""}]}',
    jsonb_build_object('q1', (select id from saved where name = 'pack'))) ->> 'q1',
  (select id::text from saved where name = 'pack'), 'a newer pack updates the same question'
);
select results_eq(
  $$ select q.figure is null, k.figure_source is null, k.solution_figure is null
     from public.questions q join public.question_keys k on k.question_id = q.id
     where q.id = (select id from saved where name = 'pack') $$,
  $$ values (true, true, true) $$, 'a figure taken out of the pack is taken off the question'
);
reset role;

-- The audit log names the columns and holds no figure.
select is_empty(
  $$ select 1 from public.audit_log where data::text like '%bricks%' $$,
  'the audit log holds no figure'
);

select * from finish();
rollback;
