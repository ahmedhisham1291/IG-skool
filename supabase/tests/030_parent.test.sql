-- A parent with an aal2 session sees only their own kids and their rows.
begin;
create extension if not exists pgtap with schema extensions;

select plan(17);

select tests.make_world();
select tests.authenticate_as(tests.uid('parent1'));

select set_eq('select id from public.profiles', array[tests.uid('parent1'), tests.uid('kid1'), tests.uid('kid2')], 'parent reads self and own kids only');
select results_eq('select kid_id from public.attempts', array[tests.uid('kid1')], 'parent reads only their kids'' attempts');
select results_eq('select attempt_id from public.attempt_answers', array[tests.uid('attempt1')], 'parent reads only their kids'' answers');
select results_eq('select kid_id from public.lesson_progress', array[tests.uid('kid1')], 'parent reads only their kids'' progress');
select results_eq('select kid_id from public.consents', array[tests.uid('kid1')], 'parent reads only their own consents');
select results_eq('select title from public.notifications', array['For parent1'], 'parent reads only their own notifications');
select results_eq('select token from public.push_tokens', array['token-parent1'], 'parent reads only their own push tokens');
select results_eq('select id from public.classes', array[tests.uid('class1')], 'parent reads only their kids'' classes');
select is_empty($$ select 1 from public.attachments where id = tests.uid('att_kid3') $$, 'parent does not read another family''s kid attachment');
select set_eq('select distinct kid_id from public.v_section_progress', array[tests.uid('kid1'), tests.uid('kid2')], 'parent reads section progress of their kids only');
select is_empty('select 1 from public.question_keys', 'parent reads no answer keys');
select is_empty('select 1 from public.audit_log', 'parent reads no audit log');

select isnt_empty(
  $$ update public.profiles set display_name = 'New name' where id = tests.uid('parent1') returning id $$,
  'parent can change their own display name'
);
select is_empty(
  $$ update public.profiles set display_name = 'X' where id = tests.uid('kid3') returning id $$,
  'parent cannot rename another family''s kid'
);
select throws_ok(
  $$ insert into public.consents (kid_id, text_version) values (tests.uid('kid2'), '2026-12-08') $$,
  '42501', null, 'parent cannot record a consent directly, only create-kid does'
);
select throws_ok(
  $$ insert into public.consents (kid_id, text_version) values (tests.uid('kid3'), 'v2') $$,
  '42501', null, 'parent cannot record consent for another family''s kid'
);
select throws_ok(
  $$ insert into public.push_tokens (user_id, token, platform) values (tests.uid('parent2'), 'stolen', 'ios') $$,
  '42501', null, 'parent cannot add a push token for another user'
);

select * from finish();
rollback;
