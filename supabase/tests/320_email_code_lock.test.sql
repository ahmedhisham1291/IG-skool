-- Email codes: 3 wrong ones void the code and lock the address for 15 minutes (docs/adr/0136).
begin;
create extension if not exists pgtap with schema extensions;

select plan(25);

create function pg_temp.a(p text) returns text language sql as $$ select repeat(p, 64) $$;
create function pg_temp.save(p text) returns boolean language sql as
  $$ select public.save_email_code(pg_temp.a('a'), pg_temp.a(p), now() + interval '10 minutes') $$;
create function pg_temp.try(p text) returns text language sql as
  $$ select result || case when just_locked then ' now' else '' end
     from public.try_email_code(pg_temp.a('a'), pg_temp.a(p)) $$;

-- Nobody but the service role -------------------------------------------------------------------
select ok(
  not has_table_privilege('authenticated', 'public.email_codes', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.email_codes', 'select,insert,update,delete'),
  'clients cannot touch the codes'
);
select ok((select relrowsecurity from pg_class where oid = 'public.email_codes'::regclass),
  'row-level security is on');
select ok(
  not exists (
    select 1 from unnest(array['anon', 'authenticated']) r, unnest(array[
      'public.email_code_locked_for(text)', 'public.save_email_code(text, text, timestamptz)',
      'public.try_email_code(text, text, uuid)']) f
    where has_function_privilege(r, f, 'execute')),
  'clients cannot call the helpers'
);

-- A right code ----------------------------------------------------------------------------------
select is(pg_temp.try('1'), 'expired', 'an address that never asked has nothing to guess');
select is(pg_temp.save('1'), true, 'a code is kept');
select is(pg_temp.try('1'), 'ok', 'and is right');
select is(pg_temp.try('1'), 'expired', 'once');

-- Three wrong ones, over several codes ------------------------------------------------------------
select pg_temp.save('1');
select is(pg_temp.try('2'), 'wrong', 'the 1st wrong try');
select is(pg_temp.save('3'), true, 'a fresh code before the 3rd');
select is(pg_temp.try('1'), 'wrong', 'the older code is a wrong one now');
select is(public.email_code_locked_for(pg_temp.a('a')), 0, 'not locked by two');
select pg_temp.save('4');
select is(pg_temp.try('2'), 'locked now', 'a fresh code does not reset the count: the 3rd locks');
select is(public.email_code_locked_for(pg_temp.a('a')), 900, 'for 15 minutes');
select is(pg_temp.try('4'), 'locked', 'the right code is refused during the lock');
select is(pg_temp.save('5'), false, 'no new code is kept during it');
select is((select code_hash from public.email_codes), null, 'the code is void, not paused');
select is(public.email_code_locked_for(pg_temp.a('b')), 0, 'another address is not locked');

-- After the 15 minutes ----------------------------------------------------------------------------
update public.email_codes set locked_until = now() - interval '1 second';
select is(pg_temp.try('4'), 'expired', 'the old code never works again');
select pg_temp.save('6');
select pg_temp.try('2');
select is(pg_temp.try('2'), 'wrong', 'the end of the lock started the count again');
select is(pg_temp.try('6'), 'ok', 'a new code works');

-- What else resets the count: a right code (above) and 24 quiet hours
select pg_temp.save('7');
select is((select wrong_tries from public.email_codes), 0::smallint, 'a right code clears the count');
select pg_temp.try('2'), pg_temp.try('2');
update public.email_codes set last_wrong_at = now() - interval '23 hours';
select is(pg_temp.try('2'), 'locked now', '23 hours are not enough');
update public.email_codes set locked_until = null;
select pg_temp.save('7');
select pg_temp.try('2'), pg_temp.try('2');
update public.email_codes set last_wrong_at = now() - interval '25 hours';
select is(pg_temp.try('2'), 'wrong', 'a day without a wrong try is');

-- Expiry and clean-up -----------------------------------------------------------------------------
update public.email_codes set expires_at = now();
select is(pg_temp.try('7'), 'expired', 'a code of 10 minutes ago is refused');
update public.email_codes set updated_at = now() - interval '3 days';
select public.save_email_code(pg_temp.a('b'), pg_temp.a('1'), now() + interval '10 minutes');
select is((select count(*) from public.email_codes), 1::bigint, 'old rows go');

select * from finish();
rollback;
