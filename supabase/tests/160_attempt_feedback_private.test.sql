-- W32: clients read their answers' right or wrong, never the feedback code that hints at the key.
begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

select tests.make_world();

select tests.authenticate_kid(tests.uid('kid1'));
select results_eq('select attempt_id from public.attempt_answers', array[tests.uid('attempt1')], 'kid still reads their own answers');
select throws_ok('select feedback from public.attempt_answers', '42501', null, 'kid cannot read the feedback code');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok('select feedback from public.attempt_answers', '42501', null, 'parent cannot read the feedback code');
select lives_ok('select is_correct, marks_awarded from public.attempt_answers', 'parent reads right or wrong');

select tests.clear_authentication();
select ok(
  has_column_privilege('service_role', 'public.attempt_answers', 'feedback', 'select'),
  'the functions still read it'
);

select * from finish();
rollback;
