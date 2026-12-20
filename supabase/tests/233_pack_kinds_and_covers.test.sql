-- W193 (adr 0112): a pack's kind and common mistakes reach the lesson on import and on sync, and
-- set_recap_covers() sets exactly the given covers, for the service role only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

select lives_ok($$ select public.import_lesson_pack_with_refs('20000000-0000-4000-8000-000000000002',
  '{"lesson": {"title": "Recap: factors", "kind": "recap", "mistakes": []}, "questions": []}'::jsonb) $$,
  'a recap pack imports');
select is((select kind from public.lessons where title = 'Recap: factors'), 'recap', 'as a recap item');
select lives_ok($$ select public.import_lesson_pack_with_refs('20000000-0000-4000-8000-000000000002',
  '{"lesson": {"title": "Multiples", "mistakes": [{"wrong_md": "a", "why_md": "b", "right_md": "c"}]}, "questions": []}'::jsonb) $$,
  'a lesson pack imports');
select is((select jsonb_array_length(mistakes) from public.lessons where title = 'Multiples'), 1,
  'with its common mistakes');
select lives_ok(format($$ select public.sync_lesson_pack(%L,
  '{"lesson": {"title": "Multiples"}, "questions": []}'::jsonb, '{}'::jsonb) $$,
  (select id from public.lessons where title = 'Multiples')), 'a sync without mistakes');
select is((select mistakes from public.lessons where title = 'Multiples'), '[]'::jsonb, 'clears them');

select is(public.set_recap_covers((select id from public.lessons where title = 'Recap: factors'),
  array[(select id from public.lessons where title = 'Multiples'), tests.uid('lesson1')]), 2,
  'set_recap_covers sets the given lessons');
select is(public.set_recap_covers((select id from public.lessons where title = 'Recap: factors'),
  array[tests.uid('lesson1')]), 1, 'and removes the ones not given');

select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.set_recap_covers(%L, '{}') $$,
  (select id from public.lessons where title = 'Recap: factors')), '42501', null,
  'only the service role may call it');

select tests.clear_authentication();
select throws_ok($$ update public.lessons set title = 'Factors again' where title = 'Recap: factors' $$,
  '23514', null, 'a recap item''s title starts with "Recap: "');

select * from finish();
rollback;
