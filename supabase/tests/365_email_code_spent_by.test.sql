-- Only the try that used an email code gives it back (docs/adr/0136, addendum of 28 December 2026).
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

create function pg_temp.a(p text) returns text language sql as $$ select repeat(p, 64) $$;
create function pg_temp.id(p integer) returns uuid language sql as
  $$ select ('70000000-0000-4000-8000-' || lpad(p::text, 12, '0'))::uuid $$;
create function pg_temp.save(p text) returns boolean language sql as
  $$ select public.save_email_code(pg_temp.a('a'), pg_temp.a(p), now() + interval '10 minutes') $$;
create function pg_temp.try(p text, t integer) returns text language sql as
  $$ select result || case when just_locked then ' now' else '' end
     from public.try_email_code(pg_temp.a('a'), pg_temp.a(p), pg_temp.id(t)) $$;
create function pg_temp.restore(p text, t integer) returns boolean language sql as
  $$ select public.restore_email_code(pg_temp.a('a'), pg_temp.a(p), pg_temp.id(t)) $$;

select pg_temp.save('1');
select is(pg_temp.try('1', 1), 'ok', 'the right code');
select is(pg_temp.try('1', 2), 'expired', 'a repeat of a used code');
select is(pg_temp.restore('1', 2), false, 'the repeat does not bring it back');
select is(public.restore_email_code(pg_temp.a('a'), pg_temp.a('1')), false, 'nor does no try');
select is(pg_temp.restore('1', 1), true, 'the try that used it does');
select is(pg_temp.restore('1', 1), false, 'once');
select is(pg_temp.try('1', 3), 'ok', 'and it works again');
select is(pg_temp.restore('1', 1), false, 'an older try has nothing to give back');

-- A wrong try cannot be undone --------------------------------------------------------------------
select pg_temp.save('3');
select pg_temp.try('2', 4), pg_temp.try('2', 5);
select is(pg_temp.restore('2', 5), false, 'a wrong try gives nothing back');
select is(
  (select wrong_tries::integer from public.email_codes where address_hash = pg_temp.a('a')), 2,
  'its count stays'
);
select is(pg_temp.try('2', 6), 'locked now', 'the 3rd locks');
select is(pg_temp.restore('2', 6), false, 'and cannot be undone');
select is(pg_temp.restore('3', 6), false, 'nor is the live code back');

select * from finish();
rollback;
