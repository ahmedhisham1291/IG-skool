-- W140 (adr 0085): payment tables, their RLS, and the access rules behind free_period.
-- With free_period true every answer of can_access_lesson() and can_access_section() equals the
-- rule before W140 (copied below as tests.before_w140_*), for every role, entitlement or not.
begin;
create extension if not exists pgtap with schema extensions;

select plan(80);

select tests.make_world();

-- The access rules as they were before W140, to compare against.
create function tests.before_w140_lesson("user" uuid, lesson uuid) returns boolean language sql stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = "user" and p.deactivated_at is null
      and (p.role in ('editor', 'admin')
        or (public.lesson_is_live(lesson) and public.year_allows_lesson("user", lesson)
          and coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false))))
  and exists (select 1 from public.lessons l where l.id = lesson)
$$;
create function tests.before_w140_section("user" uuid, section uuid) returns boolean language sql stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = "user" and p.deactivated_at is null
      and (p.role in ('editor', 'admin')
        or (public.section_is_live(section) and public.year_allows_section("user", section)
          and coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false))))
  and exists (select 1 from public.sections s where s.id = section)
$$;
create function tests.access_differences() returns bigint language sql stable as $$
  with users as (
    select unnest(array[tests.uid('admin'), tests.uid('editor'), tests.uid('teacher1'), tests.uid('teacher2'),
      tests.uid('parent1'), tests.uid('parent2'), tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3'),
      '40000000-0000-4000-8000-000000000140'::uuid, '40000000-0000-4000-8000-000000000141'::uuid,
      gen_random_uuid()]) as id
  ), lessons as (
    select unnest(array[tests.uid('lesson1'), tests.uid('lesson2'), '40000000-0000-4000-8000-000000000143'::uuid,
      gen_random_uuid()]) as id
  ), sections as (
    select unnest(array[tests.uid('section'), '40000000-0000-4000-8000-000000000142'::uuid, gen_random_uuid()]) as id
  )
  select (select count(*) from users u cross join lessons l
          where public.can_access_lesson(u.id, l.id) <> tests.before_w140_lesson(u.id, l.id))
       + (select count(*) from users u cross join sections s
          where public.can_access_section(u.id, s.id) <> tests.before_w140_section(u.id, s.id))
$$;

-- More of the world: a Year 8 kid of parent1, a deactivated kid of parent2, a Year 8 lesson.
select tests.create_user('40000000-0000-4000-8000-000000000140', 'kid', 't_kid140', tests.uid('parent1'));
update public.profiles set school_year = 8 where id = '40000000-0000-4000-8000-000000000140';
select tests.create_user('40000000-0000-4000-8000-000000000141', 'kid', 't_kid141', tests.uid('parent2'));
update public.profiles set deactivated_at = now() where id = '40000000-0000-4000-8000-000000000141';
insert into public.subjects (id, slug, title, published, school_year)
values ('40000000-0000-4000-8000-000000000144', 'year-8-w140', 'Year 8', true, 8);
insert into public.sections (id, subject_id, title, published)
values ('40000000-0000-4000-8000-000000000142', '40000000-0000-4000-8000-000000000144', 'Year 8 unit', true);
insert into public.lessons (id, section_id, title, status)
values ('40000000-0000-4000-8000-000000000143', '40000000-0000-4000-8000-000000000142', 'Year 8 lesson', 'published');

-- Schema -----------------------------------------------------------------------------------------
select has_table('public', 'family_billing', 'family_billing exists');
select has_table('public', 'trial_memory', 'trial_memory exists');
select has_table('public', 'billing_intents', 'billing_intents exists');
select has_table('public', 'billing_events', 'billing_events exists');
select is((select count(*) from public.plans where level between 1 and 10 and not active), 20::bigint,
  'twenty inactive Pro plans');
select results_eq(
  $$ select code, price_cents from public.plans where level is not null order by level, billing_interval $$,
  $$ select 'pro' || l || i.name, l * i.per_kid from generate_series(1, 10) as l
     cross join (values ('.monthly', 50000), ('.yearly', 500000)) as i (name, per_kid) order by l, i.name $$,
  'Pro prices are 500 EGP a month and 5,000 a year per kid');

-- free_period true: nothing changes -------------------------------------------------------------
select is(tests.access_differences(), 0::bigint, 'free period, no entitlements: every answer as before W140');
insert into public.entitlements (user_id, kind, starts_at, ends_at) values
  (tests.uid('kid1'), 'trial', now() - interval '10 days', now() - interval '3 days'),
  (tests.uid('kid2'), 'grant', now() + interval '1 day', null);
select is(tests.access_differences(), 0::bigint, 'free period, past and future entitlements: every answer as before');
select ok(public.content_open_for(tests.uid('kid1')), 'free period: content is open to a kid without access');
select ok(public.content_open_for(gen_random_uuid()), 'free period: content_open_for is true for anyone');
delete from public.entitlements;

-- free_period false: the new rules ---------------------------------------------------------------
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'off: a kid without an entitlement is locked');
select ok(not public.can_access_section(tests.uid('kid1'), tests.uid('section')), 'off: and the unit test too');
select ok(not public.can_access_lesson(tests.uid('parent1'), tests.uid('lesson1')), 'off: a parent with no open kid is locked');
select ok(public.can_access_lesson(tests.uid('teacher1'), tests.uid('lesson1')), 'off: a teacher may open a live lesson');
select ok(not public.can_access_lesson(tests.uid('teacher1'), tests.uid('lesson2')), 'off: but not a draft');
select ok(public.can_access_lesson(tests.uid('editor'), tests.uid('lesson2')), 'off: an editor as before');
select ok(public.can_access_lesson(tests.uid('admin'), tests.uid('lesson1')), 'off: an admin as before');

insert into public.entitlements (user_id, kind, starts_at, ends_at)
values (tests.uid('kid1'), 'trial', now() - interval '1 day', now() + interval '6 days');
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'off: a kid in the free week may open');
select ok(public.can_access_section(tests.uid('kid1'), tests.uid('section')), 'off: and the unit test');
select ok(public.can_access_lesson(tests.uid('kid1'), '40000000-0000-4000-8000-000000000143'),
  'off: W191 the school year no longer limits a kid in the free week');
select ok(not public.can_access_lesson(tests.uid('kid2'), tests.uid('lesson1')), 'off: the sibling is not opened by it');
select ok(public.can_access_lesson(tests.uid('parent1'), tests.uid('lesson1')), 'off: the parent of an open kid may open');
select ok(not public.can_access_lesson(tests.uid('parent2'), tests.uid('lesson1')), 'off: another family''s parent may not');
update public.entitlements set ends_at = now() - interval '1 minute' where user_id = tests.uid('kid1');
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'off: the kid locks when the free week ends');
select ok(not public.can_access_lesson(tests.uid('parent1'), tests.uid('lesson1')), 'off: and so does the parent');
update public.entitlements set starts_at = now() + interval '1 day', ends_at = null where user_id = tests.uid('kid1');
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'off: an entitlement not yet started gives nothing');
delete from public.entitlements;
insert into public.entitlements (user_id, kind, ends_at) values ('40000000-0000-4000-8000-000000000141', 'grant', null);
select ok(not public.can_access_lesson('40000000-0000-4000-8000-000000000141', tests.uid('lesson1')),
  'off: a deactivated kid stays locked whatever it holds');
select ok(not public.can_access_lesson(tests.uid('parent2'), tests.uid('lesson1')),
  'off: and does not open its parent');
insert into public.entitlements (user_id, kind, ends_at) values (tests.uid('kid3'), 'grant', null);
select ok(public.can_access_lesson(tests.uid('kid3'), tests.uid('lesson1')), 'off: a staff grant opens');
delete from public.entitlements;

-- recompute_family_access ------------------------------------------------------------------------
-- parent1's kids in creation order: kid1, kid2, then kid 140 (created later in this file).
update public.profiles set created_at = now() + interval '1 second' where id = '40000000-0000-4000-8000-000000000140';
insert into public.subscriptions (id, parent_id, plan_id, status, provider, provider_ref, current_period_end)
values ('40000000-0000-4000-8000-000000000150', tests.uid('parent1'),
  (select id from public.plans where code = 'pro2.monthly'), 'active', 'mock', 'mock one', now() + interval '20 days');
select is(public.recompute_family_access(tests.uid('parent1')), 0, 'a plan covers nobody until its kids are chosen');
insert into public.pro_seats (kid_id, parent_id, assigned_at) values
  (tests.uid('kid1'), tests.uid('parent1'), now() - interval '3 days'),
  (tests.uid('kid2'), tests.uid('parent1'), now() - interval '2 days'),
  ('40000000-0000-4000-8000-000000000140', tests.uid('parent1'), now() - interval '1 day');
select is(public.recompute_family_access(tests.uid('parent1')), 2, 'Pro 2 covers two kids');
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'the oldest kid is open');
select ok(public.can_access_lesson(tests.uid('kid2'), tests.uid('lesson1')), 'the second kid is open');
select is((select count(*) from public.entitlements where user_id = '40000000-0000-4000-8000-000000000140'), 0::bigint,
  'the seat above the level is not covered');
select is(public.recompute_family_access(tests.uid('parent1')), 2, 'recomputing again changes nothing');
select is((select count(*) from public.entitlements where kind = 'pro'), 2::bigint, 'and keeps one pro row per kid');
select is(public.recompute_family_access(tests.uid('parent2')), 0, 'a family without Pro gets no pro rows');

update public.subscriptions set plan_id = (select id from public.plans where code = 'pro3.monthly')
where id = '40000000-0000-4000-8000-000000000150';
select is(public.recompute_family_access(tests.uid('parent1')), 3, 'moving up to Pro 3 covers the third seat at once');

update public.subscriptions set pending_plan_id = (select id from public.plans where code = 'pro2.monthly'),
  grace_ends_at = now() + interval '36 days' where id = '40000000-0000-4000-8000-000000000150';
select public.recompute_family_access(tests.uid('parent1'));
select ok((select e.ends_at > s.current_period_end from public.entitlements e, public.subscriptions s
  where e.user_id = tests.uid('kid1') and e.kind = 'pro' and s.id = '40000000-0000-4000-8000-000000000150'),
  'while the kids within the lower level keep the full period and grace');
select ok((select e.ends_at = s.current_period_end from public.entitlements e, public.subscriptions s
  where e.user_id = '40000000-0000-4000-8000-000000000140' and e.kind = 'pro' and s.id = '40000000-0000-4000-8000-000000000150'),
  'a pending move down keeps the newest kid open until the renewal date');
update public.subscriptions set pending_plan_id = null where id = '40000000-0000-4000-8000-000000000150';

update public.subscriptions set status = 'in_grace', current_period_end = now() - interval '1 day',
  grace_ends_at = now() + interval '15 days' where id = '40000000-0000-4000-8000-000000000150';
select is(public.recompute_family_access(tests.uid('parent1')), 3, 'in grace the kids stay covered');
select ok((select bool_and(ends_at > now() + interval '14 days') from public.entitlements where kind = 'pro'),
  'until the end of grace');
update public.subscriptions set status = 'expired' where id = '40000000-0000-4000-8000-000000000150';
select is(public.recompute_family_access(tests.uid('parent1')), 0, 'an expired subscription covers nobody');
select ok(not public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')), 'and the kids lock');
update public.subscriptions set status = 'refunded', current_period_end = now() + interval '20 days', grace_ends_at = null
where id = '40000000-0000-4000-8000-000000000150';
select is(public.recompute_family_access(tests.uid('parent1')), 0, 'a refunded subscription covers nobody');
update public.subscriptions set status = 'cancelled', grace_ends_at = now() + interval '40 days'
where id = '40000000-0000-4000-8000-000000000150';
select is(public.recompute_family_access(tests.uid('parent1')), 3, 'a cancelled subscription covers to the period end');
select ok((select bool_and(ends_at < now() + interval '21 days') from public.entitlements where kind = 'pro'),
  'and not into grace');
select throws_ok(format($$ select public.recompute_family_access(%L) $$, tests.uid('kid1')), '22023', null,
  'recompute refuses a non-parent');

-- Constraints ------------------------------------------------------------------------------------
update public.subscriptions set status = 'active' where id = '40000000-0000-4000-8000-000000000150';
select throws_ok(format($$ insert into public.subscriptions (parent_id, plan_id, status, provider)
  values (%L, (select id from public.plans where code = 'pro1.monthly'), 'active', 'apple') $$, tests.uid('parent1')),
  '23505', null, 'one live subscription per family');
select lives_ok(format($$ insert into public.subscriptions (parent_id, plan_id, status, provider)
  values (%L, (select id from public.plans where code = 'pro1.monthly'), 'duplicate', 'apple') $$, tests.uid('parent1')),
  'a second route is stored as duplicate');
select throws_ok(format($$ insert into public.entitlements (user_id, kind) values (%L, 'trial'), (%L, 'trial') $$,
  tests.uid('kid2'), tests.uid('kid2')), '23505', null, 'one free week per kid');
select throws_ok(format($$ insert into public.family_billing (parent_id, trials_used) values (%L, 4) $$, tests.uid('parent1')),
  '23514', null, 'a family has at most 3 free weeks');
insert into public.family_billing (parent_id, trials_used) values (tests.uid('parent1'), 2), (tests.uid('parent2'), 1);
delete from auth.users where id = tests.uid('kid2');
select is((select trials_used from public.family_billing where parent_id = tests.uid('parent1')), 2::smallint,
  'deleting a kid does not give its free week back');
update public.plans set store_product_id = 'pro1.monthly.b' where code = 'pro1.monthly';
select is((select count(*) from public.audit_log where entity = 'plans' and action = 'plans.update'), 1::bigint,
  'a change of store product id is audited');
update public.plans set active = true where code = 'pro1.monthly';
update public.app_settings set value = 'true' where key = 'free_period';

-- RLS --------------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.family_billing), 1::bigint, 'a parent reads their own family row only');
select is((select count(*) from public.subscriptions), 2::bigint, 'a parent reads their own subscriptions');
select is((select count(*) from public.entitlements where user_id = tests.uid('kid1')), 1::bigint,
  'a parent reads their kid''s entitlements');
select is((select count(*) from public.plans where level is not null), 1::bigint, 'a parent reads active plans only');
select throws_ok($$ update public.family_billing set trials_used = 0 $$, '42501', null, 'a parent cannot reset free weeks');
select throws_ok(format($$ insert into public.entitlements (user_id, kind) values (%L, 'grant') $$, tests.uid('kid1')),
  '42501', null, 'a parent cannot grant access');
select throws_ok($$ update public.subscriptions set status = 'active' $$, '42501', null, 'a parent cannot change a subscription');
select throws_ok(format($$ select public.recompute_family_access(%L) $$, tests.uid('parent1')),
  '42501', null, 'a parent cannot call recompute');
select throws_ok(format($$ select public.kid_has_access(%L) $$, tests.uid('kid1')), '42501', null,
  'nor kid_has_access');
select throws_ok(format($$ select public.content_open_for(%L) $$, tests.uid('kid1')), '42501', null,
  'nor content_open_for');

select tests.authenticate_as(tests.uid('parent2'));
select is((select count(*) from public.entitlements where user_id = tests.uid('kid1')), 0::bigint,
  'another family cannot read a kid''s entitlements');
select is((select count(*) from public.subscriptions where parent_id = tests.uid('parent1')), 0::bigint,
  'nor its subscriptions');
select is((select count(*) from public.family_billing where parent_id = tests.uid('parent1')), 0::bigint,
  'nor its free weeks');

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*) from public.family_billing), 0::bigint, 'a weak session reads no family row');
select is((select count(*) from public.subscriptions), 0::bigint, 'nor subscriptions');

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.entitlements), 1::bigint, 'a kid reads their own entitlement');
select is((select count(*) from public.subscriptions), 0::bigint, 'a kid reads no subscription');
select is((select count(*) from public.family_billing), 0::bigint, 'nor the family row');
select is((select count(*) from public.plans), 0::bigint, 'nor any plan or price');

select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*) from public.entitlements), 0::bigint, 'a teacher reads no entitlement');

select tests.authenticate_as(tests.uid('admin'));
select is((select count(*) from public.family_billing), 2::bigint, 'an admin reads every family row');
select is((select count(*) from public.plans where level is not null), 20::bigint, 'and every plan');

select tests.clear_authentication();
select ok(not has_table_privilege('authenticated', 'public.trial_memory', 'select,insert,update,delete'),
  'trial_memory: no access for signed-in users');
select ok(not has_table_privilege('authenticated', 'public.billing_intents', 'select,insert,update,delete'),
  'billing_intents: no access for signed-in users');
select ok(not has_table_privilege('authenticated', 'public.billing_events', 'select,insert,update,delete'),
  'billing_events: no access for signed-in users');
select ok(not has_table_privilege('authenticated', 'public.family_billing', 'insert,update,delete'),
  'family_billing: no client writes');

select * from finish();
rollback;
