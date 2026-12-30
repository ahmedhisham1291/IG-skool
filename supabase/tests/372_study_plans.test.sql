-- W443 (docs/adr/0163): a kid sets their own weekly goal; those who may see the kid read it.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();

select tests.authenticate_kid(tests.uid('kid1'));
select is(public.set_weekly_goal(5), 5, 'a kid sets a goal');
select is(public.set_weekly_goal(2), 2, 'and changes it');
select is((select weekly_goal::int from public.study_plans), 2, 'one row, their own');
select throws_ok('select public.set_weekly_goal(0)', '22023', null, 'no goal of nothing');
select throws_ok('select public.set_weekly_goal(15)', '22023', null, 'nor of too much');
select throws_ok(format('insert into public.study_plans (kid_id) values (%L)', tests.uid('kid1')), '42501', null, 'the table is not written directly');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select is((select weekly_goal::int from public.study_plans where kid_id = tests.uid('kid1')), 2, 'the parent reads it');
select throws_ok('select public.set_weekly_goal(3)', '42501', null, 'and has no goal of their own');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent2'));
select is((select count(*)::int from public.study_plans), 0, 'another family reads nothing');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok('select public.set_weekly_goal(3)', '42501', null, 'a kid session that is not the registered one is refused');
select is((select count(*)::int from public.study_plans), 0, 'and reads nothing');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select public.set_weekly_goal(3)', '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

select * from finish();
rollback;
