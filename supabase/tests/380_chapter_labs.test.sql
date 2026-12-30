-- docs/adr/0157: the chapter lab holds every lab of its chapter, also those of published lessons that kids
-- do not see yet; never a draft, a withdrawn lesson, a recap item, or a chapter the reader does not see.
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

select tests.make_world();
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('380-' || k)::uuid $$;
grant execute on function pg_temp.id(text) to authenticated, anon;

-- open: one complete lesson makes the chapter live. shut: only an unfinished lesson. off: not published.
-- other: a second live chapter, where one unfinished lesson of the first is placed too.
insert into public.subjects (id, slug, title, published, school_year) values (pg_temp.id('s'), 'labs-380', 'Labs', true, 8);
insert into public.sections (id, subject_id, title, position, published)
select pg_temp.id(u), pg_temp.id('s'), u, n, u <> 'off'
from unnest(array['open', 'shut', 'off', 'other']) with ordinality x(u, n);
insert into public.lessons (id, section_id, title, position, status, kind, notes_md, lab_slug, withdrawn_on, withdrawn_reason)
select pg_temp.id('l:' || t), pg_temp.id(u), t, p, s::public.lesson_status, k, 'Notes', lab, gone, case when gone is null then null else 'Moved to another book' end
from (values
  ('whole', 'open', 1, 'published', 'lesson', 'y8-380-whole', null::date),
  ('no video', 'open', 2, 'published', 'lesson', 'y8-380-no-video', null),
  ('no lab', 'open', 3, 'published', 'lesson', null, null),
  ('draft', 'open', 4, 'draft', 'lesson', 'y8-380-draft', null),
  ('withdrawn', 'open', 5, 'draft', 'lesson', 'y8-380-withdrawn', current_date),
  ('Recap: all', 'open', 6, 'published', 'recap', 'y8-380-recap', null),
  ('alone', 'shut', 1, 'published', 'lesson', 'y8-380-alone', null),
  ('unpublished', 'off', 1, 'published', 'lesson', 'y8-380-unpublished', null),
  ('whole too', 'other', 1, 'published', 'lesson', 'y8-380-whole-too', null)
) v(t, u, p, s, k, lab, gone);
insert into public.lesson_placements (lesson_id, section_id, position) values (pg_temp.id('l:no video'), pg_temp.id('other'), 0);
insert into public.lesson_videos (lesson_id, status, duration_s, mux_playback_id)
select pg_temp.id('l:' || t), 'ready', 60, 'playback-380-' || t from unnest(array['whole', 'whole too']) t;
insert into public.assessments (id, kind, lesson_id, title, published)
select pg_temp.id('q:' || t), 'quiz', pg_temp.id('l:' || t), t, true from unnest(array['whole', 'whole too', 'no video']) t;
insert into public.questions (id, type, stem_md, marks) values (pg_temp.id('question'), 'numeric', '1 + 1', 1);
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select pg_temp.id('q:' || t), pg_temp.id('question'), 1, 1 from unnest(array['whole', 'whole too', 'no video']) t;

create function pg_temp.labs(u text) returns text language sql as $$
  select string_agg(title, ', ' order by lab_position) from public.chapter_labs() where section_id = pg_temp.id(u) $$;
grant execute on function pg_temp.labs(text) to authenticated, anon;

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.labs('open'), 'whole, no video', 'a kid gets the labs of the whole and of the unfinished lesson, in order');
select is(pg_temp.labs('other'), 'no video, whole too', 'and the lab of a lesson placed in a chapter, at its place there');
select is(pg_temp.labs('shut'), null, 'a chapter the kid does not see names no lab');
select is(pg_temp.labs('off'), null, 'nor does a chapter that is not published');
select is((select count(*)::int from public.lessons where id = pg_temp.id('l:no video')), 0, 'the unfinished lesson itself stays hidden');
select is(
  (select count(*)::int from jsonb_array_elements(public.kid_outline(tests.uid('kid1'))->'chapter_labs')),
  (select count(*)::int from public.chapter_labs()), 'the lesson list carries the same labs');
select is(
  (select array_agg(k order by k) from (select distinct jsonb_object_keys(x) k from jsonb_array_elements(public.kid_outline(tests.uid('kid1'))->'chapter_labs') x) y),
  array['lab_position', 'lab_slug', 'section_id', 'title'], 'with no lesson id');
select is(
  (select count(*)::int from jsonb_array_elements(public.kid_outline(tests.uid('kid1'))->'lessons') l where l->>'lesson_id' = pg_temp.id('l:no video')::text),
  0, 'and does not list the unfinished lesson');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is((select count(*)::int from public.chapter_labs()), 0, 'a kid session that is not the registered one gets nothing');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.labs('open'), 'whole, no video', 'a parent gets the same list');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*)::int from public.chapter_labs()), 0, 'a weak parent session gets nothing');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select * from public.chapter_labs()', '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

update public.app_settings set value = 'false' where key = 'feature.complete_lessons_only';
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.labs('shut'), 'alone', 'with every lesson shown, the unfinished chapter has its lab too');
select is(pg_temp.labs('open'), 'whole, no video', 'and a draft, a withdrawn lesson and a recap item are still not there');
select tests.clear_authentication();

select * from finish();
rollback;
