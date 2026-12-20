-- Review 20 Dec night, A-33 (adr 0085): create-kid undoes a kid it could not finish, and
-- revoke_free_week() gives that kid's free week back first. A grant whose answer was lost after
-- it committed left trials_used one higher once the kid was deleted: a family's free week lost
-- for life for a kid that was never made.
begin;
create extension if not exists pgtap with schema extensions;

select plan(29);

create function tests.w235_id(p_n integer) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-000000235' || lpad(p_n::text, 3, '0'))::uuid
$$;
create function tests.w235_kid(p_n integer, p_parent integer) returns uuid language plpgsql as $$
begin
  perform tests.create_user(tests.w235_id(p_n), 'kid', 't_kid_w235_' || p_n, tests.w235_id(p_parent));
  return tests.w235_id(p_n);
end;
$$;
create function tests.w235_used(p_parent integer) returns smallint language sql stable as $$
  select f.trials_used from public.family_billing f where f.parent_id = tests.w235_id(p_parent)
$$;
create function tests.w235_trial(p_kid integer) returns boolean language sql stable as $$
  select exists (select 1 from public.entitlements e where e.user_id = tests.w235_id(p_kid) and e.kind = 'trial')
$$;
create function tests.w235_revoke(p_parent integer, p_kid integer) returns boolean language sql as $$
  select public.revoke_free_week(tests.w235_id(p_parent), tests.w235_id(p_kid))
$$;

select tests.create_user(tests.w235_id(1), 'parent');
select tests.create_user(tests.w235_id(2), 'parent');
select tests.create_user(tests.w235_id(3), 'parent');
select tests.create_user(tests.w235_id(4), 'parent');
select tests.create_user(tests.w235_id(5), 'parent');

-- A grant that committed, then the kid is undone ---------------------------------------------------
select tests.w235_kid(11, 1);
select isnt(public.grant_free_week(tests.w235_id(1), tests.w235_id(11)), null::timestamptz,
  'the grant committed: the kid has its free week');
select is(tests.w235_used(1), 1::smallint, 'and the family has used one');
select is(tests.w235_revoke(1, 11), true, 'revoke_free_week() gives the week back');
select ok(not tests.w235_trial(11), 'the kid''s trial row is gone');
select is(tests.w235_used(1), 0::smallint, 'and the family has used none again');
select is(tests.w235_revoke(1, 11), false, 'a second call gives nothing back');
select is(tests.w235_used(1), 0::smallint, 'and the count stays where it was');
delete from auth.users where id = tests.w235_id(11);
select tests.w235_kid(12, 1);
select isnt(public.grant_free_week(tests.w235_id(1), tests.w235_id(12)), null::timestamptz,
  'the family''s next kid gets the free week');
select is(tests.w235_used(1), 1::smallint, 'counted once');

-- A grant that never ran ---------------------------------------------------------------------------
select tests.w235_kid(21, 2);
select is(tests.w235_revoke(2, 21), false, 'with no grant, there is nothing to give back');
select ok(not exists (select 1 from public.family_billing f where f.parent_id = tests.w235_id(2)),
  'and no family_billing row is made');

-- A grant that found no week left ------------------------------------------------------------------
insert into public.family_billing (parent_id, trials_used) values (tests.w235_id(3), 3);
select tests.w235_kid(31, 3);
select is(public.grant_free_week(tests.w235_id(3), tests.w235_id(31)), null::timestamptz,
  'with three used, the grant gives no week');
select is(tests.w235_revoke(3, 31), false, 'so the revoke gives none back');
select is(tests.w235_used(3), 3::smallint, 'and the three used stay three');

-- A count that started from trial_memory -----------------------------------------------------------
insert into public.trial_memory (hash, used, expires_at) values (repeat('b', 64), 2, now() + interval '6 months');
select tests.w235_kid(41, 4);
select isnt(public.grant_free_week(tests.w235_id(4), tests.w235_id(41), array[repeat('b', 64)]), null::timestamptz,
  'a remembered family with two used gets its third week');
select is(tests.w235_used(4), 3::smallint, 'counted from the memory');
select is(tests.w235_revoke(4, 41), true, 'the revoke gives it back');
select is(tests.w235_used(4), 2::smallint, 'to the remembered count, not to zero');

-- Never below zero, and only the free-week trial ---------------------------------------------------
select tests.w235_kid(51, 5);
insert into public.family_billing (parent_id, trials_used) values (tests.w235_id(5), 0);
insert into public.entitlements (user_id, source, kind, starts_at, ends_at)
  values (tests.w235_id(51), 'free_week', 'trial', now(), now() + interval '7 days');
select is(tests.w235_revoke(5, 51), true, 'a trial row with nothing counted is removed');
select is(tests.w235_used(5), 0::smallint, 'and the count does not go below zero');
select tests.w235_kid(52, 5);
insert into public.entitlements (user_id, source, kind, starts_at, ends_at)
  values (tests.w235_id(52), 'staff', 'trial', now(), now() + interval '7 days');
select is(tests.w235_revoke(5, 52), false, 'a trial that is not a free week is left alone');
select ok(tests.w235_trial(52), 'and kept');

-- Another parent's kid -----------------------------------------------------------------------------
select tests.w235_kid(13, 1);
select isnt(public.grant_free_week(tests.w235_id(1), tests.w235_id(13)), null::timestamptz,
  'parent 1''s second kid gets a week');
select throws_ok(format($$ select public.revoke_free_week(%L, %L) $$, tests.w235_id(2), tests.w235_id(13)),
  '22023', 'not a kid of this parent', 'the revoke refuses a kid of another parent');
select ok(tests.w235_trial(13) and tests.w235_used(1) = 2, 'and that family keeps its week and its count');

-- Locks: the same order as grant_free_week(), before anything is read (a race cannot run here) ------
select ok(
  (select p.prosrc from pg_proc p where p.oid = 'public.revoke_free_week(uuid, uuid)'::regprocedure)
    ~ 'from public\.profiles p where p\.id = p_parent for update;\s+perform 1 from public\.family_billing f where f\.parent_id = p_parent for update;\s+delete from public\.entitlements',
  'revoke_free_week() locks the parent''s row, then family_billing, before it removes the trial');

-- Who may call it ----------------------------------------------------------------------------------
select ok((select p.prosecdef and p.proconfig = array['search_path=""'] from pg_proc p
  where p.oid = 'public.revoke_free_week(uuid, uuid)'::regprocedure),
  'revoke_free_week() is security definer with an empty search path');
select ok(not has_function_privilege('anon', 'public.revoke_free_week(uuid, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.revoke_free_week(uuid, uuid)', 'execute')
  and has_function_privilege('service_role', 'public.revoke_free_week(uuid, uuid)', 'execute'),
  'revoke_free_week(): the service role only');
select tests.authenticate_as(tests.w235_id(1));
select throws_ok(format($$ select public.revoke_free_week(%L, %L) $$, tests.w235_id(1), tests.w235_id(13)),
  '42501', null, 'a parent cannot call revoke_free_week()');
select tests.clear_authentication();

select * from finish();
rollback;
