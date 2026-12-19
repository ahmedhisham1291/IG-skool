-- W181 follow-up (docs/adr/0108): a published lesson moved into a unit that was never published
-- publishes that unit when it is published again; a unit staff hid stays hidden.
begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

select tests.make_world();

insert into public.sections (id, subject_id, title, position, published, book) values
  ('21700000-0000-4000-8000-000000000001', tests.uid('subject'), 'Shapes and measurements', 107, false, 'Learner 9'),
  ('21700000-0000-4000-8000-000000000002', tests.uid('subject'), 'Hidden by staff', 108, true, 'Learner 9');
update public.sections set published = false where id = '21700000-0000-4000-8000-000000000002';
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/08-shapes/8-3-moved', tests.uid('lesson1'), repeat('a', 64), null);

-- The pipeline moves the published lesson into the new unit, then publishes it.
update public.lessons set section_id = '21700000-0000-4000-8000-000000000001' where id = tests.uid('lesson1');
select is(public.publish_content_lesson(tests.uid('lesson1')), 'published', 'the moved lesson is published');
select ok((select published from public.sections where id = '21700000-0000-4000-8000-000000000001'),
  'and its new unit with it');

-- Moved into a unit that staff hid after it had been live: it stays hidden.
update public.lessons set section_id = '21700000-0000-4000-8000-000000000002' where id = tests.uid('lesson1');
update public.content_sources set pack_hash = repeat('b', 64) where lesson_id = tests.uid('lesson1');
select is(public.publish_content_lesson(tests.uid('lesson1')), 'published', 'published again');
select ok(not (select published from public.sections where id = '21700000-0000-4000-8000-000000000002'),
  'a unit staff hid stays hidden');

select * from finish();
rollback;
