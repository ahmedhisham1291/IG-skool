-- A reset ticket ends with the number it was sent to and with the password (docs/adr/0131; review B-31).
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

create function pg_temp.tickets(p_name text) returns bigint language sql as $$
  select count(*) from public.password_resets where user_id = tests.uid(p_name)
$$;
create function pg_temp.ticket() returns void language sql as $$
  insert into public.password_resets (user_id, ticket_hash, expires_at)
  select tests.uid(n), encode(sha256(convert_to('ticket of ' || n, 'UTF8')), 'hex'), now() + interval '10 minutes'
  from unnest(array['parent1', 'parent2']) n
  on conflict (user_id) do nothing
$$;
create function pg_temp.start(p_phone text) returns void language sql as $$
  update public.whatsapp_steps set pending_phone_e164 = p_phone, pending_expires_at = now() + interval '10 minutes'
  where user_id = tests.uid('parent1')
$$;

delete from public.whatsapp_steps where user_id in (tests.uid('parent1'), tests.uid('parent2'));
insert into public.whatsapp_steps (user_id, phone_e164, verified_at) values
  (tests.uid('parent1'), '+201000000319', now()), (tests.uid('parent2'), '+201000000320', now());

-- Another number ------------------------------------------------------------------------------------
select pg_temp.ticket();
select pg_temp.start('+201000000321');
select is(pg_temp.tickets('parent1'), 1::bigint, 'a change that only began leaves the ticket');
select is(public.confirm_second_step(tests.uid('parent1'), 'whatsapp', false, null, '+201000000321'), true,
  'the new number is confirmed');
select is(pg_temp.tickets('parent1'), 0::bigint, 'the ticket sent to the old one is gone');
select is(pg_temp.tickets('parent2'), 1::bigint, 'another account''s stays');

select pg_temp.ticket();
select pg_temp.start('+201000000321');
select public.confirm_second_step(tests.uid('parent1'), 'whatsapp', false, null, '+201000000321');
select is(pg_temp.tickets('parent1'), 1::bigint, 'the same number proven again is no change');

-- The number is removed --------------------------------------------------------------------------------
delete from public.whatsapp_steps where user_id = tests.uid('parent1');
select is(pg_temp.tickets('parent1'), 0::bigint, 'a number that is removed takes it along');

-- Another password --------------------------------------------------------------------------------------
select pg_temp.ticket();
update auth.users set last_sign_in_at = now() where id = tests.uid('parent1');
select is(pg_temp.tickets('parent1'), 1::bigint, 'a sign-in changes nothing');
update auth.users set encrypted_password = 'the hash of a new password' where id = tests.uid('parent1');
select is(pg_temp.tickets('parent1'), 0::bigint, 'a new password ends it');
select is(pg_temp.tickets('parent2'), 1::bigint, 'for that account only');
select ok(
  not has_function_privilege('authenticated', 'public.end_reset_ticket()', 'execute')
  and not has_function_privilege('anon', 'public.end_reset_ticket()', 'execute'),
  'no client may call it'
);

select * from finish();
rollback;
