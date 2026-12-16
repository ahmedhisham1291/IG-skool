-- Review 16 Dec morning. The weekly report reaches first the families whose last report is the
-- oldest, so a Sunday that cannot email everyone does not starve the same families every week.
-- A file Storage refused rests for 6 hours (adr 0094): until then it neither makes the scheduler
-- call storage-cleanup nor is handed out, and a queued deletion is still never lost.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

-- Weekly report order -----------------------------------------------------------------------------
-- Every other parent is done for the week, so only parent1 and parent2 compete for the batch.
delete from public.weekly_reports where parent_id in (tests.uid('parent1'), tests.uid('parent2'));
insert into public.weekly_reports (parent_id, week_ending)
select p.id, '2026-12-13' from public.profiles p
where p.role = 'parent' and p.id not in (tests.uid('parent1'), tests.uid('parent2'));
insert into public.weekly_reports (parent_id, week_ending) values (tests.uid('parent1'), '2026-12-06');

select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 1) $$,
  $$ values (tests.uid('parent2')) $$,
  'a family never reported comes before one reported last week, whatever the ids'
);
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent2')), (tests.uid('parent1')) $$,
  'the whole list is ordered by the last report, never reported first'
);

insert into public.weekly_reports (parent_id, week_ending) values
  (tests.uid('parent1'), '2026-11-22'), (tests.uid('parent2'), '2026-11-29');
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 1) $$,
  $$ values (tests.uid('parent2')) $$,
  'the family whose latest report is the oldest comes first'
);

delete from public.weekly_reports where parent_id in (tests.uid('parent1'), tests.uid('parent2'));
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent1')), (tests.uid('parent2')) $$,
  'families never reported are ordered by id'
);

insert into public.weekly_reports (parent_id, week_ending) values (tests.uid('parent2'), '2026-12-13');
select results_eq(
  $$ select parent_id from public.weekly_report_candidates('2026-12-13', 100) $$,
  $$ values (tests.uid('parent1')) $$,
  'a family already reported this week is still left out'
);
insert into public.notification_prefs (user_id, weekly_email) values (tests.uid('parent1'), false)
on conflict (user_id) do update set weekly_email = false;
select is_empty(
  $$ select 1 from public.weekly_report_candidates('2026-12-13', 100) $$,
  'a family with the weekly email off is still left out'
);

-- Storage back-off ---------------------------------------------------------------------------------
-- With the scheduler's Vault secrets present, invoke_scheduled_function() queues a request and
-- answers its id; the request is never sent, since the test rolls back.
select vault.create_secret('http://127.0.0.1:54321', 'project_url');
select vault.create_secret('a cron phrase for tests', 'cron_secret');
delete from public.storage_deletions;

select is(public.housekeeping_if_due(), null, 'with nothing waiting, storage-cleanup is not called');

-- a.pdf is an old unused file; c.pdf is new and waits only because of its queue row.
insert into storage.objects (bucket_id, name, created_at) values
  ('attachments', 'backoff-test/a.pdf', now() - interval '3 days'),
  ('attachments', 'backoff-test/c.pdf', now());
select public.storage_cleanup_failed(array['attachments', 'attachments'], array['backoff-test/a.pdf', 'backoff-test/c.pdf']);
update public.storage_deletions set failed_at = now() - interval '1 minute' where path like 'backoff-test/%';

create function pg_temp.listed()
returns setof text
language sql
as $$ select path from public.storage_cleanup_batch(100) where path like 'backoff-test/%' $$;

select is(public.housekeeping_if_due(), null, 'files refused a minute ago do not make the scheduler call storage-cleanup');
select is_empty($$ select * from pg_temp.listed() $$, 'files refused a minute ago are not handed out');
select is(
  (select count(*)::integer from public.storage_deletions where path like 'backoff-test/%'), 2,
  'their queue rows are kept'
);

update public.storage_deletions set failed_at = now() - interval '7 hours' where path like 'backoff-test/%';
select isnt(public.housekeeping_if_due(), null, 'after 6 hours a refused file makes the scheduler call storage-cleanup');
select set_eq(
  $$ select * from pg_temp.listed() $$,
  array['backoff-test/a.pdf', 'backoff-test/c.pdf'],
  'after 6 hours refused files are handed out again'
);

update public.storage_deletions set failed_at = now() - interval '1 minute' where path like 'backoff-test/%';
insert into storage.objects (bucket_id, name, created_at) values
  ('attachments', 'backoff-test/b.pdf', now() - interval '2 days');
select results_eq(
  $$ select * from pg_temp.listed() $$,
  array['backoff-test/b.pdf'],
  'beside a recent failure, only the file that never failed is handed out'
);
select isnt(public.housekeeping_if_due(), null, 'and it still makes the scheduler call storage-cleanup');

select ok(
  to_regprocedure('public.storage_retry_due(timestamptz)') is not null
    and not coalesce(has_function_privilege('authenticated', to_regprocedure('public.storage_retry_due(timestamptz)'), 'execute'), true)
    and not coalesce(has_function_privilege('anon', to_regprocedure('public.storage_retry_due(timestamptz)'), 'execute'), true),
  'storage_retry_due() exists and users cannot call it');

-- The functions' guard checks a session with session_strength() (150_own_second_step covers it).
select hasnt_function('public', 'session_is_active', array['uuid', 'uuid'],
  'the unused session_is_active() is gone');

select * from finish();
rollback;
