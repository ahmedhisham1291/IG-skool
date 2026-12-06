-- A teacher with an aal2 session sees only the kids in their own classes.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();
select tests.authenticate_as(tests.uid('teacher1'));

select set_eq('select id from public.profiles', array[tests.uid('teacher1'), tests.uid('kid1')], 'teacher reads self and kids in their classes only');
select results_eq('select id from public.classes', array[tests.uid('class1')], 'teacher reads only their own classes');
select results_eq('select kid_id from public.class_members', array[tests.uid('kid1')], 'teacher reads only their own class members');
select results_eq('select kid_id from public.attempts', array[tests.uid('kid1')], 'teacher reads attempts of their kids only');
select results_eq('select kid_id from public.lesson_progress', array[tests.uid('kid1')], 'teacher reads progress of their kids only');
select set_eq('select id from public.attachments', array[tests.uid('att_lesson'), tests.uid('att_class1')], 'teacher reads lesson-wide and own-class attachments');
select is_empty('select 1 from public.question_keys', 'teacher reads no answer keys');

select lives_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, url) values (tests.uid('lesson1'), tests.uid('class1'), 'link', 'https://example.com/new') $$,
  'teacher can add an attachment for their own class'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, url) values (tests.uid('lesson1'), tests.uid('class2'), 'link', 'https://example.com/x') $$,
  '42501', null, 'teacher cannot add an attachment for another class'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, kid_id, kind, url) values (tests.uid('lesson1'), tests.uid('kid3'), 'link', 'https://example.com/x') $$,
  '42501', null, 'teacher cannot add an attachment for a kid outside their classes'
);
select throws_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid3')) $$,
  '42501', null, 'teacher cannot add kids to a class'
);
select throws_ok(
  $$ insert into public.lessons (section_id, title) values (tests.uid('section'), 'Nope') $$,
  '42501', null, 'teacher cannot create content'
);

select * from finish();
rollback;
