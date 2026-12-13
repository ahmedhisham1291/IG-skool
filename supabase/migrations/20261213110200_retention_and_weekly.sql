-- W36: tables that grew without a clean-up get a daily prune, with retention periods as
-- app_settings keys (docs/OPERATIONS.md, "Retention"); and the weekly report reads each kid's
-- numbers aggregated in SQL instead of every progress row.

-- Indexes the clean-up deletes need. rate_limits is pruned by housekeeping_if_due() by window
-- alone, which its primary key (key, window_start) cannot serve.
create index rate_limits_window_start_idx on public.rate_limits (window_start);
create index notifications_created_idx on public.notifications (created_at);
create index notification_events_processed_idx on public.notification_events (processed_at)
  where processed_at is not null;

-- Retention in days. Missing or odd values fall back to these defaults; each is kept within a
-- floor and a ceiling by prune_old_rows(), so a typo cannot empty a table.
insert into public.app_settings (key, value, is_public) values
  ('retention.notifications_days', '180'::jsonb, false),
  ('retention.notification_events_days', '90'::jsonb, false),
  ('retention.push_tickets_days', '2'::jsonb, false),
  ('retention.audit_log_days', '730'::jsonb, false),
  ('weekly_report.batch_size', '100'::jsonb, false)
on conflict (key) do nothing;

-- A whole number of days from app_settings, within [p_min, p_max]; p_default when unset or odd.
create function public.setting_int(p_key text, p_default integer, p_min integer, p_max integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select least(p_max, greatest(p_min, coalesce(
    (select case when jsonb_typeof(s.value) = 'number' then floor((s.value #>> '{}')::numeric)::integer end
     from public.app_settings s where s.key = p_key),
    p_default
  )))
$$;

-- Deletes rows past their retention and returns how many per table. audit_log keeps at least a
-- year (default two): admin resets of a second step, deletions and role changes must stay
-- traceable well after the fact.
create function public.prune_old_rows()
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

  return jsonb_build_object(
    'notifications', v_notifications,
    'notification_events', v_events,
    'push_tickets', v_tickets,
    'audit_log', v_audit
  );
end;
$$;

revoke all on function
  public.setting_int(text, integer, integer, integer),
  public.prune_old_rows()
from public, anon, authenticated;
grant execute on function public.setting_int(text, integer, integer, integer) to service_role;

select cron.schedule('prune-old-rows', '41 2 * * *', 'select public.prune_old_rows()');

-- The weekly report: 12 runs an hour for three hours on Sunday (was 6), so at the default batch
-- of 100 parents a week reaches 3,600 families; weekly_report.batch_size raises it.
select cron.schedule('weekly-report', '*/5 15-18 * * 0', $$select public.invoke_scheduled_function('weekly-report')$$);

-- One row per kid with the numbers of the weekly report, from the W13 progress views. Totals
-- count only completable lessons (lesson_completable(), W35), as the app's progress does.
create function public.weekly_kid_summary(p_kids uuid[], p_since timestamptz, p_until timestamptz)
returns table (
  kid_id uuid,
  lessons_total integer,
  lessons_completed integer,
  avg_grade_pct numeric,
  lessons_completed_week integer,
  exam_pcts_week numeric[]
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    k.id,
    coalesce(l.total, 0)::integer,
    coalesce(l.completed, 0)::integer,
    l.avg_grade,
    coalesce(l.week, 0)::integer,
    coalesce(e.pcts, '{}'::numeric[])
  from unnest(p_kids) as k(id)
  left join lateral (
    select
      count(*) as total,
      count(lp.completed_at) as completed,
      round(avg(lp.best_exam_pct), 2) as avg_grade,
      count(*) filter (where lp.completed_at >= p_since and lp.completed_at < p_until) as week
    from public.v_lesson_progress lp
    where lp.kid_id = k.id and public.lesson_completable(lp.lesson_id)
  ) l on true
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
  ) e on true
$$;

revoke all on function public.weekly_kid_summary(uuid[], timestamptz, timestamptz)
from public, anon, authenticated;
grant execute on function public.weekly_kid_summary(uuid[], timestamptz, timestamptz) to service_role;
