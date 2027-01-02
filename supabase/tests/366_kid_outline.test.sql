-- W434 (docs/adr/0153): kid_outline() answers in one value what the phone read in eight requests. Every
-- kind of caller gets the rows of the functions behind it, and nobody gets more.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();

-- The same rows, asked one list at a time, as the caller.
create function pg_temp.same_rows(p_kid uuid, p_who text) returns setof text language sql as $$
  select is(jsonb_array_length(o->'lessons'), (select count(*)::int from public.kid_lesson_progress(p_kid)), p_who || ': the lessons') from public.kid_outline(p_kid) o
  union all select is(o->'lessons', (select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.section_position, t.lesson_position, t.lesson_title, t.lesson_id), '[]') from public.kid_lesson_progress(p_kid) t), 'whole and in order') from public.kid_outline(p_kid) o
  union all select is(jsonb_array_length(o->'sections'), (select count(*)::int from public.kid_section_progress(p_kid)), 'the chapters') from public.kid_outline(p_kid) o
  union all select is(jsonb_array_length(o->'subjects'), (select count(*)::int from public.kid_subject_progress(p_kid)), 'the subjects') from public.kid_outline(p_kid) o
  union all select is(jsonb_array_length(o->'labs'), (select count(*)::int from public.lessons where lab_slug is not null), 'the labs of the lessons the caller may read') from public.kid_outline(p_kid) o $$;

select tests.authenticate_kid(tests.uid('kid1'));
select ok((select count(*) from public.kid_lesson_progress(tests.uid('kid1'))) > 0, 'the kid has lessons to list');
select pg_temp.same_rows(tests.uid('kid1'), 'a kid');
select is(public.kid_outline(tests.uid('kid1'))->'free_period', (select value from public.app_settings where key = 'free_period'), 'and the free period as it is set');
select is(public.kid_outline(tests.uid('kid1'))->'school_year', (select to_jsonb(school_year) from public.profiles where id = tests.uid('kid1')), 'and the year of the kid (docs/adr/0203)');
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid2')), '42501', null, 'a sibling is refused');
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid3')), '42501', null, 'and a kid of another family');
select throws_ok('select public.kid_outline(null)', '42501', null, 'and no kid at all');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid1')), '42501', null, 'a kid session that is not the registered one is refused');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select pg_temp.same_rows(tests.uid('kid1'), 'the parent');
select isnt(public.kid_outline(tests.uid('kid1'))->>'school_year', null, 'the parent reads the year too');
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid3')), '42501', null, 'not for another family''s kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid1')), '42501', null, 'a weak parent session is refused');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid1')), '42501', null, 'an editor sees no kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select pg_temp.same_rows(tests.uid('kid1'), 'an admin');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok(format('select public.kid_outline(%L)', tests.uid('kid1')), '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

select * from finish();
rollback;
