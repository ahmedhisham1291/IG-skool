-- W23 admin_question_misses(): the questions most often answered wrong, for admins only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select question_id, type, where_used, answers, wrong, wrong_pct from public.admin_question_misses() $$,
  $$ values ('20000000-0000-4000-8000-000000000007'::uuid, 'numeric', 'Live lesson (exam)', 2::bigint, 1::bigint, 50.0::numeric) $$,
  'an admin sees each missed question with its answers, misses and where it is used'
);
select is_empty(
  $$ select 1 from public.admin_question_misses() where question_id = '20000000-0000-4000-8000-000000000016' $$,
  'a question nobody missed is not listed'
);

select tests.clear_authentication();
update public.profiles set deactivated_at = now() where id = tests.uid('kid3');
select tests.authenticate_as(tests.uid('admin'));
select is_empty($$ select 1 from public.admin_question_misses() $$, 'answers of a deactivated kid do not count');
select is(
  (select count(*) from public.admin_question_misses(0)), 0::bigint, 'a limit below one still runs'
);

select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.admin_question_misses() $$, '42501', null, 'a weak admin session is refused');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_question_misses() $$, '42501', null, 'an editor is refused');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok($$ select * from public.admin_question_misses() $$, '42501', null, 'a teacher is refused');
select tests.authenticate_anon();
select throws_ok($$ select * from public.admin_question_misses() $$, '42501', null, 'anonymous callers are refused');

select * from finish();
rollback;
