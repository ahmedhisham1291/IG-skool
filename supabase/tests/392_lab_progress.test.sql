-- W569 (docs/adr/0199): what a kid finished in a lab is kept, pays once, and is the family's alone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();
update public.lessons set lab_slug = 'y7-test-lab-two' where id = tests.uid('lesson2');

select tests.authenticate_kid(tests.uid('kid1'));
select lives_ok($$select public.save_lab_progress('y7-test-lab', 2, 4, '1010')$$, 'a kid keeps what they finished');
select results_eq(format('select lab_slug, done, total, tasks, finished_at is null from public.kid_labs(%L)', tests.uid('kid1')),
  $$values ('y7-test-lab'::text, 2, 4, '1010'::text, true)$$, 'and reads it back');
select lives_ok($$select public.save_lab_progress('y7-test-lab', 0, 4, '0000')$$, 'after Reset the lab begins again');
select results_eq(format('select done, tasks from public.kid_labs(%L)', tests.uid('kid1')), $$values (2, '0000'::text)$$, 'and the most they did stays');
select lives_ok($$select public.save_lab_progress('y7-test-lab', 4, 4, '1111')$$, 'every question');
select is((select finished_at is not null from public.kid_labs(tests.uid('kid1'))), true, 'the lab is finished');
select lives_ok($$select public.save_lab_progress('y7-test-lab', 4, 4, '1111')$$, 'a repeated call');
select tests.clear_authentication();
select results_eq(format('select points::int from public.point_events where kid_id = %L and kind = ''lab''', tests.uid('kid1')), 'select 10', 'pays 10 points, once');
select tests.authenticate_kid(tests.uid('kid1'));
select lives_ok($$select public.save_lab_progress('y7-test-lab', 1, 6, '100000')$$, 'the lab has other questions now');
select results_eq(format('select done, total, finished_at is not null from public.kid_labs(%L)', tests.uid('kid1')), 'values (1, 6, true)', 'they count from the beginning, and finished stays finished');

select throws_ok($$select public.save_lab_progress('y7-test-lab-two', 1, 4)$$, 'P0002', null, 'not the lab of a draft');
select throws_ok($$select public.save_lab_progress('y7-no-such-lab', 1, 4)$$, 'P0002', null, 'nor one that does not exist');
select throws_ok($$select public.save_lab_progress('y7-test-lab', 5, 4)$$, '22023', null, 'not more than there is');
select throws_ok($$select public.save_lab_progress('y7-test-lab', 1, 100000)$$, '22023', null, 'not an endless lab');
select throws_ok($$select public.save_lab_progress('y7-test-lab', 2, 4, '1000')$$, '22023', null, 'the questions must add up');
select throws_ok($$select public.save_lab_progress('y7-test-lab', 1, 4, '1<b>')$$, '22023', null, 'and are noughts and ones only');
select throws_ok(format('select public.save_lab_progress(%L, 1, 4)', repeat('y', 5000)), '22023', null, 'an oversized name');
select throws_ok('select * from public.lab_progress', '42501', null, 'the table itself is closed');
select throws_ok(format('insert into public.lab_progress (kid_id, lesson_id, done, total) values (%L, %L, 1, 1)', tests.uid('kid1'), tests.uid('lesson1')), '42501', null, 'also for writing');
select throws_ok(format('select * from public.kid_labs(%L)', tests.uid('kid2')), '42501', null, 'not a sibling''s');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::int from public.kid_labs(tests.uid('kid1'))), 1, 'the parent reads it');
select throws_ok(format('select * from public.kid_labs(%L)', tests.uid('kid3')), '42501', null, 'not for another family''s kid');
select throws_ok($$select public.save_lab_progress('y7-test-lab', 1, 4)$$, '42501', null, 'and does no lab for the kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok($$select public.save_lab_progress('y7-test-lab', 1, 4)$$, '42501', null, 'a kid session that is not the registered one keeps nothing');
select throws_ok(format('select * from public.kid_labs(%L)', tests.uid('kid1')), '42501', null, 'and reads nothing');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok($$select public.save_lab_progress('y7-test-lab', 1, 4)$$, '42501', null, 'nor does anyone signed out');
select tests.clear_authentication();

delete from public.profiles where id = tests.uid('kid1');
select is((select count(*)::int from public.lab_progress), 0, 'it goes with the kid');

select * from finish();
rollback;
