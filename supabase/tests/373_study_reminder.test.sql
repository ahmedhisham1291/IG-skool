-- W454 (docs/adr/0164): a parent chooses their own kid's reminder, within the day.
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

select tests.make_world();
select tests.authenticate_kid(tests.uid('kid1'));
select is(public.set_weekly_goal(5), 5, 'the kid has a goal already');
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1080)', tests.uid('kid1')), '42501', null, 'a kid does not set the reminder');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select lives_ok(format('select public.set_study_reminder(%L, array[4,0,2,2], 1110)', tests.uid('kid1')), 'the parent sets it');
select results_eq(format('select reminder_days::int[], reminder_minute::int, weekly_goal::int from public.study_plans where kid_id = %L', tests.uid('kid1')), 'select array[0,2,4], 1110, 5', 'each day once, in order, and the goal stays');
select throws_ok(format('select public.set_study_reminder(%L, array[7], 1080)', tests.uid('kid1')), '22023', null, 'no eighth day');
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1290)', tests.uid('kid1')), '22023', null, 'not at night');
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1085)', tests.uid('kid1')), '22023', null, 'on a half hour');
select throws_ok(format('select public.set_study_reminder(%L, null, 1080)', tests.uid('kid1')), '22023', null, 'days are named');
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1080)', tests.uid('kid3')), '42501', null, 'not another family''s kid');
select lives_ok(format('select public.set_study_reminder(%L, array[]::int[], 1110)', tests.uid('kid1')), 'the parent turns it off');
select is((select cardinality(reminder_days) from public.study_plans where kid_id = tests.uid('kid1')), 0, 'no day is left');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1080)', tests.uid('kid1')), '42501', null, 'a weak session is refused');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1080)', tests.uid('kid1')), '42501', null, 'a teacher does not set it');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok(format('select public.set_study_reminder(%L, array[1], 1080)', tests.uid('kid1')), '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

select * from finish();
rollback;
