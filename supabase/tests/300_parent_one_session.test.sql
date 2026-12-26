-- Parents sign in with email and password only, on one live session in total (docs/adr/0132).
begin;
create extension if not exists pgtap with schema extensions;

select plan(45);

select tests.make_world();

create function pg_temp.sid(p_n integer) returns uuid language sql immutable as $$
  select ('71000000-0000-4000-8000-' || lpad(p_n::text, 12, '0'))::uuid
$$;
-- Signs a person in on session n, as Auth does: later sessions are newer. The session is weak.
create function pg_temp.sign_in(p_name text, p_n integer) returns void
language plpgsql as $$
begin
  perform tests.clear_authentication();
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (pg_temp.sid(p_n), tests.uid(p_name), now() + make_interval(secs => p_n), now())
  on conflict (id) do nothing;
end $$;
-- Speaks with the token of session n, live or not.
create function pg_temp.as_session(p_name text, p_n integer) returns void
language plpgsql as $$
begin
  perform tests.clear_authentication();
  perform tests.authenticate_as(tests.uid(p_name), 'aal1', pg_temp.sid(p_n), false);
end $$;
create function pg_temp.claim(p_name text, p_n integer, p_device text, p_platform text) returns boolean
language sql as $$
  select public.claim_parent_session(tests.uid(p_name), pg_temp.sid(p_n), p_device, p_platform)
$$;

-- The switch -------------------------------------------------------------------------------------
select is(
  (select value from public.app_settings where key = 'feature.parent_second_step'), 'false'::jsonb,
  'parents have no second step at launch'
);
select ok(not public.parent_second_step(), 'the switch is read');
select throws_ok(
  $$ update public.app_settings set value = '"odd"' where key = 'feature.parent_second_step' $$, null, null,
  'only true or false is taken'
);
delete from public.app_settings where key = 'feature.parent_second_step';
select ok(public.parent_second_step(), 'a missing row reads as on');
insert into public.app_settings (key, value, is_public) values ('feature.parent_second_step', 'false', true);

-- The table and the functions: nobody but the service role -----------------------------------------
select ok(
  not has_table_privilege('authenticated', 'public.parent_sessions', 'select,insert,update,delete')
  and not has_table_privilege('anon', 'public.parent_sessions', 'select,insert,update,delete'),
  'clients cannot touch parent_sessions'
);
select ok(
  not has_function_privilege('authenticated', 'public.claim_parent_session(uuid, uuid, text, text)', 'execute')
  and not has_function_privilege('anon', 'public.claim_parent_session(uuid, uuid, text, text)', 'execute')
  and not has_function_privilege('authenticated', 'public.parent_session_proven(uuid, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.my_session_replaced()', 'execute'),
  'clients cannot claim a session by SQL'
);

-- A parent: password and a confirmed email, then the claim ------------------------------------------
select pg_temp.sign_in('parent1', 1);
select pg_temp.as_session('parent1', 1);
select ok(not public.strong_session(), 'before the claim the session is weak');
select is((select count(*)::integer from public.profiles), 1, 'and reads its own profile row only');
select tests.clear_authentication();
select ok(pg_temp.claim('parent1', 1, 'phone hash', 'app'), 'the first claim');
select pg_temp.as_session('parent1', 1);
select ok(public.strong_session(), 'the session is strong, with no second step');
select is((select count(*)::integer from public.profiles where role = 'kid'), 2, 'and reads the parent''s own kids');
select is((select count(*)::integer from public.profiles where id = tests.uid('kid3')), 0, 'not another family''s');
select is(
  (select row(strong, second_step_required, replaced)::text from public.panel_access()), '(t,f,f)',
  'the web guard hears that no second step is required'
);
select tests.clear_authentication();
select is((select count(*)::integer from public.notification_events where kind = 'new_device'), 0, 'the first sign-in is no news');

-- The website after the app: one session in total ---------------------------------------------------
insert into public.push_tokens (user_id, token, platform)
values (tests.uid('parent1'), 'token-old-phone', 'ios') on conflict do nothing;
select pg_temp.sign_in('parent1', 2);
select ok(pg_temp.claim('parent1', 2, 'browser hash', 'web'), 'the website takes over');
select is(
  (select array_agg(id) from auth.sessions where user_id = tests.uid('parent1')), array[pg_temp.sid(2)],
  'the app''s session is gone on the server'
);
select is((select count(*)::integer from public.push_tokens where user_id = tests.uid('parent1')), 0, 'the older phone gets no more pushes');
select is((select count(*)::integer from public.notification_events where kind = 'new_device'), 1, 'a new device is told');
select results_eq(
  $$ select x.user_id, x.recipient from public.notification_events e,
       lateral public.notification_audience(e.kind, e.entity_id) x where e.kind = 'new_device' $$,
  $$ values (tests.uid('parent1'), 'self') $$, 'to the parent alone'
);
select is(
  (select data from public.audit_log where action = 'account.new_device' and data ->> 'platform' = 'web'),
  '{"platform": "web", "known": false}'::jsonb, 'the audit names the platform, not the device'
);
select pg_temp.as_session('parent1', 1);
select ok(not public.strong_session(), 'the old token is weak at once');
select is((select count(*)::integer from public.profiles), 1, 'and reads its own profile row only');
select ok(public.my_session_replaced(), 'and is told why');
select is((select replaced from public.panel_access()), true, 'the web guard too');
select tests.clear_authentication();
select ok(not pg_temp.claim('parent1', 1, 'phone hash', 'app'), 'the ended session cannot claim again');
select pg_temp.as_session('parent1', 2);
select ok(public.strong_session() and not public.my_session_replaced(), 'the website stays');

-- The app after the website, on the phone known from before ------------------------------------------
select pg_temp.sign_in('parent1', 3);
select ok(pg_temp.claim('parent1', 3, 'phone hash', 'app'), 'the app takes over');
select pg_temp.as_session('parent1', 2);
select ok(not public.strong_session(), 'the browser is out at once');
select tests.clear_authentication();
select is((select count(*)::integer from public.notification_events where kind = 'new_device'), 1, 'a known device is no news');

-- Two sign-ins at once: the newer wins, whichever claims first ----------------------------------------
select pg_temp.sign_in('parent1', 4);
select pg_temp.sign_in('parent1', 5);
select ok(pg_temp.claim('parent1', 5, 'phone hash', 'app'), 'the newer claims first');
select ok(not pg_temp.claim('parent1', 4, 'browser hash', 'web'), 'the older is refused');
select pg_temp.sign_in('parent1', 6);
select pg_temp.sign_in('parent1', 7);
select ok(pg_temp.claim('parent1', 6, 'browser hash', 'web') and pg_temp.claim('parent1', 7, 'phone hash', 'app'), 'the older claims first, then the newer');
select is(
  (select array_agg(id) from auth.sessions where user_id = tests.uid('parent1')), array[pg_temp.sid(7)],
  'one session is left'
);
select ok(pg_temp.claim('parent1', 7, 'phone hash', 'app'), 'a repeated claim changes nothing');

-- Another family, an unconfirmed email, a closed account ------------------------------------------------
select ok(
  not public.claim_parent_session(tests.uid('parent2'), pg_temp.sid(7), 'phone hash', 'app'),
  'nobody claims another person''s session'
);
update auth.users set email_confirmed_at = null where id = tests.uid('parent2');
select pg_temp.sign_in('parent2', 11);
select ok(not pg_temp.claim('parent2', 11, 'phone hash', 'app'), 'an unconfirmed email cannot claim');
insert into public.parent_sessions (parent_id, device_id, session_id, platform)
values (tests.uid('parent2'), 'phone hash', pg_temp.sid(11), 'app');
select pg_temp.as_session('parent2', 11);
select is((select count(*)::integer from public.profiles), 1, 'and even on the one session reads its own profile row only');
select tests.clear_authentication();
update public.profiles set deactivated_at = now() where id = tests.uid('parent1');
select ok(not pg_temp.claim('parent1', 7, 'phone hash', 'app'), 'nor a closed account');
update public.profiles set deactivated_at = null where id = tests.uid('parent1');

-- Staff: the second step stays, whatever the switch says ----------------------------------------------
select pg_temp.sign_in('teacher1', 21);
select pg_temp.sign_in('editor', 22);
select pg_temp.sign_in('admin', 23);
select is_empty(
  $$ select who from unnest(array['teacher1', 'editor', 'admin']) with ordinality x(who, n)
     where public.session_strength(tests.uid(who), pg_temp.sid(20 + n::integer)) is distinct from 'weak'
        or public.claim_parent_session(tests.uid(who), pg_temp.sid(20 + n::integer), 'phone hash', 'app') $$,
  'a teacher, an editor and an admin with a confirmed email are weak and cannot claim'
);
select pg_temp.as_session('admin', 23);
select is((select count(*)::integer from public.profiles), 1, 'an admin without the second step reads their own profile row only');
select is((select second_step_required from public.panel_access()), true, 'and is asked for it');
select tests.clear_authentication();

-- The switch back on: the password alone is no longer enough --------------------------------------------
update public.app_settings set value = 'true' where key = 'feature.parent_second_step';
select pg_temp.as_session('parent1', 7);
select ok(not public.strong_session(), 'with the switch on, the live session waits for its second step');
select tests.clear_authentication();
select pg_temp.sign_in('parent1', 8);
select ok(not pg_temp.claim('parent1', 8, 'phone hash', 'app'), 'a password alone cannot sign the other device out');
insert into public.verified_sessions (session_id, user_id, method) values (pg_temp.sid(8), tests.uid('parent1'), 'whatsapp');
select ok(pg_temp.claim('parent1', 8, 'phone hash', 'app'), 'with the second step passed it may');
select is(public.session_strength(tests.uid('parent1'), pg_temp.sid(8)), 'strong', 'and is the one session');

select * from finish();
rollback;
