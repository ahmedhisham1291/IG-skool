-- W442 (docs/adr/0162): a kid's saved lessons are the kid's alone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

select tests.make_world();

select tests.authenticate_kid(tests.uid('kid1'));
select lives_ok(format('insert into public.saved_lessons (lesson_id) values (%L)', tests.uid('lesson1')), 'a kid saves a lesson');
select is((select count(*)::int from public.saved_lessons where kid_id = tests.uid('kid1')), 1, 'as their own');
select throws_ok(format('insert into public.saved_lessons (lesson_id) values (%L)', tests.uid('lesson1')), '23505', null, 'once');
select throws_ok(format('insert into public.saved_lessons (lesson_id) values (%L)', tests.uid('lesson2')), '42501', null, 'not a lesson that is not live');
select throws_ok(format('insert into public.saved_lessons (kid_id, lesson_id) values (%L, %L)', tests.uid('kid2'), tests.uid('lesson1')), '42501', null, 'not for another kid');
select throws_ok('update public.saved_lessons set created_at = now()', '42501', null, 'and changes no row');
select tests.clear_authentication();

select tests.authenticate_kid(tests.uid('kid3'));
select is((select count(*)::int from public.saved_lessons), 0, 'another kid sees none of it');
delete from public.saved_lessons;
select tests.clear_authentication();
select is((select count(*)::int from public.saved_lessons), 1, 'and removes none of it');

select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is((select count(*)::int from public.saved_lessons), 0, 'a kid session that is not the registered one reads nothing');
select throws_ok(format('insert into public.saved_lessons (lesson_id) values (%L)', tests.uid('lesson1')), '42501', null, 'and saves nothing');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(format('insert into public.saved_lessons (lesson_id) values (%L)', tests.uid('lesson1')), '42501', null, 'the list is for kids only');
select tests.clear_authentication();

select tests.authenticate_kid(tests.uid('kid1'));
delete from public.saved_lessons where lesson_id = tests.uid('lesson1');
select is((select count(*)::int from public.saved_lessons), 0, 'the kid takes it off the list');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select * from public.saved_lessons', '42501', null, 'signed out, nothing is read');
select tests.clear_authentication();

select * from finish();
rollback;
