-- Schema-wide guarantees: RLS everywhere, strong_session() on every table, grants,
-- helper permissions, triggers and check_rate_limit().
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tables_are('public', array[
  'profiles', 'consents', 'consent_texts', 'kid_sessions', 'device_codes', 'rate_limits',
  'classes', 'class_members', 'subjects', 'sections', 'lessons', 'lesson_placements', 'lesson_recap_covers', 'lesson_videos', 'attachments',
  'questions', 'question_keys', 'assessments', 'assessment_questions', 'attempts', 'attempt_answers',
  'lesson_progress', 'practice_answers', 'question_help', 'question_lessons', 'saved_lessons', 'lab_progress', 'study_plans', 'point_events', 'gifts', 'daily_questions', 'placement_questions', 'exam_drafts', 'notifications', 'push_tokens', 'notification_prefs',
  'notification_events', 'push_tickets', 'weekly_reports', 'storage_deletions',
  'whatsapp_steps', 'totp_steps', 'verified_sessions', 'panel_sessions', 'parent_sessions',
  'password_resets', 'email_changes', 'email_codes',
  'content_sources', 'content_publish_tokens', 'content_narration_sources',
  'content_unit_tests',
  'plans', 'subscriptions', 'entitlements', 'family_billing', 'trial_memory', 'billing_intents',
  'billing_events', 'billing_payments', 'app_settings', 'audit_log'
], 'public has exactly the tables of the data model');

select views_are('public', array[
  'v_lesson_grades', 'v_section_progress', 'v_lesson_progress', 'v_subject_progress', 'v_attempt_history',
  'v_unit_test_progress', 'v_completable_lessons', 'v_lesson_state'
], 'public has the progress and grade views');

select is_empty(
  $$ select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity $$,
  'row-level security is on for every table'
);

select is_empty(
  $$ select t.tablename from pg_tables t
     where t.schemaname = 'public'
       and not exists (
         select 1 from pg_policies p
         where p.schemaname = 'public' and p.tablename = t.tablename
           and p.permissive = 'RESTRICTIVE' and p.cmd in ('ALL', 'SELECT')
           and p.qual like '%strong_session()%'
       ) $$,
  'every table has a restrictive strong_session() policy on reads'
);

select is_empty(
  $$ select t.tablename, c.cmd from pg_tables t
     cross join (values ('INSERT'), ('UPDATE'), ('DELETE')) as c (cmd)
     where t.schemaname = 'public'
       and not exists (
         select 1 from pg_policies p
         where p.schemaname = 'public' and p.tablename = t.tablename
           and p.permissive = 'RESTRICTIVE' and p.cmd in ('ALL', c.cmd)
           and coalesce(p.with_check, p.qual) = '( SELECT strong_session() AS strong_session)'
       ) $$,
  'every write on every table is under a strong_session() policy with no exception'
);

select is_empty(
  $$ select c.relname, p.privilege_type
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a
     join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE')) as p (privilege_type) on p.privilege_type = a.privilege_type
     where n.nspname = 'public' and c.relkind in ('r', 'v') and a.grantee = 'anon'::regrole $$,
  'anon has no privilege on any table or view'
);

select ok(not has_table_privilege('authenticated', 'public.device_codes', 'select,insert,update,delete'), 'device_codes: no access for signed-in users');
select ok(not has_table_privilege('authenticated', 'public.rate_limits', 'select,insert,update,delete'), 'rate_limits: no access for signed-in users');
select ok(not has_table_privilege('authenticated', 'public.attempts', 'insert,update,delete'), 'attempts: no client writes');
select ok(not has_table_privilege('authenticated', 'public.lesson_progress', 'insert,update,delete'), 'lesson_progress: no client writes');
select ok(not has_table_privilege('authenticated', 'public.kid_sessions', 'insert,update,delete'), 'kid_sessions: no client writes');
select ok(not has_table_privilege('authenticated', 'public.audit_log', 'insert,update,delete'), 'audit_log: no client writes');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'role', 'update'), 'profiles.role: not updatable by clients');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'parent_id', 'update'), 'profiles.parent_id: not updatable by clients');

select ok(has_function_privilege('authenticated', 'public.strong_session()', 'execute'), 'strong_session() is usable in policies');
select ok(not has_function_privilege('anon', 'public.is_admin()', 'execute'), 'anon cannot call is_admin()');
select ok(not has_function_privilege('authenticated', 'public.check_rate_limit(text, integer, integer)', 'execute'), 'check_rate_limit() is for functions only');
select ok(not has_function_privilege('authenticated', 'public.can_access_lesson(uuid, uuid)', 'execute'), 'can_access_lesson() is for functions only');

-- check_rate_limit(): 3 calls allowed in the window, the 4th refused, other keys independent.
select is(
  array[public.check_rate_limit('t:a', 3, 900), public.check_rate_limit('t:a', 3, 900),
        public.check_rate_limit('t:a', 3, 900), public.check_rate_limit('t:a', 3, 900)],
  array[true, true, true, false],
  'check_rate_limit() refuses the call after max'
);
select ok(public.check_rate_limit('t:b', 3, 900), 'check_rate_limit() counts each key on its own');

-- Triggers.
select tests.make_world();
select is((select role::text from public.profiles where id = tests.uid('kid1')), 'kid', 'a new auth user gets a profile with the role from app_metadata');
select tests.create_user('10000000-0000-4000-8000-0000000000aa', null);
select is((select role::text from public.profiles where id = '10000000-0000-4000-8000-0000000000aa'), 'parent', 'self sign-up without app_metadata is a parent');
select throws_ok(
  $$ select tests.create_user('10000000-0000-4000-8000-0000000000ab', 'kid', 'no_parent') $$,
  '23514', null, 'a kid needs a parent'
);
select isnt((select published_at from public.lessons where id = tests.uid('lesson1')), null, 'a published lesson gets published_at');
select is(
  (select array[time_limit_s, max_attempts] from public.assessments where id = tests.uid('exam1')),
  array[1800, 2], 'an exam defaults to 30 minutes and 2 attempts'
);
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'can_access_lesson(): live lesson in the free period');
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson2')), 'can_access_lesson(): not a draft lesson');

select * from finish();
rollback;
