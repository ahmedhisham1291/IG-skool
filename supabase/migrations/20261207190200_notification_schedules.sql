-- W18 schedules: pg_cron calls send-notification and weekly-report through pg_net with the
-- `project_url` and `cron_secret` secrets from Vault (docs/SETUP.md). While those secrets are
-- missing the schedules do nothing.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- Calls an Edge Function with the cron secret. Does nothing while the Vault secrets are missing.
create function public.invoke_scheduled_function(p_name text, p_body jsonb default '{}'::jsonb)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if p_name not in ('send-notification', 'weekly-report') then
    raise exception 'not a scheduled function' using errcode = '22023';
  end if;
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'project_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'cron_secret';
  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return null;
  end if;
  return net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/' || p_name,
    body := coalesce(p_body, '{}'::jsonb),
    headers := jsonb_build_object('content-type', 'application/json', 'authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 150000
  );
end;
$$;

-- Every minute: call send-notification only when an event or a receipt check is waiting.
create function public.dispatch_notifications_if_due()
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if exists (
       select 1 from public.notification_events e
       where e.processed_at is null and e.tries < 5
         and (e.claimed_at is null or e.claimed_at < now() - interval '5 minutes'))
     or exists (select 1 from public.push_tickets t where t.created_at < now() - interval '15 minutes')
  then
    return public.invoke_scheduled_function('send-notification');
  end if;
  return null;
end;
$$;

select cron.schedule('send-notification', '* * * * *', 'select public.dispatch_notifications_if_due()');
select cron.schedule('weekly-report', '*/10 15-18 * * 0', $$select public.invoke_scheduled_function('weekly-report')$$);

revoke all on function
  public.invoke_scheduled_function(text, jsonb),
  public.dispatch_notifications_if_due()
from public, anon, authenticated;
