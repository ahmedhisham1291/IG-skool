-- W320 (adr 0129): content withdrawn by its marker in content/. A withdrawn lesson is a draft that
-- neither a publishing run nor the panel can publish; no kid or parent sees it, nothing of it is
-- deleted, and a chapter exam never waits for it. Only the service role writes the marker.
begin;
create extension if not exists pgtap with schema extensions;

select plan(47);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

-- lesson1 (live, with a quiz, an exam, attempts and progress) came from content/; so did the
-- chapter exam of its section. lesson2 is the chapter's other lesson.
insert into public.content_sources (source_key, lesson_id, pack_hash) values
  ('year-8/07-x/7-6-0b-reordering', tests.uid('lesson1'), repeat('a', 64));
update public.lessons set status = 'published', is_free = true where id = tests.uid('lesson2');
insert into saved values ('test1', jsonb_build_object(
  'format', 'ig-skool/unit-test', 'version', 1, 'title', 'Chapter exam',
  'questions', jsonb_build_array(jsonb_build_object('ref', 'own1', 'type', 'numeric',
    'stem_md', 'Own question', 'options', null, 'answer_key', jsonb_build_object('value', 7),
    'solution_md', 'Seven.', 'marks', 2, 'calculator', false, 'tags', '[]'::jsonb)),
  'items', '[]'::jsonb));
-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
set local role service_role;
insert into saved select 'exam', public.sync_unit_test('year-8/07-x', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test1'), '[{"own_ref": "own1"}]'::jsonb, repeat('c', 64));
reset role;
create function pg_temp.exam() returns uuid language sql as $$
  select (j ->> 'assessment_id')::uuid from saved where name = 'exam' $$;
update public.assessments set published = true where id = pg_temp.exam();
insert into public.notifications (user_id, kind, title, data) values
  (tests.uid('kid1'), 'lesson_published', 'New lesson', jsonb_build_object('lesson_id', tests.uid('lesson1')));
-- kid3 has finished only lesson2.
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at)
values (tests.uid('kid3'), tests.uid('lesson2'), 300, 100, now());

create function pg_temp.kept() returns text language sql security definer as $$
  select concat_ws('/',
    (select count(*) from public.attempts t join public.assessments a on a.id = t.assessment_id
     where a.lesson_id = tests.uid('lesson1')),
    (select count(*) from public.lesson_progress where lesson_id = tests.uid('lesson1')),
    (select count(*) from public.lesson_videos where lesson_id = tests.uid('lesson1')),
    (select count(*) from public.assessment_questions aq join public.assessments a on a.id = aq.assessment_id
     where a.lesson_id = tests.uid('lesson1'))) $$;
insert into saved values ('kept', to_jsonb(pg_temp.kept()));

-- Before ------------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid3'));
select is((select locked from public.v_unit_test_progress where assessment_id = pg_temp.exam()
  and kid_id = tests.uid('kid3')), true, 'the chapter exam waits for lesson1');
select is((select count(*) from public.my_notifications() where kind = 'lesson_published'), 0::bigint,
  'kid3 has no such notification');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.my_notifications() where kind = 'lesson_published'), 1::bigint,
  'kid1 has one');
insert into saved values ('unread', to_jsonb(public.unread_notification_count()));
select tests.clear_authentication();

-- Who may call ------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
insert into saved select 'completed', to_jsonb(u.lessons_completed) from public.admin_usage_summary() u;
select throws_ok(format($$ select public.withdraw_content_lesson(%L, 'page 1', '2026-12-26') $$, tests.uid('lesson1')),
  '42501', null, 'an admin cannot withdraw a lesson');
select throws_ok(format($$ select public.restore_content_lesson(%L) $$, tests.uid('lesson1')),
  '42501', null, 'an admin cannot end a withdrawal');
select throws_ok(format($$ select public.withdraw_unit_test(%L, 'page 1', '2026-12-26') $$, pg_temp.exam()),
  '42501', null, 'an admin cannot withdraw a chapter exam');
select throws_ok(format($$ select public.restore_unit_test(%L) $$, pg_temp.exam()),
  '42501', null, 'an admin cannot bring a chapter exam back');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ update public.lessons set status = 'draft', withdrawn_on = '2026-12-26',
  withdrawn_reason = 'page 1' where id = %L $$, tests.uid('lesson1')),
  '42501', null, 'an editor cannot write the marker of a lesson');
select throws_ok(format($$ insert into public.lessons (section_id, title, withdrawn_on, withdrawn_reason)
  values (%L, 'New', '2026-12-26', 'page 1') $$, tests.uid('section')),
  '42501', null, 'nor make a lesson with it');
select throws_ok(format($$ update public.assessments set published = false, withdrawn_on = '2026-12-26',
  withdrawn_reason = 'page 1' where id = %L $$, pg_temp.exam()),
  '42501', null, 'nor write the marker of an exam');
select tests.clear_authentication();

-- Withdraw ----------------------------------------------------------------------------------------
insert into saved values ('l1', to_jsonb(tests.uid('lesson1')));
create function pg_temp.id(p text) returns uuid language sql as $$
  select (j #>> '{}')::uuid from saved where name = p $$;
set local role service_role;
select throws_ok($$ select public.withdraw_content_lesson(gen_random_uuid(), 'page 1', '2026-12-26') $$,
  'P0002', null, 'only a lesson of the pipeline can be withdrawn');
select throws_ok($$ select public.withdraw_content_lesson(pg_temp.id('l1'), null, '2026-12-26') $$,
  '22023', null, 'a withdrawal needs a reason');
select throws_ok($$ select public.withdraw_content_lesson(pg_temp.id('l1'), repeat('x', 301), '2026-12-26') $$,
  '23514', null, 'a reason of more than 300 characters is refused');
select is((select status::text from public.lessons where id = pg_temp.id('l1')), 'published', 'and nothing changed');
select ok(public.withdraw_content_lesson(pg_temp.id('l1'), 'Learner 8, 7.6, page 160', '2026-12-26'), 'withdrawn');
select ok(not public.withdraw_content_lesson(pg_temp.id('l1'), 'Learner 8, 7.6, page 160', '2026-12-26'),
  'a repeated call changes nothing');
reset role;
select results_eq(
  $$ select status::text, withdrawn_reason, withdrawn_on from public.lessons where id = tests.uid('lesson1') $$,
  $$ values ('draft', 'Learner 8, 7.6, page 160', date '2026-12-26') $$, 'a draft with its reason and date');
select results_eq(
  $$ select data ->> 'reason', data ->> 'date', data ->> 'source', data ->> 'was' from public.audit_log
     where action = 'content.lesson_withdrawn' and entity_id = tests.uid('lesson1')::text $$,
  $$ values ('Learner 8, 7.6, page 160', '2026-12-26', 'year-8/07-x/7-6-0b-reordering', 'published') $$,
  'logged once, with the reason');
select is(to_jsonb(pg_temp.kept()), (select j from saved where name = 'kept'),
  'attempts, progress, video and questions are all kept');

-- What people see ---------------------------------------------------------------------------------
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'no kid can open it');
select tests.authenticate_kid(tests.uid('kid1'));
select is_empty($$ select 1 from public.lessons where id = tests.uid('lesson1') $$, 'a kid does not see the lesson');
select is_empty($$ select 1 from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1') $$,
  'nor its row of progress');
select is_empty($$ select 1 from public.v_attempt_history where lesson_id = tests.uid('lesson1') $$,
  'nor its attempts');
select is((select count(*) from public.my_notifications() where kind = 'lesson_published'), 0::bigint,
  'nor the notification that leads to it');
select is(public.unread_notification_count(), (select (j #>> '{}')::integer - 1 from saved where name = 'unread'),
  'which is not counted as unread');
select is(public.withdrawn_lesson_ids(), array[tests.uid('lesson1')::text], 'only its id can be asked for');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(public.withdrawn_lesson_ids(), '{}'::text[], 'and a weak session is told nothing');
select tests.authenticate_anon();
select throws_ok($$ select public.withdrawn_lesson_ids() $$, '42501', null, 'nor can a visitor ask');
select tests.authenticate_as(tests.uid('parent1'));
select is_empty($$ select 1 from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1') $$,
  'a parent does not see it either');
select is((select lessons_total from public.kid_section_progress(tests.uid('kid1')) where section_id = tests.uid('section')),
  1::bigint, 'and the chapter counts one lesson');
select tests.authenticate_as(tests.uid('admin'));
select is((select lessons_completed from public.admin_usage_summary()),
  (select (j #>> '{}')::bigint - 1 from saved where name = 'completed'), 'the panel counts it out');
select isnt_empty($$ select 1 from public.lessons where id = tests.uid('lesson1') and withdrawn_on is not null $$,
  'an admin sees it with its marker');

-- A kid is never held back by it -------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid3'));
select is((select locked from public.v_unit_test_progress where assessment_id = pg_temp.exam()
  and kid_id = tests.uid('kid3')), false, 'the chapter exam opens for a kid who finished the rest');
select tests.clear_authentication();
select ok(public.section_is_free(tests.uid('section')), 'the exam is free once every lesson left is');
update public.assessments set published = false where id = pg_temp.exam();
update public.content_unit_tests set published_test_hash = null where assessment_id = pg_temp.exam();
set local role service_role;
select is(public.publish_unit_test(pg_temp.exam()), 0, 'publishing the chapter exam does not wait for it');
reset role;
select ok((select published from public.assessments where id = pg_temp.exam()), 'the chapter exam is published');

-- It stays withdrawn --------------------------------------------------------------------------------
update public.content_sources set pack_hash = repeat('b', 64) where lesson_id = tests.uid('lesson1');
set local role service_role;
select is(public.publish_content_lesson(pg_temp.id('l1')), 'withdrawn', 'a run does not publish it, also with a changed pack');
select throws_ok($$ update public.lessons set status = 'published' where id = pg_temp.id('l1') $$, '23514', null,
  'nobody can publish it, whoever they are');
reset role;
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ update public.lessons set status = 'published' where id = %L $$, tests.uid('lesson1')),
  'IG004', null, 'the panel is told why');
select throws_ok(format($$ update public.lessons set withdrawn_on = null, withdrawn_reason = null where id = %L $$, tests.uid('lesson1')),
  '42501', null, 'and cannot take the marker off');
select tests.clear_authentication();

-- And comes back ------------------------------------------------------------------------------------
set local role service_role;
select ok(public.restore_content_lesson(pg_temp.id('l1')), 'the marker is taken off');
select ok(not public.restore_content_lesson(pg_temp.id('l1')), 'once');
select is(public.publish_content_lesson(pg_temp.id('l1')), 'published', 'and the next publish shows it again');

-- A chapter exam -----------------------------------------------------------------------------------
select ok(public.withdraw_unit_test(pg_temp.exam(), 'Learner 8, 7.6, page 160', '2026-12-26'), 'an exam is withdrawn');
select is(public.publish_unit_test(pg_temp.exam()), 0, 'a run leaves it');
reset role;
select ok(not (select published from public.assessments where id = pg_temp.exam()), 'it is off');
set local role service_role;
select ok(public.restore_unit_test(pg_temp.exam()), 'its marker is taken off');
reset role;

select * from finish();
rollback;
