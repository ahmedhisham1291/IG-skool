-- Local and CI only (a seed file, never a migration): the Send SMS hook of Supabase Auth.
--
-- Phone MFA codes go through this hook instead of Twilio Verify when the stack runs locally or
-- in CI. Supabase Auth makes the 6-digit code; the hook keeps it in local_dev.sms_outbox for the
-- fixed test numbers below, so tests can read it. Any other number is refused.
-- The hosted project does not use this hook: it sends with Twilio Verify on WhatsApp.
--
-- Fixed test numbers: +1 555 555 0100 to +1 555 555 0109 (E.164 15555550100 to 15555550109).

create schema if not exists local_dev;
revoke all on schema local_dev from public, anon, authenticated;

create table if not exists local_dev.sms_outbox (
  id bigint generated always as identity primary key,
  phone text not null,
  otp text not null,
  sms_type text,
  created_at timestamptz not null default now()
);
revoke all on local_dev.sms_outbox from public, anon, authenticated;

create or replace function local_dev.is_test_number(phone text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') ~ '^1555555010[0-9]$'
$$;

create or replace function local_dev.send_sms(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_phone text := regexp_replace(coalesce(event -> 'sms' ->> 'phone', ''), '[^0-9]', '', 'g');
begin
  if not local_dev.is_test_number(v_phone) then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 400,
      'message', 'Only the fixed test numbers receive codes on the local stack.'
    ));
  end if;
  insert into local_dev.sms_outbox (phone, otp, sms_type)
  values (v_phone, event -> 'sms' ->> 'otp', event -> 'sms' ->> 'sms_type');
  return '{}'::jsonb;
end;
$$;

-- The latest code sent to a test number, for end-to-end tests.
create or replace function local_dev.latest_code(phone text)
returns text
language sql
stable
set search_path = ''
as $$
  select o.otp from local_dev.sms_outbox o
  where o.phone = regexp_replace(latest_code.phone, '[^0-9]', '', 'g')
  order by o.id desc
  limit 1
$$;

revoke all on function local_dev.is_test_number(text), local_dev.send_sms(jsonb), local_dev.latest_code(text)
  from public, anon, authenticated;
grant usage on schema local_dev to supabase_auth_admin, service_role;
grant execute on function local_dev.is_test_number(text), local_dev.send_sms(jsonb) to supabase_auth_admin;
grant insert on local_dev.sms_outbox to supabase_auth_admin;
grant execute on function local_dev.latest_code(text) to service_role;
grant select on local_dev.sms_outbox to service_role;
