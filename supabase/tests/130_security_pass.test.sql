-- W20 security pass: the schema-wide guards that catch the next mistake (functions, views,
-- buckets), signed-out sessions, the answer key rule, role and ownership abuse, device code
-- tries, file clean-up and account deletion leaving nothing behind.
begin;
create extension if not exists pgtap with schema extensions;

select plan(50);

-- Functions ------------------------------------------------------------------------------------

select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prorettype <> 'trigger'::regtype
       and has_function_privilege('anon', p.oid, 'execute') $$,
  'anon can call no function in public'
);

-- A new function that signed-in users may call is a new endpoint: it needs its own abuse tests
-- and a line here.
select set_eq(
  $$ select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prorettype <> 'trigger'::regtype
       and has_function_privilege('authenticated', p.oid, 'execute') $$,
  array[
    'is_admin()', 'is_editor()', 'current_app_role()', 'strong_session()', 'my_access()', 'my_session_replaced()', 'panel_access(p_touch boolean)',
    'is_parent_of(kid uuid)', 'teaches_class(class uuid)', 'teachers_on()', 'teaches_kid(kid uuid)',
    'in_class(class uuid)', 'can_see_kid(kid uuid)', 'can_see_attempt(attempt uuid)',
    'lesson_is_live(lesson uuid)', 'lesson_completable(p_lesson uuid)', 'assert_can_see_kid(p_kid uuid)',
    'kid_lesson_progress(p_kid uuid, p_subject uuid)', 'kid_section_progress(p_kid uuid, p_subject uuid)',
    'kid_consent(p_kid uuid)', 'kid_lesson_placements(p_kid uuid)', 'lesson_mistakes_ok(p jsonb)', 'chapter_exam_best_pct(p_kid uuid, p_section uuid)',
    'chapter_exam_bests(p_kids uuid[])', 'chapter_grades(p_kids uuid[], p_subject uuid)',
    'completable(l lessons)', 'missing_parts(l lessons)', 'complete_lessons_only()',
    'lesson_is_complete(p_lesson uuid)', 'section_exam_is_live(p_section uuid)',
    'live_lesson_ids()', 'live_section_ids()', 'live_exam_section_ids()', 'listed_section_ids()', 'exam_only_section_ids()', 'coming_soon_lessons(p_kid uuid)', 'coming_soon_placements(p_kid uuid)',
    'fresh_question_assessments()',
    'section_is_live(section uuid)', 'kid_unit_test_progress(p_kid uuid, p_subject uuid)',
    'kid_subject_progress(p_kid uuid)', 'kid_outline(p_kid uuid)', 'chapter_labs()', 'kid_mistakes(p_kid uuid)', 'kid_mistake_chapters(p_kid uuid)', 'kid_labs(p_kid uuid)', 'save_lab_progress(p_slug text, p_done integer, p_total integer, p_tasks text)', 'kid_study_days(p_kid uuid, p_zone text)', 'kid_time_spent(p_kid uuid)',
    'kid_attempt_history(p_kid uuid, p_lesson uuid, p_limit integer, p_before timestamp with time zone)',
    'class_lesson_progress(p_class uuid)', 'kids_progress_summary(p_class uuid, p_subject uuid)',
    'class_progress_by_kid(p_class uuid)',
    'visible_kid_ids()', 'lesson_progress_of_kids(p_kids uuid[], p_subject uuid)', 'subject_progress_of_kids(p_kids uuid[])',
    'assert_strong_user()', 'unread_notification_count(p_kinds text[])', 'unregister_push_token(p_token text)',
    'withdrawn_lesson_ids()', 'hidden_exam_attempt_ids()', 'my_open_assessment_ids()',
    'my_notifications(p_limit integer, p_before timestamp with time zone, p_kinds text[])', 'inbox_kinds(p_kinds text[])',
    'register_push_token(p_token text, p_platform push_platform)', 'mark_notifications_read(p_ids uuid[])',
    'set_weekly_goal(p_goal integer)', 'set_exam_plan(p_date date, p_book text)', 'kid_rewards(p_kid uuid)', 'my_daily_challenge()', 'my_placement()', 'set_gift(p_kid uuid, p_title text, p_points integer)', 'set_streak_gift(p_kid uuid, p_title text, p_days integer)', 'remove_gift(p_kid uuid, p_streak boolean)', 'give_gift(p_kid uuid, p_streak boolean)', 'set_study_reminder(p_kid uuid, p_days integer[], p_minute integer)', 'my_notification_prefs()', 'set_notification_prefs(p_push boolean, p_weekly_email boolean)',
    'save_assessment(p_assessment jsonb, p_questions jsonb, p_id uuid, p_expected_updated_at timestamp with time zone)',
    'import_lesson_pack(p_section_id uuid, p_pack jsonb)', 'discard_lesson_import(p_lesson_id uuid)',
    'save_question(p_question jsonb, p_answer_key jsonb, p_solution_md text, p_id uuid, p_expected_updated_at timestamp with time zone)',
    'can_add_attachment(p_lesson uuid, p_class uuid, p_kid uuid)',
    'can_read_attachment(p_lesson uuid, p_class uuid, p_kid uuid, p_created_by uuid)',
    'can_remove_attachment(p_created_by uuid)', 'admin_find_kids(p_query text)', 'require_admin()',
    'admin_section_usage()', 'admin_usage_summary()', 'admin_question_misses(p_limit integer)',
    'admin_attachment_kids()',
    'reorder_content(p_kind text, p_ids uuid[], p_parent uuid)',
    'admin_people(p_search text, p_role app_role, p_id uuid, p_parent uuid, p_limit integer, p_offset integer)',
    'admin_set_lessons_free(p_free boolean, p_lesson uuid, p_section uuid)', 'admin_set_deactivated(p_user uuid, p_deactivated boolean)',
    'year_allows_subject("user" uuid, subject uuid)', 'year_allows_section("user" uuid, section uuid)',
    'year_allows_lesson("user" uuid, lesson uuid)',
    'pack_assessment_items(p_pack jsonb, p_kind text, p_refs jsonb)',
    'save_pack_questions(p_pack jsonb, p_refs jsonb)',
    'save_pack_assessments(p_lesson uuid, p_pack jsonb, p_refs jsonb)',
    'import_lesson_pack_with_refs(p_section_id uuid, p_pack jsonb)'
  ],
  'signed-in users can call exactly the reviewed functions'
);

select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%') $$,
  'every security definer function pins its search_path'
);

select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef and p.prosrc ~ 'question_keys'
       and has_function_privilege('authenticated', p.oid, 'execute') $$,
  'no function a client can call reads question_keys with raised rights'
);

-- Views and buckets ----------------------------------------------------------------------------

select is_empty(
  $$ select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('v', 'm')
       and not coalesce(c.reloptions @> array['security_invoker=true'], false) $$,
  'every view runs with the rights of its caller'
);

select is_empty(
  $$ select distinct v.relname from pg_depend d
     join pg_rewrite r on r.oid = d.objid
     join pg_class v on v.oid = r.ev_class
     where d.refobjid = 'public.question_keys'::regclass and v.relname <> 'question_keys' $$,
  'no view reads question_keys'
);

select is_empty($$ select id from storage.buckets where public $$, 'every bucket is private');

select is_empty(
  $$ select p.policyname from pg_policies p
     where p.schemaname = 'storage' and p.tablename = 'objects' and p.permissive = 'PERMISSIVE'
       and coalesce(p.qual, '') || coalesce(p.with_check, '') not like '%strong_session()%' $$,
  'every storage policy that lets someone in needs a strong session'
);

-- Signed-out and malformed sessions -------------------------------------------------------------

select tests.make_world();

select tests.authenticate_as(tests.uid('parent1'));
select ok(public.strong_session(), 'a live aal2 session is strong');
select is((select count(*)::integer from public.attempts where kid_id = tests.uid('kid1')), 1, 'it reads the kid''s attempts');
select tests.sign_out();
select ok(not public.strong_session(), 'the same token after sign-out is not strong');
select is((select count(*)::integer from public.attempts), 0, 'a signed-out token reads no attempts');
select is((select count(*)::integer from public.profiles where id = tests.uid('parent1')), 1, 'only the own profile row stays readable');

select tests.authenticate_as(tests.uid('parent1'), 'aal2', null, false);
select ok(not public.strong_session(), 'a token whose session never existed or was revoked is not strong');

select tests.clear_authentication();
select set_config('request.jwt.claims', jsonb_build_object('sub', tests.uid('admin'), 'role', 'authenticated', 'aal', 'aal2', 'session_id', 'not-a-uuid')::text, true);
select set_config('role', 'authenticated', true);
select ok(not public.strong_session(), 'a malformed session id is refused without an error');

select tests.authenticate_kid(tests.uid('kid1'));
select ok(public.strong_session(), 'a registered kid session is strong');
select tests.sign_out();
select ok(not public.strong_session(), 'a registered kid session is weak once signed out');

select tests.clear_authentication();
insert into auth.sessions (id, user_id, not_after) values ('50000000-0000-4000-8000-000000000001', tests.uid('admin'), now() - interval '1 minute');
select tests.authenticate_as(tests.uid('admin'), 'aal2', '50000000-0000-4000-8000-000000000001');
select ok(not public.strong_session(), 'a session past its time box is not strong');

select tests.clear_authentication();

-- The answer key rule: no key or solution for kids, parents or teachers ---------------------------

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.question_keys), 0, 'kid: no answer key');
select is((select count(*)::integer from public.questions), 0, 'kid: no question bank (questions come from start-attempt)');
select is((select count(*)::integer from public.assessment_questions), 0, 'kid: no question lists');
select throws_ok(
  $$ select public.save_question('{"type": "numeric", "stem_md": "x", "marks": 1}', '{"value": 1}', 'x') $$,
  '42501', null, 'kid: cannot write a question'
);
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::integer from public.question_keys), 0, 'parent: no answer key');
select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*)::integer from public.question_keys), 0, 'teacher: no answer key');
select is((select count(*)::integer from public.questions), 0, 'teacher: no question bank');
select tests.authenticate_as(tests.uid('editor'));
select ok(exists (select 1 from public.question_keys where question_id = tests.uid('question1')), 'editor: reads the key');

-- A question is in quizzes or in exams, never both: a quiz would give the exam's answer away.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values (tests.uid('quiz1'), tests.uid('question1'), 2, 1) $$,
  '23514', null, 'an exam question cannot join a quiz'
);
select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values (tests.uid('exam1'), tests.uid('question2'), 2, 1) $$,
  '23514', null, 'a quiz question cannot join an exam'
);
select tests.clear_authentication();
insert into public.assessments (id, kind, section_id, title) values ('80000000-0000-4000-8000-000000000001', 'exam', tests.uid('section'), 'Section exam');
insert into public.assessment_questions (assessment_id, question_id, position, marks) values ('80000000-0000-4000-8000-000000000001', tests.uid('question1'), 1, 1);
select throws_ok(
  $$ update public.assessments set kind = 'quiz', max_attempts = null, time_limit_s = null where id = tests.uid('exam1') $$,
  '23514', null, 'an exam cannot turn into a quiz while its questions are in another exam'
);

-- Raising one's own role, adopting a kid, writing server-only rows --------------------------------

select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ update public.profiles set role = 'admin' where id = auth.uid() $$, '42501', null, 'a parent cannot raise their role');
select throws_ok($$ update public.profiles set parent_id = auth.uid() where id = tests.uid('kid3') $$, '42501', null, 'a parent cannot adopt another family''s kid');
select throws_ok($$ update public.profiles set deactivated_at = null where id = auth.uid() $$, '42501', null, 'nobody lifts their own deactivation');
select throws_ok($$ insert into public.kid_sessions (kid_id, device_id, session_id) values (tests.uid('kid1'), 'x', gen_random_uuid()) $$, '42501', null, 'a parent cannot register a kid device directly');
select throws_ok($$ insert into public.attempts (assessment_id, kid_id) values (tests.uid('exam1'), tests.uid('kid1')) $$, '42501', null, 'a parent cannot write attempts');
select throws_ok($$ insert into public.consents (parent_id, kid_id, text_version) values (tests.uid('parent2'), null, 'x') $$, '42501', null, 'a parent cannot accept consent for another parent');
select throws_ok($$ select * from public.kid_attempt_history(tests.uid('kid3')) $$, '42501', null, 'a parent cannot read another family''s history');
select is((select count(*)::integer from public.attempts where kid_id = tests.uid('kid3')), 0, 'a parent reads no attempt of another family');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ update public.profiles set username = 'admin_x' where id = auth.uid() $$, '42501', null, 'a kid cannot change their username');
select is((select count(*)::integer from public.profiles where id = tests.uid('kid2')), 0, 'a kid cannot see a sibling''s profile');

-- Device codes: W27 replaced the per-code tries with kid-sign-in's claimed limits
-- (140_kid_sign_in.test.sql).
select tests.clear_authentication();

-- Stored files: queued with their rows, removed when nothing uses them ---------------------------

insert into storage.objects (bucket_id, name, created_at) values
  ('attachments', tests.uid('lesson1') || '/k3/sheet.pdf', now()),
  ('attachments', tests.uid('lesson1') || '/fresh.pdf', now()),
  ('attachments', tests.uid('lesson1') || '/never-attached.pdf', now() - interval '2 days'),
  ('question-images', '70000000-0000-4000-8000-000000000001.png', now()),
  ('captions', tests.uid('lesson1') || '/en.vtt', now());
update public.attachments set kind = 'file', url = null, storage_path = tests.uid('lesson1') || '/k3/sheet.pdf',
  file_name = 'sheet.pdf', content_type = 'application/pdf', size_bytes = 10 where id = tests.uid('att_kid3');
update public.questions set image_path = '70000000-0000-4000-8000-000000000001.png' where id = tests.uid('question1');
update public.lesson_videos set text_tracks = jsonb_build_array(jsonb_build_object('id', 't1', 'storage_path', tests.uid('lesson1') || '/en.vtt'))
  where lesson_id = tests.uid('lesson1');

select set_eq(
  $$ select path from public.storage_cleanup_batch(100) $$,
  array[tests.uid('lesson1') || '/never-attached.pdf'],
  'only an old file that nothing uses is listed; fresh uploads and files in use stay'
);
update public.questions set image_path = null where id = tests.uid('question1');
update public.lesson_videos set text_tracks = '[]' where lesson_id = tests.uid('lesson1');
select set_eq(
  $$ select bucket || ':' || path from public.storage_deletions $$,
  array['question-images:70000000-0000-4000-8000-000000000001.png', 'captions:' || tests.uid('lesson1') || '/en.vtt'],
  'a removed question image and caption track are queued at once'
);

-- Account deletion end to end (the database part): delete-family deletes the auth users.
insert into auth.audit_log_entries (id, payload, created_at) values
  (gen_random_uuid(), json_build_object('actor_id', tests.uid('parent2'), 'actor_username', 'parent2@test.invalid'), now()),
  (gen_random_uuid(), json_build_object('actor_id', tests.uid('admin'), 'traits', json_build_object('user_id', tests.uid('kid3'))), now()),
  (gen_random_uuid(), json_build_object('actor_id', tests.uid('admin')), now());
insert into auth.sessions (id, user_id) values (gen_random_uuid(), tests.uid('kid3')), (gen_random_uuid(), tests.uid('parent2'));
insert into public.kid_sessions (kid_id, device_id, session_id) values (tests.uid('kid3'), 'device hash', gen_random_uuid());
insert into public.device_codes (kid_id, created_by, code_hash) values (tests.uid('kid3'), tests.uid('parent2'), repeat('a', 64));
insert into public.audit_log (actor_id, action, entity, entity_id, data) values
  (tests.uid('parent2'), 'kid.delete', 'profiles', tests.uid('kid3')::text, '{}');

select is(public.purge_auth_audit(array[tests.uid('kid3'), tests.uid('parent2')]), 2, 'purge_auth_audit() removes the family''s Auth audit entries');
delete from auth.users where id in (tests.uid('kid3'), tests.uid('parent2'));

create function pg_temp.rows_naming(p_ids uuid[])
returns table (tbl text, col text, n bigint)
language plpgsql
as $$
declare
  c record;
begin
  for c in
    select a.table_name, a.column_name from information_schema.columns a
    join information_schema.tables t on t.table_schema = a.table_schema and t.table_name = a.table_name
    where a.table_schema in ('public', 'auth') and a.data_type = 'uuid' and t.table_type = 'BASE TABLE'
      and a.table_name <> 'audit_log'
  loop
    return query execute format(
      'select %L::text, %L::text, count(*) from %I.%I where %I = any ($1) having count(*) > 0',
      c.table_name, c.column_name,
      (select table_schema from information_schema.columns where table_name = c.table_name and column_name = c.column_name limit 1),
      c.table_name, c.column_name)
    using p_ids;
  end loop;
end;
$$;

select is_empty(
  format($$ select * from pg_temp.rows_naming(array[%L, %L]::uuid[]) $$, tests.uid('kid3'), tests.uid('parent2')),
  'no row in public or auth names the deleted family'
);
select is(
  (select count(*)::integer from auth.audit_log_entries e
   where e.payload::text like '%' || tests.uid('kid3') || '%' or e.payload::text like '%' || tests.uid('parent2') || '%'),
  0, 'Auth''s audit trail names nobody of the family'
);
select ok(
  (select bool_and(not (a.data::text ~* '(name|email|phone|username)')) from public.audit_log a
   where a.actor_id = tests.uid('parent2') or a.entity_id in (tests.uid('kid3')::text, tests.uid('parent2')::text)),
  'what audit_log keeps of the family is ids only'
);
select ok(
  exists (select 1 from public.storage_deletions where path = tests.uid('lesson1') || '/k3/sheet.pdf'),
  'the deleted kid''s attachment file is queued for removal'
);
select ok(
  exists (select 1 from public.storage_cleanup_batch(100) where path = tests.uid('lesson1') || '/k3/sheet.pdf'),
  'and listed for storage-cleanup at once'
);
select is(public.storage_cleanup_done(array['attachments'], array[tests.uid('lesson1') || '/k3/sheet.pdf']), 1, 'storage_cleanup_done() clears the queue row');

-- Housekeeping ------------------------------------------------------------------------------------

insert into public.rate_limits (key, window_start, count) values
  ('fn:old', now() - interval '3 days', 1), ('fn:new', now(), 1);
select public.housekeeping_if_due();
select set_eq($$ select key from public.rate_limits where key like 'fn:%' $$, array['fn:new'], 'old rate-limit windows are pruned');

select ok(not has_function_privilege('authenticated', 'public.purge_auth_audit(uuid[])', 'execute'), 'only functions purge');

select * from finish();
rollback;
