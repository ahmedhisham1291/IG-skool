-- Review 15 Dec night (adr 0085) and seats (adr 0127): a family's paid places follow the kids its
-- parent chose. A new kid waits for a seat, and a deleted kid leaves an empty one. While free_period is true nothing changes for anyone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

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

create function tests.w214_seat(p_parent integer, variadic p_kids integer[]) returns text language sql as $$
  select public.set_pro_seats(tests.w214_id(p_parent), array(select tests.w214_id(k) from unnest(p_kids) as k))
$$;

-- Pro 2, one kid: a second kid gets the empty seat when the parent gives it -----------------------
select tests.w214_kid(11, 1, 0);
select is(tests.w214_paying(1, 2, 3::smallint), 0, 'a plan covers nobody until its kids are chosen');
select is(tests.w214_seat(1, 11), 'applied', 'the parent chooses the first kid');
select ok(tests.w214_has(11, 'pro'), 'who has Pro at once');
select tests.w214_kid(12, 1, 1);
select is(public.recompute_family_access(tests.w214_id(1)), 1, 'a new kid is not given a seat by itself');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson(tests.w214_id(12), tests.uid('lesson1')),
  'with the free period off, the new kid opens no lesson that is not free');
select is(tests.w214_seat(1, 11, 12), 'applied', 'the parent gives the empty seat to the new kid');
select ok(public.can_access_lesson(tests.w214_id(12), tests.uid('lesson1')), 'who then opens lessons');
update public.app_settings set value = 'true' where key = 'free_period';
select is((select e.ends_at from public.entitlements e where e.user_id = tests.w214_id(12) and e.kind = 'pro'),
  (select s.current_period_end from public.subscriptions s where s.parent_id = tests.w214_id(1)),
  'to the end of the paid period');
select ok(tests.w214_has(11, 'pro'), 'and the first kid keeps Pro');

-- An old free week stays beside a seat -----------------------------------------------------------
select tests.w214_kid(21, 2, 0);
select tests.w214_paying(2, 2, 2::smallint);
insert into public.entitlements (user_id, source, kind, starts_at, ends_at)
values (tests.w214_id(21), 'free_week', 'trial', now(), now() + interval '5 days');
select tests.w214_seat(2, 21);
select ok(tests.w214_has(21, 'trial') and tests.w214_has(21, 'pro'), 'an old free week stays beside the seat');

-- A deleted kid leaves an empty seat; the parent says who gets it, and it is no move -------------
select tests.w214_kid(31, 3, 0);
select tests.w214_paying(3, 1, 3::smallint);
select tests.w214_kid(32, 3, 1);
select tests.w214_seat(3, 31);
-- delete-kid: the auth user goes (the database cascades), then the family is recomputed.
delete from auth.users where id = tests.w214_id(31);
select is(public.recompute_family_access(tests.w214_id(3)), 0, 'after a kid is deleted, its seat is empty');
select is(tests.w214_seat(3, 32), 'applied', 'the parent fills it');
select ok(tests.w214_has(32, 'pro'), 'and that kid has Pro');
select is(public.family_billing_state(tests.w214_id(3)) ->> 'moves_left', '2', 'which is not counted as a move');

-- No subscription: nothing -----------------------------------------------------------------------
select tests.w214_kid(41, 4, 0);
select is(public.recompute_family_access(tests.w214_id(4)), 0, 'without Pro, a new kid has no paid place');
select is(tests.w214_rows(4), 0::bigint, 'and no entitlement at all');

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
