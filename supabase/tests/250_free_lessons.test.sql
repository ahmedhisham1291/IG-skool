-- W245 (adr 0127): the free lessons of every kid. With free_period off a kid without Pro opens a
-- free lesson and no other; only an admin marks one; nothing changes while free_period is true.
begin;
create extension if not exists pgtap with schema extensions;

select plan(42);

select tests.make_world();
create function tests.w245_open(p_who text, p_lesson uuid) returns boolean language sql stable as $$
  select public.can_access_lesson(tests.uid(p_who), p_lesson)
$$;
create function tests.w245_section() returns uuid language sql stable as $$
  select section_id from public.lessons where id = tests.uid('lesson1')
$$;
create function tests.w245_exam(p_who text) returns boolean language sql stable as $$
  select public.can_access_section(tests.uid(p_who), tests.w245_section())
$$;

-- A second live lesson of the same chapter, with a published quiz, as lesson1 has.
insert into public.lessons (id, section_id, title, position, status)
values ('24500000-0000-4000-8000-000000000002', tests.w245_section(), 'Second lesson', 90, 'published');
insert into public.assessments (id, kind, lesson_id, title, published)
values ('24500000-0000-4000-8000-000000000003', 'quiz', '24500000-0000-4000-8000-000000000002', 'Quiz two', true);
insert into public.assessments (kind, lesson_id, title, published)
select 'quiz', tests.uid('lesson1'), 'Quiz one', true
where not exists (select 1 from public.assessments a
  where a.lesson_id = tests.uid('lesson1') and a.kind = 'quiz' and a.published);

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select is((select count(*) from public.lessons where is_free), 0::bigint, 'every lesson starts as Pro');
select ok(tests.w245_open('kid1', tests.uid('lesson1')), 'while the free period is on, a kid opens a Pro lesson');
select ok(tests.w245_exam('kid1'), 'and the chapter''s exam');

-- An admin marks one lesson ----------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select is(public.admin_set_lessons_free(true, p_lesson => tests.uid('lesson1')), 1, 'an admin makes one lesson free');
select is(public.admin_set_lessons_free(true, p_lesson => tests.uid('lesson1')), 0, 'a repeat changes nothing');
select tests.clear_authentication();
select results_eq($$ select data #> '{changed,is_free}', actor_id from public.audit_log
  where entity = 'lessons' and entity_id = tests.uid('lesson1')::text and data #> '{changed,is_free}' is not null $$,
  $$ values ('{"old": false, "new": true}'::jsonb, tests.uid('admin')) $$, 'the change is audited, once, with the admin');
select ok(tests.w245_open('kid1', '24500000-0000-4000-8000-000000000002'), 'the other lesson is as open as before');

-- Payments on ------------------------------------------------------------------------------------
update public.app_settings set value = 'false' where key = 'free_period';
select ok(tests.w245_open('kid1', tests.uid('lesson1')), 'a kid without Pro opens the free lesson');
select ok(not tests.w245_open('kid1', '24500000-0000-4000-8000-000000000002'), 'and not the other one');
select ok(not tests.w245_exam('kid1'), 'nor the exam of a chapter with a Pro lesson');
select ok(tests.w245_open('parent1', tests.uid('lesson1')), 'a parent without a Pro kid opens the free lesson');
select ok(not tests.w245_open('parent1', '24500000-0000-4000-8000-000000000002'), 'and not the other one');
select ok(tests.w245_open('admin', '24500000-0000-4000-8000-000000000002')
  and tests.w245_open('editor', '24500000-0000-4000-8000-000000000002'), 'staff open both');
insert into public.entitlements (user_id, source, kind) values (tests.uid('kid1'), 'admin', 'grant');
select ok(tests.w245_open('kid1', '24500000-0000-4000-8000-000000000002'), 'a kid with Pro opens the Pro lesson');
select ok(tests.w245_exam('kid1'), 'and the exam');
select ok(not tests.w245_open('kid2', '24500000-0000-4000-8000-000000000002'), 'a brother or sister does not');

update public.lessons set status = 'draft' where id = tests.uid('lesson1');
select ok(not tests.w245_open('kid2', tests.uid('lesson1')), 'a free lesson that is not live is closed');
update public.lessons set status = 'published' where id = tests.uid('lesson1');
update public.profiles set deactivated_at = now() where id = tests.uid('kid2');
select ok(not tests.w245_open('kid2', tests.uid('lesson1')), 'and a disabled kid opens nothing free either');
update public.profiles set deactivated_at = null where id = tests.uid('kid2');

-- A whole chapter --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select is(public.admin_set_lessons_free(true, p_section => tests.w245_section()),
  (select count(*)::integer - 1 from public.lessons where section_id = tests.w245_section()),
  'a chapter is made free: every lesson that was not');
select tests.clear_authentication();
select is((select count(*) from public.lessons where section_id = tests.w245_section() and not is_free), 0::bigint,
  'so all of its lessons are');
select is((select count(*) from public.lessons where section_id <> tests.w245_section() and is_free), 0::bigint,
  'and none of another chapter');
select is((select data ->> 'free' from public.audit_log where action = 'content.set_free'
  and entity_id = tests.w245_section()::text), 'true', 'with one entry for the chapter');
select ok(tests.w245_exam('kid2'), 'then its exam is free as well');
-- A lesson of another chapter that this one shows too counts for its exam (adr 0108).
insert into public.sections (id, subject_id, title, position, published)
select '24500000-0000-4000-8000-000000000004', subject_id, 'Another chapter', 91, true
from public.sections where id = tests.w245_section();
insert into public.lessons (id, section_id, title, position, status)
values ('24500000-0000-4000-8000-000000000005', '24500000-0000-4000-8000-000000000004', 'Placed lesson', 1, 'published');
insert into public.assessments (kind, lesson_id, title, published)
values ('quiz', '24500000-0000-4000-8000-000000000005', 'Quiz five', true);
insert into public.lesson_placements (lesson_id, section_id, position)
values ('24500000-0000-4000-8000-000000000005', tests.w245_section(), 95);
select ok(not tests.w245_exam('kid2'), 'a Pro lesson placed in the chapter closes the exam again');
insert into public.sections (id, subject_id, title, position, published)
select '24500000-0000-4000-8000-000000000006', subject_id, 'Empty chapter', 92, true
from public.sections where id = tests.w245_section();
select ok(not public.can_access_section(tests.uid('kid2'), '24500000-0000-4000-8000-000000000006'),
  'a chapter without lessons is not free');
select tests.authenticate_as(tests.uid('admin'));
select ok(public.admin_set_lessons_free(false, p_section => tests.w245_section()) > 0, 'a chapter goes back to Pro');
select tests.clear_authentication();
select ok(not tests.w245_open('kid2', tests.uid('lesson1')), 'and its lessons close');

-- Who may choose --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select public.admin_set_lessons_free(true, p_lesson => tests.uid('lesson1')) $$, '42501', null,
  'an editor cannot call it');
select throws_ok($$ update public.lessons set is_free = true where id = tests.uid('lesson1') $$, '42501', null,
  'nor write the column');
select throws_ok(format($$ insert into public.lessons (section_id, title, is_free) values (%L, 'Mine', true) $$,
  tests.w245_section()), '42501', null, 'nor add a free lesson');
select lives_ok($$ update public.lessons set summary = 'A new line' where id = tests.uid('lesson1') $$,
  'the rest of a lesson is still theirs');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select public.admin_set_lessons_free(true, p_lesson => tests.uid('lesson1')) $$, '42501', null,
  'a parent cannot');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select public.admin_set_lessons_free(true, p_lesson => tests.uid('lesson1')) $$, '42501', null,
  'nor an admin with a weak session');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ select public.admin_set_lessons_free(true) $$, '22023', null, 'something must be named');
select throws_ok($$ select public.admin_set_lessons_free(true, tests.uid('lesson1'), tests.uid('lesson1')) $$, '22023',
  null, 'and one thing only');
select throws_ok($$ select public.admin_set_lessons_free(null, tests.uid('lesson1')) $$, '22023', null, 'and which way');
select throws_ok($$ select public.admin_set_lessons_free(true, '24500000-0000-4000-8000-00000000dead') $$, 'P0002', null,
  'an unknown lesson is not found');
select tests.clear_authentication();
select ok(not has_function_privilege('anon', 'public.admin_set_lessons_free(boolean, uuid, uuid)', 'execute'),
  'anon cannot call it');
select ok(not has_function_privilege('authenticated', 'public.section_is_free(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.can_access_lesson(uuid, uuid)', 'execute'),
  'the access rules are not for clients');

update public.app_settings set value = 'true' where key = 'free_period';
select ok(tests.w245_open('kid2', '24500000-0000-4000-8000-000000000002'),
  'with the free period on again, every lesson is open to everyone');
select is((select count(*) from public.lessons where is_free), 0::bigint, 'and the choices are as they were left');
select ok((select bool_and(p.prosecdef) from pg_proc p where p.oid in (
  'public.can_access_lesson(uuid, uuid)'::regprocedure, 'public.can_access_section(uuid, uuid)'::regprocedure,
  'public.section_is_free(uuid)'::regprocedure)), 'the access rules stay security definer');

select * from finish();
rollback;
