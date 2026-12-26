-- W244 (adr 0127): an admin's grant makes one kid Pro and is taken back without touching what the
-- family pays for; nothing changes while free_period is true.
begin;
create extension if not exists pgtap with schema extensions;

select plan(28);

select tests.make_world();
create function tests.w244_grant(p_on boolean, p_ends timestamptz default null, p_reason text default 'a good reason')
returns boolean language sql as $$
  select public.set_kid_grant(tests.uid('admin'), tests.uid('kid1'), p_on, p_ends, p_reason)
$$;
create function tests.w244_kinds() returns text language sql stable as $$
  select coalesce(string_agg(e.kind, ',' order by e.kind), '') from public.entitlements e where e.user_id = tests.uid('kid1')
$$;

update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'without Pro the lesson is closed');
select ok(tests.w244_grant(true), 'a grant is given');
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'and opens it');
select ok(not public.can_access_lesson(tests.uid('kid2'), tests.uid('lesson1')), 'for that kid only, not a brother or sister');
select ok(public.can_access_lesson(tests.uid('parent1'), tests.uid('lesson1')), 'their parent may watch too');
select ok(tests.w244_grant(true, now() + interval '30 days'), 'a second grant replaces the first');
select is(tests.w244_kinds(), 'grant', 'so there is one row');
select ok((select ends_at = now() + interval '30 days' from public.entitlements where user_id = tests.uid('kid1')),
  'with the new end');
update public.entitlements set starts_at = now() - interval '2 days', ends_at = now() - interval '1 day'
  where user_id = tests.uid('kid1');
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'a grant that has ended opens nothing');

-- Beside a paid place -------------------------------------------------------------------------
insert into public.subscriptions (parent_id, plan_id, status, provider, provider_ref, current_period_end)
values (tests.uid('parent1'), (select id from public.plans where code = 'pro2.monthly'), 'active', 'mock', 'w244',
  now() + interval '20 days');
select public.recompute_family_access(tests.uid('parent1'));
select ok(tests.w244_grant(true), 'a kid with a paid place can have a grant');
select is(tests.w244_kinds(), 'grant,pro', 'as a second row');
select public.recompute_family_access(tests.uid('parent1'));
select is(tests.w244_kinds(), 'grant,pro', 'a renewal of the paid place keeps the grant');
select tests.authenticate_as(tests.uid('admin'));
select results_eq($$ select access, paid from public.admin_people(p_id => tests.uid('kid1')) $$,
  $$ values ('grant', true) $$, 'the people page shows both');
select results_eq($$ select access, paid from public.admin_people(p_id => tests.uid('parent1')) $$,
  $$ values (null::text, false) $$, 'and nothing for an adult');
select tests.clear_authentication();
select ok(tests.w244_grant(false), 'the grant is taken back');
select is(tests.w244_kinds(), 'pro', 'and the paid place stays');
select is((select status from public.subscriptions where provider_ref = 'w244'), 'active', 'with its subscription');
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'so the lesson stays open');
select ok(not tests.w244_grant(false), 'there is nothing more to take back');

-- The record --------------------------------------------------------------------------------------
select is((select count(*) from public.audit_log where action in ('kid.grant_pro', 'kid.remove_pro')
  and actor_id = tests.uid('admin') and data ->> 'reason' = 'a good reason'), 4::bigint,
  'every change is audited with the admin and the reason, and a removal of nothing is not');
select throws_ok($$ select tests.w244_grant(true, null, ' ') $$, '22023', null, 'no reason, no grant');
select throws_ok($$ select tests.w244_grant(true, now() - interval '1 minute') $$, '22023', null, 'no end in the past');
select throws_ok(format($$ select public.set_kid_grant(%L, %L, true, null, 'a good reason') $$,
  tests.uid('admin'), tests.uid('parent1')), 'P0002', null, 'only a kid is made Pro');

-- Who may call it ---------------------------------------------------------------------------------
select ok(not has_function_privilege('authenticated', 'public.set_kid_grant(uuid, uuid, boolean, timestamptz, text)', 'execute')
  and not has_function_privilege('anon', 'public.set_kid_grant(uuid, uuid, boolean, timestamptz, text)', 'execute'),
  'set_kid_grant(): the service role only');
select ok(tests.w244_grant(true), 'a last grant');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select 1 from public.admin_people() $$, '42501', null, 'a parent does not read the people page');
select is_empty($$ select 1 from public.audit_log $$, 'nor the reason');
select tests.clear_authentication();

update public.app_settings set value = 'true' where key = 'free_period';
select ok(public.can_access_lesson(tests.uid('kid2'), tests.uid('lesson1')),
  'while the free period is on, a kid without a grant opens every lesson');

select * from finish();
rollback;
