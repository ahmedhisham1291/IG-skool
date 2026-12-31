-- W497 (docs/adr/0182): unfinished lessons are listed as coming soon and stay closed.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('387-' || k)::uuid $$;
grant execute on function pg_temp.id(text) to authenticated, anon;

-- main: a finished lesson, one without a video, a draft, a withdrawn one and an unfinished recap.
-- other: only a placement of the unfinished lesson. drafts: a draft only. hidden: not published.
insert into public.subjects (id, slug, title, published, school_year) values
  (pg_temp.id('s'), 'soon-387', 'Soon', true, 8), (pg_temp.id('off'), 'soon-387-off', 'Off', false, 8);
insert into public.sections (id, subject_id, title, position, published)
select pg_temp.id(u), pg_temp.id(case u when 'gone' then 'off' else 's' end), u, n, u <> 'hidden'
from unnest(array['main', 'other', 'drafts', 'hidden', 'gone']) with ordinality x(u, n);
insert into public.lessons (id, section_id, title, position, status, kind, notes_md, lab_slug, withdrawn_on, withdrawn_reason)
select pg_temp.id('l:' || t), pg_temp.id(u), t, p, s::public.lesson_status, k, 'Private notes', 'y8-387-' || p, gone,
  case when gone is null then null else 'Moved' end
from (values
  ('whole', 'main', 1, 'published', 'lesson', null::date), ('soon', 'main', 2, 'published', 'lesson', null),
  ('draft', 'main', 3, 'draft', 'lesson', null), ('withdrawn', 'main', 4, 'draft', 'lesson', current_date),
  ('Recap: soon', 'main', 5, 'published', 'recap', null), ('only a draft', 'drafts', 1, 'draft', 'lesson', null),
  ('in hidden', 'hidden', 1, 'published', 'lesson', null), ('in gone', 'gone', 1, 'published', 'lesson', null)
) v(t, u, p, s, k, gone);
insert into public.lesson_placements (lesson_id, section_id, position) values (pg_temp.id('l:soon'), pg_temp.id('other'), 1);
insert into public.lesson_videos (lesson_id, status, duration_s, mux_playback_id) values (pg_temp.id('l:whole'), 'ready', 60, 'playback-387');
insert into public.assessments (id, kind, lesson_id, title, published)
select pg_temp.id('q:' || t), 'quiz', pg_temp.id('l:' || t), t, true from unnest(array['whole', 'soon']) t;
insert into public.questions (id, type, stem_md, marks) values (pg_temp.id('question'), 'numeric', '1 + 1', 1);
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select pg_temp.id('q:' || t), pg_temp.id('question'), 1, 1 from unnest(array['whole', 'soon']) t;

create function pg_temp.listed(p_kid uuid) returns text language sql as $$
  select string_agg(lesson_title || case when completable then '' else ' (soon)' end, ', ' order by lesson_position)
  from public.kid_lesson_progress(p_kid) where subject_id in (pg_temp.id('s'), pg_temp.id('off')) $$;
create function pg_temp.chapters(p_kid uuid) returns text language sql as $$
  select string_agg(section_title, ', ' order by section_position)
  from public.kid_section_progress(p_kid) where subject_id in (pg_temp.id('s'), pg_temp.id('off')) $$;
grant execute on function pg_temp.listed(uuid), pg_temp.chapters(uuid) to authenticated;

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.listed(tests.uid('kid1')), 'whole, soon (soon)', 'a kid gets the finished lesson and the one coming soon, no draft, withdrawn one or unfinished recap');
select is(pg_temp.chapters(tests.uid('kid1')), 'main, other', 'and every published chapter with a published lesson');
select is((select lessons_total::int from public.kid_section_progress(tests.uid('kid1')) where section_id = pg_temp.id('main')), 1, 'the unfinished lesson is not counted');
select is((select count(*)::int from public.kid_lesson_placements(tests.uid('kid1')) where lesson_id = pg_temp.id('l:soon')), 1, 'it is listed where it is placed');
select is((select count(*)::int from public.kid_lesson_progress(tests.uid('kid1'), pg_temp.id('off'))), 0, 'the filter by subject holds for both kinds');
select is((select count(*)::int from public.lessons where id = pg_temp.id('l:soon')), 0, 'the lesson itself is not readable: no notes');
select is((select count(*)::int from public.assessments where id = pg_temp.id('q:soon')), 0, 'nor its quiz');
select is((select to_jsonb(c) - array['kid_id', 'subject_id', 'subject_position', 'section_id', 'section_position', 'lesson_id', 'lesson_title', 'lesson_position', 'kind']
    from public.coming_soon_lessons(tests.uid('kid1')) c where c.lesson_id = pg_temp.id('l:soon')),
  '{"watched_pct": 0.00, "last_position_s": 0, "quiz_attempts_submitted": 0, "best_quiz_pct": null, "exam_attempts_used": 0, "exam_max_attempts": null, "best_exam_pct": null, "completed_at": null, "last_activity_at": null, "status": "not_started", "completable": false}'::jsonb,
  'its row says nothing but its title and place');
select throws_ok(format('select * from public.coming_soon_lessons(%L)', tests.uid('kid2')), '42501', null, 'not in the name of a sibling');
select throws_ok(format('select * from public.coming_soon_placements(%L)', tests.uid('kid3')), '42501', null, 'nor of another family''s kid');
select throws_ok(format('insert into public.saved_lessons (kid_id, lesson_id) values (%L, %L)', tests.uid('kid1'), pg_temp.id('l:soon')), '42501', null, 'it cannot be saved');
select tests.clear_authentication();
select ok(not public.can_access_lesson(tests.uid('kid1'), pg_temp.id('l:soon')), 'nor opened');
select ok(public.can_access_lesson(tests.uid('kid1'), pg_temp.id('l:whole')), 'as the finished one is');
select ok(not public.can_access_section(tests.uid('kid1'), pg_temp.id('main')), 'and the chapter exam stays closed');

select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.listed(tests.uid('kid1')), 'whole, soon (soon)', 'the parent gets the same lessons');
select is(pg_temp.chapters(tests.uid('kid1')), 'main, other', 'and chapters');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select is((select count(*)::int from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = pg_temp.id('l:soon')), 1, 'an admin, who may read the lesson, gets it once');
select is((select count(*)::int from public.kid_lesson_placements(tests.uid('kid1')) where lesson_id = pg_temp.id('l:soon')), 1, 'and its placement once');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok(format('select * from public.coming_soon_lessons(%L)', tests.uid('kid1')), '42501', null, 'a weak session gets nothing');
select is(public.listed_section_ids(), '{}'::uuid[], 'nor the chapters');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok(format('select * from public.coming_soon_lessons(%L)', tests.uid('kid1')), '42501', null, 'signed out, it cannot be called');
select throws_ok('select public.listed_section_ids()', '42501', null, 'nor this');
select tests.clear_authentication();

update public.app_settings set value = 'false' where key = 'feature.complete_lessons_only';
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::int from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = pg_temp.id('l:soon')), 1, 'with every lesson open, it is there once');
select is((select count(*)::int from public.coming_soon_lessons(tests.uid('kid1'))), 0, 'and nothing is only coming soon');
select tests.clear_authentication();
update public.app_settings set value = 'true' where key = 'feature.complete_lessons_only';

insert into public.lesson_videos (lesson_id, status, duration_s, mux_playback_id) values (pg_temp.id('l:soon'), 'ready', 60, 'playback-387-2');
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.listed(tests.uid('kid1')), 'whole, soon', 'with its last part it is a lesson like the others');
select is((select count(*)::int from public.kid_lesson_placements(tests.uid('kid1')) where lesson_id = pg_temp.id('l:soon')), 1, 'placed once');
select is((select lessons_total::int from public.kid_section_progress(tests.uid('kid1')) where section_id = pg_temp.id('main')), 2, 'and counted');
select tests.clear_authentication();

select * from finish();
rollback;
