-- Review 13 Dec (C-3): the panel's idle sign-out is kept on the server. panel_access() makes and
-- refreshes the session's row, never revives one past 30 minutes, and session_strength() treats
-- such a session as signed out, so its tokens are useless through REST and the functions too.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

select tests.make_world();

create function pg_temp.seen(p_session uuid) returns timestamptz
language sql security definer set search_path = '' as $$
  select ps.seen_at from public.panel_sessions ps where ps.session_id = p_session
$$;
grant execute on function pg_temp.seen(uuid) to authenticated;

select is(public.panel_idle_limit(), interval '30 minutes', 'the limit is 30 minutes (IDLE_TIMEOUT_MS in apps/web)');

-- A verified admin session the panel has not seen yet.
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000001');
select ok(public.strong_session(), 'a session without a panel row is strong as before');
select is(
  (select row(role, strong, idle_expired, idle_limit_s)::text from public.panel_access()),
  '(admin,t,f,1800)', 'the first call: role, strength, not idle, and the limit in seconds'
);
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), now(), 'the first call makes the row');
select ok(public.strong_session(), 'a fresh panel session stays strong');
select ok((select count(*) from public.attempts) > 0, 'and reads the attempts');

-- Seen 30 seconds ago: not rewritten (at most one write a minute).
select tests.clear_authentication();
update public.panel_sessions set seen_at = now() - interval '30 seconds'
where session_id = '70000000-0000-4000-8000-000000000001';
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000001');
select is((select idle_expired from public.panel_access()), false, 'seen 30 seconds ago: not idle');
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), now() - interval '30 seconds', 'and not rewritten');

-- Seen 29 minutes ago: refreshed, unless the call is a prefetch.
select tests.clear_authentication();
update public.panel_sessions set seen_at = now() - interval '29 minutes'
where session_id = '70000000-0000-4000-8000-000000000001';
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000001');
select is((select idle_expired from public.panel_access(false)), false, 'seen 29 minutes ago: not idle');
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), now() - interval '29 minutes', 'a prefetch does not refresh');
select is((select idle_expired from public.panel_access()), false, 'a request does');
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), now(), 'the row is refreshed to now');

-- Seen 31 minutes ago: idle, never refreshed again, and no longer strong anywhere.
select tests.clear_authentication();
update public.panel_sessions set seen_at = now() - interval '31 minutes'
where session_id = '70000000-0000-4000-8000-000000000001';
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000001');
select is(
  (select row(strong, idle_expired)::text from public.panel_access()),
  '(f,t)', 'seen 31 minutes ago: idle and not strong'
);
select is((select idle_expired from public.panel_access()), true, 'calling again does not revive it');
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), now() - interval '31 minutes', 'the row is not refreshed');
select ok(not public.strong_session(), 'strong_session() refuses the idle session');
select is((select count(*)::integer from public.attempts), 0, 'its token reads no attempts through REST');
select tests.clear_authentication();
select is(
  public.session_strength(tests.uid('admin'), '70000000-0000-4000-8000-000000000001'), null,
  'the functions'' guard sees no live session'
);

-- Another session of the same user, and a kid on the phone, have no row and are unaffected.
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000002');
select ok(public.strong_session(), 'another session of the same user is unaffected');
select tests.authenticate_kid(tests.uid('kid1'));
select ok(public.strong_session(), 'a phone session without a row is unaffected');

-- Clients reach the table only through the function; anon cannot call it.
select tests.authenticate_as(tests.uid('admin'), 'aal2', '70000000-0000-4000-8000-000000000002');
select throws_ok(
  $$ update public.panel_sessions set seen_at = now() $$, '42501', null,
  'a signed-in admin cannot write the table directly'
);
select throws_ok($$ select * from public.panel_sessions $$, '42501', null, 'nor read it');
select tests.clear_authentication();
select ok(
  not has_function_privilege('anon', 'public.panel_access(boolean)', 'execute')
  and has_function_privilege('authenticated', 'public.panel_access(boolean)', 'execute')
  and not has_function_privilege('authenticated', 'public.panel_idle_limit()', 'execute'),
  'anon cannot call panel_access(); the limit is not callable by clients'
);

-- Sign-out deletes the row with its Auth session.
delete from auth.sessions where id = '70000000-0000-4000-8000-000000000001';
select is(pg_temp.seen('70000000-0000-4000-8000-000000000001'), null, 'the row goes with its session');

select * from finish();
rollback;
