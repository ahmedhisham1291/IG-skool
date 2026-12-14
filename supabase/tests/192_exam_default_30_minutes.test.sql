-- W66a: the default exam time limit is 30 minutes and attempts stay 2. Exams that have their own
-- limit keep it.
begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.make_world();

select is(
  (select value from public.app_settings where key = 'exam.default_time_limit_s'),
  '1800'::jsonb, 'the default exam time limit setting is 30 minutes'
);
select is(
  (select value from public.app_settings where key = 'exam.default_max_attempts'),
  '2'::jsonb, 'the default attempts setting stays 2'
);

-- An exam with its own limit keeps it when it is saved again.
insert into public.assessments (id, kind, section_id, title, time_limit_s, max_attempts, published)
values ('10000000-0000-4000-8000-0000000066a1', 'exam', tests.uid('section'), 'Own limit', 1200, 2, false);
update public.assessments set title = 'Own limit, renamed' where id = '10000000-0000-4000-8000-0000000066a1';
select is(
  (select time_limit_s from public.assessments where id = '10000000-0000-4000-8000-0000000066a1'),
  1200, 'an exam with its own 20-minute limit keeps it'
);

-- A new exam without a limit takes 30 minutes.
insert into public.assessments (id, kind, section_id, title, published)
values ('10000000-0000-4000-8000-0000000066a2', 'exam', tests.uid('section'), 'No limit', false);
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments where id = '10000000-0000-4000-8000-0000000066a2' $$,
  $$ values (1800, 2) $$, 'a new exam without limits gets 30 minutes and 2 attempts'
);

-- Without the settings the trigger falls back to the same defaults.
delete from public.app_settings where key in ('exam.default_time_limit_s', 'exam.default_max_attempts');
insert into public.assessments (id, kind, section_id, title, published)
values ('10000000-0000-4000-8000-0000000066a3', 'exam', tests.uid('section'), 'Fallback', false);
select results_eq(
  $$ select time_limit_s, max_attempts from public.assessments where id = '10000000-0000-4000-8000-0000000066a3' $$,
  $$ values (1800, 2) $$, 'without the settings an exam still gets 30 minutes and 2 attempts'
);

-- A quiz gets no time limit.
insert into public.assessments (id, kind, section_id, title, published)
values ('10000000-0000-4000-8000-0000000066a4', 'quiz', tests.uid('section'), 'Quiz', false);
select is(
  (select time_limit_s from public.assessments where id = '10000000-0000-4000-8000-0000000066a4'),
  null, 'a quiz has no time limit'
);

select * from finish();
rollback;
