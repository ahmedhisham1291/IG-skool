-- Editors manage content and read answer keys, but no people. Admins read everything.
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

select tests.make_world();
-- Classes belong to feature.teachers, which is off by default (docs/adr/0124).
update public.app_settings set value = 'true' where key = 'feature.teachers';

select tests.authenticate_as(tests.uid('editor'));
select isnt_empty($$ select 1 from public.question_keys where question_id = tests.uid('question1') $$, 'editor reads answer keys');
select isnt_empty($$ select 1 from public.lessons where id = tests.uid('lesson2') $$, 'editor reads draft lessons');
select results_eq('select id from public.profiles', array[tests.uid('editor')], 'editor reads no other people');
select is_empty('select 1 from public.attempts', 'editor reads no attempts');
select is_empty($$ select 1 from public.attachments where kid_id is not null or class_id is not null $$, 'editor reads no class or kid attachments');
select lives_ok(
  $$ insert into public.lessons (section_id, title) values (tests.uid('section'), 'New lesson') $$,
  'editor can create a lesson'
);
select lives_ok(
  $$ update public.question_keys set solution_md = 'Updated' where question_id = tests.uid('question1') $$,
  'editor can edit an answer key'
);
select throws_ok(
  $$ insert into public.classes (subject_id, name) values (tests.uid('subject'), 'Nope') $$,
  '42501', null, 'editor cannot create a class'
);

select tests.authenticate_as(tests.uid('admin'));
select set_eq(
  $$ select id from public.profiles where id::text like '10000000-%' $$,
  $$ select tests.uid(n) from unnest(array['admin', 'editor', 'teacher1', 'teacher2', 'parent1', 'parent2', 'kid1', 'kid2', 'kid3']) as n $$,
  'admin reads every profile'
);
select is((select count(*) from public.attempts where kid_id in (tests.uid('kid1'), tests.uid('kid3'))), 2::bigint, 'admin reads every attempt');
select isnt_empty($$ select 1 from public.app_settings where key = 'test.private' $$, 'admin reads private settings');
select isnt_empty('select 1 from public.audit_log', 'admin reads the audit log');
select isnt_empty('select 1 from public.question_keys', 'admin reads answer keys');
select lives_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid2')) $$,
  'admin can add a kid to a class'
);

select * from finish();
rollback;
