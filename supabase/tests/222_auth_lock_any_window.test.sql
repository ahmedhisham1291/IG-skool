-- Review 20 Dec morning (accounts, finding 1): auth_lock_check() locks as soon as p_max failures
-- fall inside any p_lock_s seconds, not only inside one fixed quarter hour (passwords: 10 in 15
-- minutes) or ten minutes (second-step codes: 5 in 10 minutes). Failures are seeded in the last
-- moments of the previous fixed window, then one more wrong try is made now.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

create function pg_temp.window_start(p_s integer)
returns timestamptz
language sql
as $$ select to_timestamp(floor(extract(epoch from now()) / p_s) * p_s) $$;

-- Passwords: 9 wrong just before this quarter hour began, 1 now. ----------------------------------
insert into public.rate_limits (key, window_start, count)
select 'auth-fail:password:22200000-0000-4000-8000-000000000001',
       pg_temp.window_start(900) - i * interval '1 millisecond', 1
from generate_series(1, 9) i;
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '22200000-0000-4000-8000-000000000001', 'valid', false)
  ) ->> 'decision',
  'continue', 'the 10th wrong password is answered as an ordinary failure'
);
select ok(
  exists (select 1 from public.rate_limits where key = 'auth-lock:password:22200000-0000-4000-8000-000000000001'),
  '10 wrong passwords across two quarter hours lock the account'
);
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '22200000-0000-4000-8000-000000000001', 'valid', true)
  ) ->> 'decision',
  'reject', 'so even the right password is refused'
);

-- Failures older than 15 minutes do not count. ----------------------------------------------------
insert into public.rate_limits (key, window_start, count)
select 'auth-fail:password:22200000-0000-4000-8000-000000000002',
       now() - interval '15 minutes' - i * interval '1 second', 1
from generate_series(1, 9) i;
select is(
  public.hook_password_verification_attempt(
    jsonb_build_object('user_id', '22200000-0000-4000-8000-000000000002', 'valid', false)
  ) ->> 'decision',
  'continue', 'a wrong password after 9 old ones goes through'
);
select ok(
  not exists (select 1 from public.rate_limits where key = 'auth-lock:password:22200000-0000-4000-8000-000000000002'),
  'and does not lock: failures older than 15 minutes have expired'
);

-- Second-step codes: 4 wrong just before these ten minutes began, 1 now. ----------------------------
insert into public.rate_limits (key, window_start, count)
select 'auth-fail:step-totp:22200000-0000-4000-8000-000000000003',
       pg_temp.window_start(600) - i * interval '1 millisecond', 1
from generate_series(1, 4) i;
select is(
  public.second_step_try('22200000-0000-4000-8000-000000000003', 'totp', false),
  'locked', '5 wrong codes across two ten-minute windows lock the method'
);
select ok(public.second_step_locked('22200000-0000-4000-8000-000000000003', 'totp'),
  'the method reads as locked');

-- A right try still clears the count; the earlier failures are forgotten. ---------------------------
insert into public.rate_limits (key, window_start, count)
select 'auth-fail:step-whatsapp:22200000-0000-4000-8000-000000000003',
       now() - i * interval '1 minute', 1
from generate_series(1, 4) i;
select is(
  public.second_step_try('22200000-0000-4000-8000-000000000003', 'whatsapp', true),
  'ok', 'a right code after 4 wrong ones passes'
);
select is(
  public.second_step_try('22200000-0000-4000-8000-000000000003', 'whatsapp', false),
  'wrong', 'and the count starts again'
);

select * from finish();
rollback;
