-- W66b (adr 0066): a year can hold more than one subject (Year 9: its own course and a bridging
-- course to Year 10). A kid of that year sees both; a kid of another year sees neither.
begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.make_world();

insert into public.subjects (id, slug, title, position, published, school_year) values
  ('30000000-0000-4000-8000-000000000091', 'mathematics-year-9', 'Mathematics', 3, true, 9),
  ('30000000-0000-4000-8000-000000000092', 'bridging-to-year-10', 'Bridging to Year 10', 4, true, 9);
insert into public.sections (id, subject_id, title, position, published) values
  ('30000000-0000-4000-8000-000000000093', '30000000-0000-4000-8000-000000000091', 'Number', 1, true),
  ('30000000-0000-4000-8000-000000000094', '30000000-0000-4000-8000-000000000092', 'Bridging number', 20, true);
insert into public.lessons (id, section_id, title, status) values
  ('30000000-0000-4000-8000-000000000095', '30000000-0000-4000-8000-000000000093', 'Year 9 lesson', 'published'),
  ('30000000-0000-4000-8000-000000000096', '30000000-0000-4000-8000-000000000094', 'Bridging lesson', 'published');

-- kid1 is moved to Year 9 (as update-kid does with the service role); kid2 stays in Year 7.
select tests.clear_authentication();
update public.profiles set school_year = 9 where id = tests.uid('kid1');

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.subjects where school_year = 9), 2::bigint,
  'a Year 9 kid reads both Year 9 subjects');
select is((select count(*) from public.lessons where id in (
    '30000000-0000-4000-8000-000000000095', '30000000-0000-4000-8000-000000000096')), 2::bigint,
  'a Year 9 kid reads the lessons of both courses');

select tests.authenticate_kid(tests.uid('kid2'));
select is((select count(*) from public.subjects where school_year = 9), 2::bigint,
  'W191: a Year 7 kid reads both Year 9 subjects');
select is((select count(*) from public.lessons where id in (
    '30000000-0000-4000-8000-000000000095', '30000000-0000-4000-8000-000000000096')), 2::bigint,
  'W191: a Year 7 kid reads the lessons of both Year 9 courses');

-- can_access_lesson() is for the functions (service role).
select tests.clear_authentication();
select ok(public.can_access_lesson(tests.uid('kid1'), '30000000-0000-4000-8000-000000000096'),
  'a Year 9 kid may open a bridging lesson');
select ok(public.can_access_lesson(tests.uid('kid2'), '30000000-0000-4000-8000-000000000096'),
  'W191: a Year 7 kid may open a bridging lesson');

select * from finish();
rollback;
