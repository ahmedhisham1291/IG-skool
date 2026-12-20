-- W06: every change to subjects, sections and lessons is written to audit_log by a trigger,
-- with the actor from the session. Clients still cannot write or (unless admin) read the log.
begin;
create extension if not exists pgtap with schema extensions;

select plan(25);

select tests.make_world();

-- The entries of one row, read as postgres.
create or replace function pg_temp.audit_for(p_entity_id text)
returns setof public.audit_log
language sql
as $$ select * from public.audit_log where entity_id = p_entity_id order by created_at, action $$;

-- Creating
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ insert into public.subjects (id, slug, title, position) values ('30000000-0000-4000-8000-000000000001', 'physics', 'Physics', 1) $$,
  'editor creates a subject'
);
select lives_ok(
  $$ insert into public.sections (id, subject_id, title, position) values ('30000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', 'Forces', 0) $$,
  'editor creates a section'
);
select lives_ok(
  $$ insert into public.lessons (id, section_id, title, position) values
     ('30000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000002', 'Newton one', 0),
     ('30000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000002', 'Newton two', 1) $$,
  'editor creates two lessons'
);
select is_empty('select 1 from public.audit_log', 'editor cannot read the audit log');

select tests.clear_authentication();
select results_eq(
  $$ select action, entity, actor_id, data ->> 'title' from pg_temp.audit_for('30000000-0000-4000-8000-000000000001') $$,
  $$ values ('content.insert', 'subjects', tests.uid('editor'), 'Physics') $$,
  'creating a subject is recorded with its actor and title'
);
select is(
  (select count(*) from public.audit_log
   where actor_id = tests.uid('editor') and action = 'content.insert' and entity in ('sections', 'lessons')),
  3::bigint,
  'creating sections and lessons is recorded'
);

-- Ordering
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ update public.lessons set position = case id
       when '30000000-0000-4000-8000-000000000003' then 1 else 0 end
     where section_id = '30000000-0000-4000-8000-000000000002' $$,
  'editor swaps the order of two lessons'
);
select tests.clear_authentication();
select is(
  (select data -> 'changed' -> 'position' from pg_temp.audit_for('30000000-0000-4000-8000-000000000003') where action = 'content.update'),
  '{"old": 0, "new": 1}'::jsonb,
  'a new position is recorded with the old one'
);

-- Publishing
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ update public.lessons set status = 'published' where id = '30000000-0000-4000-8000-000000000004' $$,
  'editor publishes a lesson'
);
select tests.clear_authentication();
select is(
  (select data -> 'changed' from pg_temp.audit_for('30000000-0000-4000-8000-000000000004')
   where action = 'content.update' and data -> 'changed' ? 'status'),
  '{"status": {"old": "draft", "new": "published"}}'::jsonb,
  'publishing is recorded as a status change, without the timestamp'
);

-- Editing notes: the length is recorded, not the text
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ update public.lessons set notes_md = 'Force is $F = ma$.', summary = 'Short'
     where id = '30000000-0000-4000-8000-000000000003' $$,
  'editor edits the notes'
);
select tests.clear_authentication();
select is(
  (select data -> 'changed' from pg_temp.audit_for('30000000-0000-4000-8000-000000000003')
   where action = 'content.update' and data -> 'changed' ? 'notes_md'),
  '{"notes_md": {"length": 18}, "summary": {"length": 5}}'::jsonb,
  'long text is named with its length, not copied'
);

-- An update that changes nothing leaves no entry
select tests.authenticate_as(tests.uid('editor'));
update public.subjects set title = 'Physics' where id = '30000000-0000-4000-8000-000000000001';
select tests.clear_authentication();
select is(
  (select count(*) from pg_temp.audit_for('30000000-0000-4000-8000-000000000001') where action = 'content.update'),
  0::bigint,
  'an update with no change is not recorded'
);

-- Publishing a subject and a section
select tests.authenticate_as(tests.uid('editor'));
update public.subjects set published = true where id = '30000000-0000-4000-8000-000000000001';
update public.sections set published = true where id = '30000000-0000-4000-8000-000000000002';
select tests.clear_authentication();
select is(
  (select count(*) from public.audit_log
   where action = 'content.update' and data -> 'changed' -> 'published' = '{"old": false, "new": true}'::jsonb
     and entity_id in ('30000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002')),
  2::bigint,
  'publishing a subject and a section is recorded'
);

-- Deleting cascades, and each removed row is recorded
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ delete from public.sections where id = '30000000-0000-4000-8000-000000000002' $$,
  'editor deletes a section with its lessons'
);
select tests.clear_authentication();
select set_eq(
  $$ select entity, entity_id, data ->> 'title' from public.audit_log where action = 'content.delete' $$,
  $$ values
     ('sections', '30000000-0000-4000-8000-000000000002', 'Forces'),
     ('lessons', '30000000-0000-4000-8000-000000000003', 'Newton one'),
     ('lessons', '30000000-0000-4000-8000-000000000004', 'Newton two') $$,
  'deleting a section records it and each of its lessons'
);

-- Who cannot
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ insert into public.audit_log (action, entity) values ('forged', 'lessons') $$,
  '42501', null, 'editor cannot write the audit log directly'
);
select throws_ok(
  $$ select public.audit_content_change() $$,
  '42501', null, 'editor cannot call the audit function'
);

select tests.authenticate_as(tests.uid('teacher1'));
update public.lessons set title = 'Hacked' where id = tests.uid('lesson1');
select throws_ok(
  $$ insert into public.lessons (section_id, title) values (tests.uid('section'), 'Teacher lesson') $$,
  '42501', null, 'teacher cannot create a lesson'
);

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  $$ insert into public.lessons (section_id, title) values (tests.uid('section'), 'Weak lesson') $$,
  '42501', null, 'editor with a weak session cannot create a lesson'
);

-- A signed-in kid (a registered session, so the editor-only policy and not strong_session refuses).
select tests.authenticate_kid(tests.uid('kid1'));
update public.subjects set title = 'Kid subject' where id = tests.uid('subject');

select tests.clear_authentication();
select is(
  (select title from public.subjects where id = tests.uid('subject')),
  'Test subject',
  'kid update changed nothing'
);
select is(
  (select title from public.lessons where id = tests.uid('lesson1')),
  'Live lesson',
  'teacher update changed nothing'
);
select is(
  (select count(*) from public.audit_log where actor_id in (tests.uid('teacher1'), tests.uid('kid1'))),
  0::bigint,
  'refused writes leave no entry'
);
select is(
  (select count(*) from public.audit_log where data ->> 'title' in ('Weak lesson', 'Teacher lesson')),
  0::bigint,
  'refused inserts leave no entry'
);

-- The admin reads what editors did
select tests.authenticate_as(tests.uid('admin'));
select isnt_empty(
  $$ select 1 from public.audit_log where actor_id = tests.uid('editor') and action like 'content.%' $$,
  'admin reads content changes in the audit log'
);

select * from finish();
rollback;
