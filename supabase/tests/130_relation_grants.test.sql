-- Review 15 Dec morning (B-11): what the client roles hold on the relations of public, next to the
-- function allowlist of 130_security_pass. Default privileges give `authenticated` every privilege
-- on a new table or view (and `anon` every privilege on a new sequence), so a relation created
-- without its own revoke and grant shows up here. A new line is a new way in for a client: it
-- needs its RLS policies and abuse tests, and a reviewer's eye.
-- Read from the catalog (relacl and attacl, the source of information_schema.role_table_grants and
-- column_privileges), so the answer does not depend on which role runs the test.
begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

select is_empty(
  $$ select c.relname, a.privilege_type
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(c.relacl) a
     where n.nspname = 'public' and a.grantee in ('anon'::regrole::oid, 0)
     union all
     select c.relname || '.' || att.attname, a.privilege_type
     from pg_attribute att join pg_class c on c.oid = att.attrelid
     join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(att.attacl) a
     where n.nspname = 'public' and not att.attisdropped and a.grantee in ('anon'::regrole::oid, 0) $$,
  'anon and PUBLIC hold nothing on any table, view, sequence or column in public'
);

select set_eq(
  $$ select c.relname || ' ' || a.privilege_type
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(c.relacl) a
     where n.nspname = 'public' and a.grantee = 'authenticated'::regrole::oid $$,
  array[
    'app_settings SELECT', 'app_settings INSERT', 'app_settings UPDATE', 'app_settings DELETE',
    'assessment_questions SELECT', 'assessment_questions INSERT', 'assessment_questions UPDATE', 'assessment_questions DELETE',
    'assessments SELECT', 'assessments INSERT', 'assessments UPDATE', 'assessments DELETE',
    'attachments SELECT', 'attachments DELETE',
    'attempts SELECT',
    'audit_log SELECT',
    'billing_payments SELECT',
    'class_members SELECT', 'class_members INSERT', 'class_members UPDATE', 'class_members DELETE',
    'classes SELECT', 'classes INSERT', 'classes UPDATE', 'classes DELETE',
    'consent_texts SELECT',
    'entitlements SELECT',
    'family_billing SELECT',
    'kid_sessions SELECT',
    'lesson_placements SELECT', 'lesson_placements INSERT', 'lesson_placements UPDATE', 'lesson_placements DELETE',
    'lesson_recap_covers SELECT', 'lesson_recap_covers INSERT', 'lesson_recap_covers UPDATE', 'lesson_recap_covers DELETE',
    'lesson_progress SELECT',
    'lesson_videos SELECT',
    'lessons SELECT', 'lessons INSERT', 'lessons UPDATE', 'lessons DELETE',
    'notification_prefs SELECT', 'notification_prefs INSERT', 'notification_prefs UPDATE',
    'notifications SELECT',
    'plans SELECT', 'plans INSERT', 'plans UPDATE', 'plans DELETE',
    'profiles SELECT',
    'push_tokens SELECT', 'push_tokens DELETE',
    'question_keys SELECT', 'question_keys INSERT', 'question_keys UPDATE', 'question_keys DELETE',
    'questions SELECT', 'questions INSERT', 'questions UPDATE', 'questions DELETE',
    'saved_lessons SELECT', 'saved_lessons DELETE',
    'sections SELECT', 'sections INSERT', 'sections UPDATE', 'sections DELETE',
    'study_plans SELECT',
    'subjects SELECT', 'subjects INSERT', 'subjects UPDATE', 'subjects DELETE',
    'subscriptions SELECT',
    'v_attempt_history SELECT',
    'v_completable_lessons SELECT',
    'v_lesson_grades SELECT',
    'v_lesson_progress SELECT',
    'v_section_progress SELECT',
    'v_subject_progress SELECT',
    'v_unit_test_progress SELECT'
  ],
  'signed-in users hold exactly the reviewed privileges on tables and views'
);

select set_eq(
  $$ select c.relname || '.' || att.attname || ' ' || a.privilege_type
     from pg_attribute att join pg_class c on c.oid = att.attrelid
     join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(att.attacl) a
     where n.nspname = 'public' and not att.attisdropped and a.grantee = 'authenticated'::regrole::oid $$,
  array[
    'attachments.lesson_id INSERT', 'attachments.class_id INSERT', 'attachments.kid_id INSERT',
    'attachments.kind INSERT', 'attachments.url INSERT', 'attachments.note INSERT',
    'attempt_answers.attempt_id SELECT', 'attempt_answers.question_id SELECT',
    'attempt_answers.answer SELECT', 'attempt_answers.is_correct SELECT',
    'attempt_answers.marks_awarded SELECT', 'attempt_answers.answered_at SELECT',
    -- Not recorded_by: which administrator recorded a consent is for the audit log only (adr 0130).
    'consents.id SELECT', 'consents.parent_id SELECT', 'consents.kid_id SELECT',
    'consents.text_version SELECT', 'consents.accepted_at SELECT', 'consents.method SELECT',
    'consents.text_sha256 SELECT',
    'notifications.read_at UPDATE',
    'profiles.display_name UPDATE',
    -- A kid writes only which lesson; the kid and the time are the server's (adr 0162).
    'saved_lessons.lesson_id INSERT'
  ],
  'signed-in users hold exactly the reviewed column privileges'
);

select is_empty(
  $$ select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     cross join lateral aclexplode(c.relacl) a
     where n.nspname = 'public' and c.relkind = 'S' and a.grantee = 'authenticated'::regrole::oid $$,
  'signed-in users hold nothing on any sequence in public'
);

select * from finish();
rollback;
