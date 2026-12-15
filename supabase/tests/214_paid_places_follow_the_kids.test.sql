-- Review 15 Dec night (adr 0085): a family's paid places follow its kids. grant_free_week(), which
-- create-kid calls for every new kid, ends by recomputing the family, so a kid added to a family
-- that pays gets its place at once; delete-kid recomputes after the kid is gone, so the place moves
-- to the next kid in creation order. While free_period is true nothing changes for anyone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(32);

select tests.make_world();

create function tests.w214_id(p_n integer) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-000000214' || lpad(p_n::text, 3, '0'))::uuid
$$;
-- A kid of a parent, created p_order seconds after the parent's first kid.
create function tests.w214_kid(p_n integer, p_parent integer, p_order integer) returns uuid language plpgsql as $$
begin
  perform tests.create_user(tests.w214_id(p_n), 'kid', 't_kid_w214_' || p_n, tests.w214_id(p_parent));
  update public.profiles set created_at = now() + make_interval(secs => p_order) where id = tests.w214_id(p_n);
  return tests.w214_id(p_n);
end;
$$;
-- A family on Pro p_level that has used p_used free weeks, paid while its first kid existed.
create function tests.w214_paying(p_parent integer, p_level integer, p_used smallint) returns integer
language plpgsql as $$
begin
  insert into public.subscriptions (parent_id, plan_id, status, provider, provider_ref, current_period_end)
  values (tests.w214_id(p_parent), (select id from public.plans where code = 'pro' || p_level || '.monthly'),
    'active', 'mock', 'w214 ' || p_parent, now() + interval '20 days');
  insert into public.family_billing (parent_id, trials_used) values (tests.w214_id(p_parent), p_used);
  return public.recompute_family_access(tests.w214_id(p_parent));
end;
$$;
create function tests.w214_has(p_kid integer, p_kind text) returns boolean language sql stable as $$
  select exists (select 1 from public.entitlements e
    where e.user_id = tests.w214_id(p_kid) and e.kind = p_kind and e.ends_at > now())
$$;
create function tests.w214_rows(p_parent integer) returns bigint language sql stable as $$
  select count(*) from public.entitlements e join public.profiles k on k.id = e.user_id
  where k.parent_id = tests.w214_id(p_parent)
$$;

select tests.create_user(tests.w214_id(1), 'parent');
select tests.create_user(tests.w214_id(2), 'parent');
select tests.create_user(tests.w214_id(3), 'parent');
select tests.create_user(tests.w214_id(4), 'parent');

-- Pro 2, one kid, all three free weeks used: the second kid gets the paid place -------------------
select tests.w214_kid(11, 1, 0);
select is(tests.w214_paying(1, 2, 3::smallint), 1, 'a family on Pro 2 with one kid covers that kid');
select tests.w214_kid(12, 1, 1);
select is(public.grant_free_week(tests.w214_id(1), tests.w214_id(12)), null::timestamptz,
  'with three free weeks used, the second kid gets no free week');
select ok(tests.w214_has(12, 'pro'), 'but it gets the paid place its family pays for at once');
select is((select e.ends_at from public.entitlements e where e.user_id = tests.w214_id(12) and e.kind = 'pro'),
  (select s.current_period_end from public.subscriptions s where s.parent_id = tests.w214_id(1)),
  'to the end of the paid period');
select ok(tests.w214_has(11, 'pro'), 'and the first kid keeps its place');
select is((select trials_used from public.family_billing where parent_id = tests.w214_id(1)), 3::smallint,
  'the free weeks used do not move');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(public.can_access_lesson(tests.w214_id(12), tests.uid('lesson1')),
  'with the free period off, the new kid opens lessons');
update public.app_settings set value = 'true' where key = 'free_period';

-- Pro 2, one kid, a free week left: the second kid gets both ------------------------------------
select tests.w214_kid(21, 2, 0);
select is(tests.w214_paying(2, 2, 2::smallint), 1, 'a second family on Pro 2 with one kid');
select tests.w214_kid(22, 2, 1);
select isnt(public.grant_free_week(tests.w214_id(2), tests.w214_id(22)), null::timestamptz,
  'with a free week left, the second kid gets it');
select ok(tests.w214_has(22, 'trial'), 'as a trial');
select ok(tests.w214_has(22, 'pro'), 'and the paid place as well');
select is((select trials_used from public.family_billing where parent_id = tests.w214_id(2)), 3::smallint,
  'the family has now used all three');

-- Pro 1 at its limit: the extra kids get no paid place; a deleted kid's place moves on ------------
select tests.w214_kid(31, 3, 0);
select is(tests.w214_paying(3, 1, 3::smallint), 1, 'a family on Pro 1 with one kid');
select tests.w214_kid(32, 3, 1);
select tests.w214_kid(33, 3, 2);
select is(public.grant_free_week(tests.w214_id(3), tests.w214_id(32)), null::timestamptz, 'a second kid: no free week');
select is(public.grant_free_week(tests.w214_id(3), tests.w214_id(33)), null::timestamptz, 'a third kid: none either');
select ok(not tests.w214_has(32, 'pro') and not tests.w214_has(33, 'pro'),
  'and no paid place beyond the level the family pays for');
select ok(tests.w214_has(31, 'pro'), 'the first kid keeps the one place');
-- delete-kid: the auth user goes (the database cascades), then the family is recomputed.
delete from auth.users where id = tests.w214_id(31);
select is(public.recompute_family_access(tests.w214_id(3)), 1, 'after a kid is deleted, the family is recomputed');
select ok(tests.w214_has(32, 'pro'), 'and the next kid in creation order gets the place');
select ok(not tests.w214_has(33, 'pro'), 'the kid after it still has none');

-- No subscription: the free week as before, nothing else ----------------------------------------
select tests.w214_kid(41, 4, 0);
with g as materialized (select public.grant_free_week(tests.w214_id(4), tests.w214_id(41)) as until)
select ok((select until = now() + interval '7 days' from g), 'without Pro, a new kid gets its free week');
select is(tests.w214_rows(4), 1::bigint, 'and that trial is the family''s only entitlement');
select is(public.grant_free_week(tests.w214_id(4), tests.w214_id(41)), null::timestamptz,
  'a second call gives nothing');
select is(tests.w214_rows(4), 1::bigint, 'and adds nothing');

-- Lock order (a race cannot run here: the source is read) ---------------------------------------
create function pg_temp.src(p_name text) returns text language sql as $$
  select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = p_name $$;
select ok(pg_temp.src('recompute_family_access')
    ~ 'from public\.profiles k\s+where k\.parent_id = recompute_family_access\.parent and k\.role = ''kid''\s+order by k\.id\s+for key share',
  'recompute_family_access() takes a key-share lock on the family''s kids in id order');
select ok(split_part(pg_temp.src('recompute_family_access'), 'for key share', 1) ~ 'for update',
  'after the parent''s row lock');
select ok(split_part(pg_temp.src('recompute_family_access'), 'for key share', 1) !~ 'public\.entitlements',
  'and before it touches any entitlement');

-- Who may call what ------------------------------------------------------------------------------
select ok((select p.prosecdef and p.proconfig = array['search_path=""'] from pg_proc p
  where p.oid = 'public.grant_free_week(uuid, uuid, text[])'::regprocedure),
  'grant_free_week() stays security definer with an empty search path');
select ok(not has_function_privilege('anon', 'public.grant_free_week(uuid, uuid, text[])', 'execute')
  and not has_function_privilege('authenticated', 'public.grant_free_week(uuid, uuid, text[])', 'execute')
  and has_function_privilege('service_role', 'public.grant_free_week(uuid, uuid, text[])', 'execute'),
  'grant_free_week(): the service role only');
select ok(not has_function_privilege('anon', 'public.recompute_family_access(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.recompute_family_access(uuid)', 'execute')
  and has_function_privilege('service_role', 'public.recompute_family_access(uuid)', 'execute'),
  'recompute_family_access(): the service role only');
select tests.authenticate_as(tests.w214_id(1));
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.w214_id(1), tests.w214_id(12)),
  '42501', null, 'a parent cannot call grant_free_week()');
select throws_ok(format($$ select public.recompute_family_access(%L) $$, tests.w214_id(1)),
  '42501', null, 'nor recompute_family_access()');
select tests.clear_authentication();

select * from finish();
rollback;
