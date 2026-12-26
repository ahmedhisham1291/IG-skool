-- W36: prune_old_rows() deletes rows past the retention set in app_settings, within its floors,
-- and weekly_kid_summary() gives one row per kid with the weekly report's numbers.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

select tests.make_world();

select is(
  (select schedule::text from cron.job where jobname = 'prune-old-rows'), '41 2 * * *',
  'the prune runs daily'
);
select has_index('public', 'rate_limits', 'rate_limits_window_start_idx', 'rate_limits has an index for the window clean-up');

-- Old and recent rows of each table.
insert into public.notifications (user_id, kind, title, created_at) values
  (tests.uid('parent1'), 'test_old', 'Old', now() - interval '200 days'),
  (tests.uid('parent1'), 'test_new', 'New', now() - interval '10 days');
insert into public.notification_events (kind, entity_id, created_at, processed_at) values
  ('lesson_published', gen_random_uuid(), now() - interval '100 days', now() - interval '100 days'),
  ('lesson_published', gen_random_uuid(), now() - interval '100 days', null),
  ('attachment_added', gen_random_uuid(), now() - interval '5 days', now() - interval '5 days');
insert into public.push_tickets (ticket_id, user_id, token, created_at) values
  ('ticket old', tests.uid('parent1'), 'token a', now() - interval '3 days'),
  ('ticket new', tests.uid('parent1'), 'token a', now() - interval '1 hour');
insert into public.audit_log (action, entity, created_at) values
  ('test.old', 'test', now() - interval '800 days'),
  ('test.kept', 'test', now() - interval '400 days');
-- The old free-week memory of a deleted family (no longer written, adr 0127): one row past its 12 months, one still kept.
insert into public.trial_memory (hash, used, expires_at) values
  (repeat('a', 64), 2, now() - interval '1 day'),
  (repeat('d', 64), 1, now() + interval '30 days');

select is(
  public.prune_old_rows(),
  '{"notifications": 1, "notification_events": 1, "push_tickets": 1, "audit_log": 1, "device_codes": 0, "auth_audit_log": 0, "trial_memory": 1, "cron_run_details": 0}'::jsonb,
  'one row past its retention goes from each table'
);
select results_eq(
  $$ select hash from public.trial_memory where hash in (repeat('a', 64), repeat('d', 64)) $$,
  $$ values (repeat('d', 64)) $$,
  'an expired free-week memory is gone, a live one stays'
);
select ok(
  exists (select 1 from public.notifications where kind = 'test_new')
  and not exists (select 1 from public.notifications where kind = 'test_old'),
  'recent notifications stay'
);
select is(
  (select count(*)::integer from public.notification_events where created_at < now() - interval '50 days'),
  1, 'an event that was never processed stays, however old'
);
select is((select count(*)::integer from public.push_tickets), 1, 'the recent push ticket stays');
select is(
  (select array_agg(action) from public.audit_log where action like 'test.%'), array['test.kept'],
  'audit rows inside two years stay'
);

-- The settings move the periods, within floors: audit_log keeps at least a year.
update public.app_settings set value = '1'::jsonb where key = 'retention.audit_log_days';
update public.app_settings set value = '"soon"'::jsonb where key = 'retention.notifications_days';
select is(
  (public.prune_old_rows() ->> 'audit_log')::integer, 1,
  'a year is the floor of the audit retention'
);
select ok(
  exists (select 1 from public.notifications where kind = 'test_new'),
  'an odd value falls back to the default'
);
select is(public.setting_int('retention.audit_log_days', 730, 365, 3650), 365, 'setting_int clamps');

-- weekly_kid_summary: one row per kid asked for, numbers from the progress views. The world's exam
-- is a lesson's own exam: it is an exam of the week but no grade since W192 (adr 0112, pgTAP 236).
create function pg_temp.completable(p_kid text) returns integer language sql as $$
  select count(*)::integer from public.v_lesson_progress lp
  where lp.kid_id = tests.uid(p_kid) and public.lesson_completable(lp.lesson_id)
$$;
select results_eq(
  $$ select kid_id, lessons_total, lessons_completed, avg_grade_pct, lessons_completed_week, exam_pcts_week
     from public.weekly_kid_summary(array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 minute') $$,
  $$ values (tests.uid('kid1'), pg_temp.completable('kid1'), 1, null::numeric, 1, array[80.00]::numeric[]) $$,
  'a kid with a completed lesson and an exam this week'
);
select results_eq(
  $$ select lessons_total, lessons_completed, avg_grade_pct, lessons_completed_week, exam_pcts_week
     from public.weekly_kid_summary(array[tests.uid('kid1')], now() - interval '14 days', now() - interval '7 days') $$,
  $$ values (pg_temp.completable('kid1'), 1, null::numeric, 0, '{}'::numeric[]) $$,
  'outside the week: totals stay, weekly numbers are empty'
);
select is(
  (select count(*)::integer from public.weekly_kid_summary(array[tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')], now() - interval '7 days', now())),
  3, 'one row per kid'
);

select ok(
  not has_function_privilege('authenticated', 'public.prune_old_rows()', 'execute')
  and not has_function_privilege('authenticated', 'public.weekly_kid_summary(uuid[], timestamptz, timestamptz)', 'execute')
  and not has_function_privilege('anon', 'public.weekly_kid_summary(uuid[], timestamptz, timestamptz)', 'execute'),
  'signed-in and anonymous users cannot call them'
);
select ok(
  has_function_privilege('service_role', 'public.weekly_kid_summary(uuid[], timestamptz, timestamptz)', 'execute'),
  'the service role reads the weekly summary'
);

select * from finish();
rollback;
