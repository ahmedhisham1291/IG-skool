-- Review 26 Dec night, B-28: pg_cron writes a row to cron.job_run_details for every run and never
-- removes one; the jobs that run every minute add about 580,000 a year. The daily prune_old_rows()
-- now deletes the runs that ended more than 7 days ago and counts them under `cron_run_details`.
-- A run that was cut off has no end, so its start counts. Everything else is as in 20261226220200.

create or replace function public.prune_old_rows()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_notifications bigint;
  v_events bigint;
  v_tickets bigint;
  v_audit bigint;
  v_codes bigint;
  v_auth_audit bigint;
  v_trial_memory bigint;
  v_cron_runs bigint;
begin
  delete from public.notifications n
  where n.created_at < now() - make_interval(days => public.setting_int('retention.notifications_days', 180, 30, 3650));
  get diagnostics v_notifications = row_count;

  delete from public.notification_events e
  where e.processed_at is not null
    and e.processed_at < now() - make_interval(days => public.setting_int('retention.notification_events_days', 90, 7, 3650));
  get diagnostics v_events = row_count;

  delete from public.push_tickets t
  where t.created_at < now() - make_interval(days => public.setting_int('retention.push_tickets_days', 2, 1, 365));
  get diagnostics v_tickets = row_count;

  delete from public.audit_log a
  where a.created_at < now() - make_interval(days => public.setting_int('retention.audit_log_days', 730, 365, 3650));
  get diagnostics v_audit = row_count;

  delete from public.device_codes d where d.expires_at < now() - interval '1 day';
  get diagnostics v_codes = row_count;

  delete from auth.audit_log_entries e where e.created_at < now() - interval '90 days';
  get diagnostics v_auth_audit = row_count;

  delete from public.trial_memory m where m.expires_at <= now();
  get diagnostics v_trial_memory = row_count;

  delete from cron.job_run_details r where coalesce(r.end_time, r.start_time) < now() - interval '7 days';
  get diagnostics v_cron_runs = row_count;

  return jsonb_build_object(
    'notifications', v_notifications,
    'notification_events', v_events,
    'push_tickets', v_tickets,
    'audit_log', v_audit,
    'device_codes', v_codes,
    'auth_audit_log', v_auth_audit,
    'trial_memory', v_trial_memory,
    'cron_run_details', v_cron_runs
  );
end;
$$;
