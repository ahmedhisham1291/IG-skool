-- B-24 (docs/adr/0070, addendum): the database refuses an attempt past an exam's max_attempts. Two
-- starts at the same moment need two connections, which one pgTAP file has not; what each of them
-- meets after the lock is the count checked here.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts) values
  ('35700000-0000-4000-8000-000000000001', 'exam', tests.uid('section'), 'Chapter exam', true, 2700, 2);
create function pg_temp.start(p_kid text, p_assessment uuid default '35700000-0000-4000-8000-000000000001') returns text
language sql as $$ select format('insert into public.attempts (assessment_id, kid_id) values (%L, %L)', p_assessment, tests.uid(p_kid)) $$;
create function pg_temp.hand_in(p_status text default 'submitted') returns void language sql as $$
  update public.attempts set status = p_status::public.attempt_status, submitted_at = now()
  where assessment_id = '35700000-0000-4000-8000-000000000001' and status = 'in_progress' $$;

select lives_ok(pg_temp.start('kid1'), 'the first attempt starts');
select throws_ok(pg_temp.start('kid1'), '23505', null, 'a second beside it is the open one, as before');
select pg_temp.hand_in('expired');
select lives_ok(pg_temp.start('kid1'), 'the second starts once the first is closed');
select throws_ok(pg_temp.start('kid1'), '23505', null,
  'beside an open last attempt the open one is still what start-attempt gives back');
select pg_temp.hand_in();
select throws_ok(pg_temp.start('kid1'), 'IG005', 'no attempts left at this exam', 'the third is refused, an expired one counted');
select lives_ok(pg_temp.start('kid2'), 'another kid has attempts of their own');
update public.assessments set max_attempts = 3 where id = '35700000-0000-4000-8000-000000000001';
select lives_ok(pg_temp.start('kid1'), 'a higher limit opens one more');
select lives_ok($$ insert into public.attempts (assessment_id, kid_id, status, submitted_at)
  select tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now() from generate_series(1, 20) $$, 'a quiz has no limit');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(pg_temp.start('kid1'), '42501', null, 'a kid still inserts nothing directly');
select throws_ok('select public.check_exam_attempt_limit()', null, null, 'nor calls the check');
select tests.clear_authentication();

select * from finish();
rollback;
