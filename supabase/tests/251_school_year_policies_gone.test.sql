-- Review of 21 December, night: the restrictive `school_year` select policies are gone. They
-- passed the caller's own id to year_allows_*(), which is true for the caller since W191 (every
-- kid sees every book, docs/adr/0112), so they decided nothing and cost a lookup per row. The
-- functions stay for can_access_lesson() and can_access_section().
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

select is_empty(
  $$ select tablename::text from pg_policies where schemaname = 'public' and policyname = 'school_year' $$,
  'no policy named school_year is left in public'
);
select is_empty(
  $$ select tablename || ' ' || policyname from pg_policies
     where schemaname = 'public' and (qual ~ 'year_allows_' or with_check ~ 'year_allows_') $$,
  'no policy calls year_allows_*()'
);
select ok(
  to_regprocedure('public.year_allows_subject(uuid, uuid)') is not null
    and to_regprocedure('public.year_allows_section(uuid, uuid)') is not null
    and to_regprocedure('public.year_allows_lesson(uuid, uuid)') is not null,
  'the three year_allows_*() functions stay'
);
select ok(
  (select prosrc from pg_proc where oid = 'public.can_access_lesson(uuid, uuid)'::regprocedure) ~ 'lesson_open_to'
    and (select prosrc from pg_proc where oid = 'public.lesson_open_to(uuid, uuid, boolean)'::regprocedure) ~ 'year_allows_lesson'
    and (select prosrc from pg_proc where oid = 'public.can_access_section(uuid, uuid)'::regprocedure) ~ 'section_open_to'
    and (select prosrc from pg_proc where oid = 'public.section_open_to(uuid, uuid, boolean)'::regprocedure) ~ 'year_allows_section',
  'can_access_lesson() and can_access_section() still call them'
);

-- A Year 9 kid still reads the Year 7 subject's published content, and only that.
update public.profiles set school_year = 9 where id = tests.uid('kid1');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.subjects where id = tests.uid('subject')), 1,
  'a Year 9 kid reads the published Year 7 subject');
select is((select count(*)::integer from public.lessons where section_id = tests.uid('section')), 1,
  'and its published lesson, not the draft');
select is((select count(*)::integer from public.lesson_videos
  where lesson_id in (tests.uid('lesson1'), tests.uid('lesson2'))), 1,
  'and the video of the published lesson only');

-- A weak adult session still reads no content.
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*)::integer from public.lessons), 0, 'a weak adult session reads no lesson');

select * from finish();
rollback;
