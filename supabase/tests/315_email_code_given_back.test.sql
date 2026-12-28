-- A right email code that led to no session is given back (docs/adr/0136, addendum).
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

create function pg_temp.a(p text) returns text language sql as $$ select repeat(p, 64) $$;
create function pg_temp.save(p text) returns boolean language sql as
  $$ select public.save_email_code(pg_temp.a('a'), pg_temp.a(p), now() + interval '10 minutes') $$;
create function pg_temp.try(p text) returns text language sql as
  $$ select result || case when just_locked then ' now' else '' end
     from public.try_email_code(pg_temp.a('a'), pg_temp.a(p)) $$;
create function pg_temp.restore(p text) returns boolean language sql as
  $$ select public.restore_email_code(pg_temp.a('a'), pg_temp.a(p)) $$;

select ok(
  not has_function_privilege('authenticated', 'public.restore_email_code(text, text, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.restore_email_code(text, text, uuid)', 'execute'),
  'clients cannot give a code back'
);

select pg_temp.save('1');
select is(pg_temp.restore('1'), false, 'a code nobody used is not given back');
select is(pg_temp.try('1'), 'ok', 'the right code');
select is(pg_temp.restore('2'), false, 'only the code that was right comes back');
select is(pg_temp.restore('1'), true, 'the right one does');
select is(pg_temp.try('1'), 'ok', 'and works again');
select is(pg_temp.try('1'), 'expired', 'once');

-- The wrong tries come back with it ---------------------------------------------------------------
select pg_temp.save('1');
select pg_temp.try('2'), pg_temp.try('2');
select is(pg_temp.try('1'), 'ok', 'right after two wrong ones');
select is(pg_temp.try('2'), 'expired', 'while it is used there is nothing to guess');
select is(pg_temp.restore('1'), true, 'given back');
select is(pg_temp.try('2'), 'locked now', 'the next wrong try is the 3rd, not a new 1st');
select is(pg_temp.restore('1'), false, 'a lock voids it for good');
update public.email_codes set locked_until = now() - interval '1 second';
select is(pg_temp.restore('1'), false, 'also when the lock is over');

-- Newer code, age ---------------------------------------------------------------------------------
select pg_temp.save('1');
select pg_temp.try('1') = 'ok'; -- a bare ok would read as a test
select pg_temp.save('3');
select is(pg_temp.restore('1'), false, 'a newer code wins');
select is(pg_temp.try('3'), 'ok', 'and works');
select is(pg_temp.restore('1'), false, 'also when the newer one is used');
update public.email_codes set expires_at = now();
select is(pg_temp.restore('3'), false, 'a code whose 10 minutes are over stays used');
select throws_ok(
  $$ update public.email_codes set code_hash = spent_hash $$, '23514', null,
  'a code is live or used, never both'
);

select * from finish();
rollback;
