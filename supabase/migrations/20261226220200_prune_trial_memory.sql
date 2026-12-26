-- Review of 21 December, night: an expired `trial_memory` row (12 months after a family's
-- deletion, docs/DATA_MAP.md) was removed only by the next remember_family_trials() call. Since
-- 20261226210000 (docs/adr/0127) that function does nothing, so no row would ever go. The daily
-- prune_old_rows() now removes an expired row and counts it under `trial_memory`; nothing writes
-- new ones. Everything else is as in 20261215120100.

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

  return jsonb_build_object(
    'notifications', v_notifications,
    'notification_events', v_events,
    'push_tickets', v_tickets,
    'audit_log', v_audit,
    'device_codes', v_codes,
    'auth_audit_log', v_auth_audit,
    'trial_memory', v_trial_memory
  );
end;
$$;
