-- W18: notification events raised by triggers, the audience of each, the server-only tables and
-- functions, the client calls for push tokens, the inbox and preferences, and the schedules.
begin;
create extension if not exists pgtap with schema extensions;

select plan(54);

select tests.make_world();
select set_config('t.note_kid3', (select id::text from public.notifications where title = 'For kid3'), true);
select set_config('t.note_parent1', (select id::text from public.notifications where title = 'For parent1'), true);

-- Raising events (as postgres) ------------------------------------------------------------------
select results_eq(
  $$ select kind, entity_id from public.notification_events where kind = 'lesson_published' and entity_id in (tests.uid('lesson1'), tests.uid('lesson2')) $$,
  $$ values ('lesson_published', tests.uid('lesson1')) $$,
  'a published lesson raises one event; a draft raises none'
);
update public.lessons set status = 'published' where id = tests.uid('lesson2');
update public.lessons set status = 'draft' where id = tests.uid('lesson2');
update public.lessons set status = 'published' where id = tests.uid('lesson2');
select is(
  (select count(*)::integer from public.notification_events where entity_id = tests.uid('lesson2')),
  1, 'publishing a lesson again raises no second event'
);
select is(
  (select count(*)::integer from public.notification_events where kind = 'attachment_added' and entity_id in (tests.uid('att_lesson'), tests.uid('att_class1'), tests.uid('att_kid3'), tests.uid('att_draft'))),
  4, 'every new attachment raises an event'
);
select results_eq(
  $$ select entity_id from public.notification_events where kind = 'exam_result' and entity_id in (tests.uid('attempt1'), tests.uid('attempt3')) order by entity_id $$,
  $$ values (tests.uid('attempt1')), (tests.uid('attempt3')) $$,
  'submitted exams raise an exam result'
);
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
  ('21800000-0000-4000-8000-000000000001', tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now(), 5, 10),
  ('21800000-0000-4000-8000-000000000002', tests.uid('exam1'), tests.uid('kid2'), 'in_progress', null, null, 10);
select is(
  (select count(*)::integer from public.notification_events where entity_id = '21800000-0000-4000-8000-000000000001'),
  0, 'a quiz raises no exam result'
);
update public.attempts set status = 'expired' where id = '21800000-0000-4000-8000-000000000002';
select is(
  (select count(*)::integer from public.notification_events where entity_id = '21800000-0000-4000-8000-000000000002'),
  0, 'an expired exam raises no exam result'
);
update public.attempts set status = 'submitted', score = 9 where id = '21800000-0000-4000-8000-000000000002';
select is(
  (select count(*)::integer from public.notification_events where entity_id = '21800000-0000-4000-8000-000000000002'),
  1, 'an exam that becomes submitted raises an exam result'
);

-- Audience --------------------------------------------------------------------------------------
select results_eq(
  $$ select user_id, recipient from public.notification_audience('lesson_published', tests.uid('lesson1')) where user_id in (tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')) or recipient = 'parent' order by user_id $$,
  $$ values (tests.uid('kid1'), 'kid'), (tests.uid('kid2'), 'kid'), (tests.uid('kid3'), 'kid') $$,
  'a published lesson reaches every kid who can open it, and no parent'
);
select results_eq(
  $$ select user_id, recipient, kid_id, kid_first_name from public.notification_audience('exam_result', tests.uid('attempt3')) order by recipient $$,
  $$ values (tests.uid('kid3'), 'kid', tests.uid('kid3'), 'T_kid3'), (tests.uid('parent2'), 'parent', tests.uid('kid3'), 'T_kid3') $$,
  'an exam result reaches the kid and their own parent only'
);
select results_eq(
  $$ select user_id from public.notification_audience('attachment_added', tests.uid('att_kid3')) order by user_id $$,
  $$ values (tests.uid('parent2')), (tests.uid('kid3')) $$,
  'an attachment for one kid reaches the kid and their parent'
);
select results_eq(
  $$ select user_id from public.notification_audience('attachment_added', tests.uid('att_class1')) $$,
  $$ values (tests.uid('kid1')) $$,
  'an attachment for a class reaches its kids only'
);
select is(
  (select count(*)::integer from public.notification_audience('attachment_added', tests.uid('att_lesson')) where user_id in (tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3'))),
  3, 'an attachment for the whole lesson reaches every kid who can open it'
);
update public.lessons set status = 'draft' where id = tests.uid('lesson2');
select is_empty(
  $$ select 1 from public.notification_audience('attachment_added', tests.uid('att_draft')) $$,
  'an attachment on a draft lesson reaches nobody'
);
select is_empty(
  $$ select 1 from public.notification_audience('exam_result', '21800000-0000-4000-8000-000000000001') $$,
  'a quiz attempt has no exam result audience'
);

-- Claiming events -------------------------------------------------------------------------------
select is((select count(*)::integer from public.claim_notification_events(3)), 3, 'claims up to the limit');
select is(
  (select count(*)::integer from public.claim_notification_events(100)),
  (select count(*)::integer from public.notification_events where tries = 0),
  'claimed events are not claimed again within 5 minutes'
);
select is((select count(*)::integer from public.claim_notification_events(100)), 0, 'nothing left to claim');

-- Weekly report candidates ------------------------------------------------------------------------
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-06', 100) where parent_id in (tests.uid('parent1'), tests.uid('parent2')) $$,
  $$ values (tests.uid('parent1')), (tests.uid('parent2')) $$,
  'every parent with an active kid is due a report'
);
update public.notification_prefs set weekly_email = false where user_id = tests.uid('parent1');
insert into public.weekly_reports (parent_id, week_ending) values (tests.uid('parent2'), '2026-12-06');
select is_empty(
  $$ select 1 from public.weekly_report_candidates('2026-12-06', 100) where parent_id in (tests.uid('parent1'), tests.uid('parent2')) $$,
  'no report when the weekly email is off or already sent this week'
);
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) where parent_id in (tests.uid('parent1'), tests.uid('parent2')) $$,
  $$ values (tests.uid('parent2')) $$,
  'the next week is due again'
);
update public.notification_prefs set weekly_email = true where user_id = tests.uid('parent1');

-- Schedules ---------------------------------------------------------------------------------------
select results_eq(
  $$ select jobname::text, schedule::text from cron.job where jobname in ('send-notification', 'weekly-report') order by jobname $$,
  $$ values ('send-notification', '* * * * *'), ('weekly-report', '*/10 15-18 * * 0') $$,
  'the schedules exist'
);
select is(public.invoke_scheduled_function('weekly-report'), null, 'schedules do nothing while the Vault secrets are missing');
select throws_ok($$ select public.invoke_scheduled_function('create-kid') $$, '22023', null, 'only the scheduled functions can be called');

-- Who may use the server-only parts --------------------------------------------------------------
select ok(not has_table_privilege('authenticated', 'public.notification_events', 'select,insert,update,delete'), 'notification_events: no client access');
select ok(not has_table_privilege('authenticated', 'public.push_tickets', 'select,insert,update,delete'), 'push_tickets: no client access');
select ok(not has_table_privilege('authenticated', 'public.weekly_reports', 'select,insert,update,delete'), 'weekly_reports: no client access');
select ok(not has_function_privilege('authenticated', 'public.claim_notification_events(integer)', 'execute'), 'claim_notification_events() is for functions only');
select ok(not has_function_privilege('authenticated', 'public.notification_audience(text, uuid)', 'execute'), 'notification_audience() is for functions only');
select ok(not has_function_privilege('authenticated', 'public.invoke_scheduled_function(text, jsonb)', 'execute'), 'invoke_scheduled_function() is for the scheduler only');
select ok(not has_function_privilege('anon', 'public.register_push_token(text, public.push_platform)', 'execute'), 'anon cannot register a push token');

-- Push tokens -----------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select lives_ok($$ select public.register_push_token('ExponentPushToken[parent1new]', 'ios') $$, 'a parent registers a push token');
select ok(exists (select 1 from public.push_tokens where token = 'ExponentPushToken[parent1new]'), 'the parent reads their new token');
select throws_ok($$ select public.register_push_token('not-a-token', 'ios') $$, '22023', null, 'only Expo push tokens are accepted');
select throws_ok(
  $$ insert into public.notifications (user_id, kind, title) values (tests.uid('parent1'), 'exam_result', 'Fake') $$,
  '42501', null, 'a client cannot write notifications'
);
select tests.authenticate_as(tests.uid('parent2'));
select lives_ok($$ select public.register_push_token('ExponentPushToken[parent1new]', 'android') $$, 'the same device signs in as another user');
select is(public.unregister_push_token('token-parent1'), false, 'a user cannot remove another user''s token');
select tests.clear_authentication();
select results_eq(
  $$ select user_id from public.push_tokens where token = 'ExponentPushToken[parent1new]' $$,
  $$ values (tests.uid('parent2')) $$,
  'a token belongs to the last user who registered it'
);
select ok(exists (select 1 from public.push_tokens where token = 'token-parent1'), 'the other user''s token is still there');

select tests.authenticate_kid(tests.uid('kid1'));
select public.register_push_token('ExponentPushToken[kidold]', 'ios');
select public.register_push_token('ExponentPushToken[kidnew]', 'android');
select results_eq(
  $$ select token from public.push_tokens $$,
  $$ values ('ExponentPushToken[kidnew]') $$,
  'a kid keeps only the token of their one signed-in device'
);

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok($$ select public.register_push_token('ExponentPushToken[weak]', 'ios') $$, '42501', null, 'a weak session cannot register a token');
select lives_ok($$ select public.unregister_push_token('ExponentPushToken[weak]') $$, 'a weak session can still remove its own token');

-- Inbox -----------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select results_eq($$ select title from public.my_notifications() $$, $$ values ('For parent1') $$, 'a parent lists only their own notifications');
select is(public.unread_notification_count(), 1, 'the unread count is the caller''s own');
select is(public.mark_notifications_read(array[current_setting('t.note_kid3')::uuid]), 0, 'a parent cannot mark another family''s notification read');
select is(public.mark_notifications_read(), 1, 'marks all of the caller''s notifications read');
select is(public.unread_notification_count(), 0, 'nothing unread after marking');
select throws_ok($$ select * from public.my_notifications(500) $$, '22023', null, 'the page size is limited');
select tests.clear_authentication();
select is(
  (select read_at from public.notifications where id = current_setting('t.note_kid3')::uuid),
  null, 'the other family''s notification is still unread'
);

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok($$ select * from public.my_notifications() $$, '42501', null, 'a weak session cannot read the inbox');
select throws_ok($$ select public.unread_notification_count() $$, '42501', null, 'a weak session gets no unread count');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok($$ select public.mark_notifications_read() $$, '42501', null, 'a kid on an unregistered device cannot mark notifications');

-- Preferences -----------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select results_eq($$ select * from public.my_notification_prefs() $$, $$ values (true, true) $$, 'preferences default to on');
select results_eq($$ select * from public.set_notification_prefs(p_push => false) $$, $$ values (false, true) $$, 'push can be turned off alone');
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select throws_ok($$ select * from public.set_notification_prefs(p_weekly_email => false) $$, '42501', null, 'a weak session cannot change preferences');

select * from finish();
rollback;
