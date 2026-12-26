-- Review 26 Dec night, B-28: pg_cron logs every run in cron.job_run_details and never removes a
-- row. The daily prune_old_rows() removes the runs that ended more than 7 days ago and counts them.
begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- Run ids far above the sequence, so that they cannot meet a run of the live scheduler.
insert into cron.job_run_details (runid, jobid, database, username, command, status, start_time, end_time) values
  (900000000001, 1, 'postgres', 'postgres', 'select 1', 'succeeded', now() - interval '8 days', now() - interval '8 days'),
  (900000000002, 1, 'postgres', 'postgres', 'select 1', 'failed', now() - interval '8 days', null),
  (900000000003, 1, 'postgres', 'postgres', 'select 1', 'succeeded', now() - interval '6 days', now() - interval '6 days'),
  (900000000004, 1, 'postgres', 'postgres', 'select 1', 'succeeded', now() - interval '8 days', now() - interval '6 days'),
  (900000000005, 1, 'postgres', 'postgres', 'select 1', 'running', now(), null);

select is(
  (public.prune_old_rows() ->> 'cron_run_details')::integer, 2,
  'the prune counts the old run and the old run that never got an end'
);
select results_eq(
  $$ select runid from cron.job_run_details where runid between 900000000001 and 900000000005 order by runid $$,
  $$ values (900000000003::bigint), (900000000004::bigint), (900000000005::bigint) $$,
  'runs that ended within 7 days and a run in progress stay'
);
select is((public.prune_old_rows() ->> 'cron_run_details')::integer, 0, 'a second prune finds nothing');

select * from finish();
rollback;
