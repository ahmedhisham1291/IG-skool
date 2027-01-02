-- F-3 (27 December night; docs/adr/0137, addendum): the read policies ask three set functions once
-- per statement where they asked lesson_is_live(), section_is_live() and section_exam_is_live() per
-- row. The rule has two forms now, and this file keeps them one: over a catalogue with every case,
-- each set holds exactly the ids its per-id function says yes to, with the switch on and off, and
-- every kind of caller reads the rows the per-row policies gave. The end counts calls, as 354 does.
begin;
create extension if not exists pgtap with schema extensions;

select plan(53);

select tests.make_world();
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('359-' || k)::uuid $$;
grant execute on function pg_temp.id(text) to authenticated;

-- Chapters: whole (complete lessons, a recap, a draft, a withdrawn one), partly (one unfinished),
-- recap (recaps only), bare (nothing), hidden (unpublished), gone (in an unpublished subject),
-- placed (only placed lessons), placed_out (only a lesson whose own chapter is unpublished),
-- placed_bad (complete but for a placed unfinished one).
insert into public.subjects (id, slug, title, published, school_year) values
  (pg_temp.id('on'), 'sets-359-on', 'On', true, 7), (pg_temp.id('off'), 'sets-359-off', 'Off', false, 8);
insert into public.sections (id, subject_id, title, position, published)
select pg_temp.id(u), pg_temp.id(case when u = 'gone' then 'off' else 'on' end), u, n, u <> 'hidden'
from unnest(array['whole', 'partly', 'recap', 'bare', 'hidden', 'gone', 'placed', 'placed_out', 'placed_bad']) with ordinality x(u, n);
create temp table cases (tag text primary key, unit text, kind text, status public.lesson_status, lacks text);
grant select on cases to authenticated;
insert into cases values
  ('whole', 'whole', 'lesson', 'published', ''), ('whole_draft', 'whole', 'lesson', 'draft', ''),
  ('whole_recap', 'whole', 'recap', 'published', 'quiz'), ('whole_recap_no_lab', 'whole', 'recap', 'published', 'lab'),
  ('withdrawn', 'whole', 'lesson', 'draft', ''),
  ('partly', 'partly', 'lesson', 'published', ''),
  ('no_video', 'partly', 'lesson', 'published', 'video'), ('video_uploading', 'partly', 'lesson', 'published', 'ready'),
  ('video_empty', 'partly', 'lesson', 'published', 'length'), ('no_notes', 'partly', 'lesson', 'published', 'notes'),
  ('blank_notes', 'partly', 'lesson', 'published', 'words'), ('no_quiz', 'partly', 'lesson', 'published', 'quiz'),
  ('quiz_unpublished', 'partly', 'lesson', 'published', 'publishing'), ('quiz_empty', 'partly', 'lesson', 'published', 'questions'),
  ('no_lab', 'partly', 'lesson', 'published', 'lab'), ('coming_soon', 'partly', 'lesson', 'published', 'all'),
  ('recap_only', 'recap', 'recap', 'published', 'quiz'), ('recap_no_video', 'whole', 'recap', 'published', 'video'),
  ('hidden', 'hidden', 'lesson', 'published', ''), ('gone', 'gone', 'lesson', 'published', ''),
  ('placed_bad', 'placed_bad', 'lesson', 'published', '');
insert into public.lessons (id, section_id, title, position, status, kind, notes_md, lab_slug)
select pg_temp.id('l:' || tag), pg_temp.id(unit), case kind when 'recap' then 'Recap: ' else '' end || tag, row_number() over (order by tag), status, kind,
  case when lacks in ('notes', 'all') then '' when lacks = 'words' then E' \n\t ' else 'Notes' end,
  case when lacks not in ('lab', 'all') then 'y7-test-lab' end
from cases;
update public.lessons set withdrawn_on = current_date, withdrawn_reason = 'Merged into another lesson' where id = pg_temp.id('l:withdrawn');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
select pg_temp.id('l:' || tag), 'play-359-' || tag, case when lacks = 'length' then 0 else 300 end,
  case when lacks = 'ready' then 'uploading' else 'ready' end::public.video_status
from cases where lacks not in ('video', 'all');
insert into public.questions (id, type, stem_md, marks) values (pg_temp.id('question'), 'numeric', 'One', 1);
insert into public.assessments (id, kind, lesson_id, title, published)
select pg_temp.id('q:' || tag), 'quiz', pg_temp.id('l:' || tag), 'Quiz', lacks <> 'publishing'
from cases where lacks not in ('quiz', 'all') and kind = 'lesson';
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select pg_temp.id('q:' || tag), pg_temp.id('question'), 1, 1 from cases where lacks not in ('quiz', 'all', 'questions') and kind = 'lesson';
insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts)
select pg_temp.id('e:' || s.title), 'exam', s.id, 'Exam', true, 2700, 2
from public.sections s where s.subject_id in (pg_temp.id('on'), pg_temp.id('off'));
insert into public.lesson_placements (lesson_id, section_id, position) values
  (pg_temp.id('l:whole'), pg_temp.id('placed'), 1), (pg_temp.id('l:whole_recap'), pg_temp.id('placed'), 2),
  (pg_temp.id('l:hidden'), pg_temp.id('placed_out'), 1), (pg_temp.id('l:no_lab'), pg_temp.id('placed_bad'), 9);
analyze public.lessons;
analyze public.sections;
analyze public.assessments;

create function pg_temp.lesson_tags(p uuid[]) returns text[] language sql as $$
  select coalesce(array_agg(c.tag order by c.tag), '{}') from cases c where pg_temp.id('l:' || c.tag) = any (p) $$;
create function pg_temp.units(p uuid[]) returns text[] language sql as $$
  select coalesce(array_agg(s.title::text order by s.title), '{}') from public.sections s
  where s.id = any (p) and s.subject_id in (pg_temp.id('on'), pg_temp.id('off')) $$;
create function pg_temp.same_set(p_set text, p_table text, p_rule text, p_what text) returns text language sql as $$
  select set_eq(format('select unnest(public.%I())', p_set),
    format('select x.id from public.%I x where public.%I(x.id)', p_table, p_rule), p_what) $$;

-- The two forms agree -------------------------------------------------------------------------------
select pg_temp.same_set('complete_lesson_ids', 'lessons', 'lesson_is_complete', 'complete lessons: the set and the per-id answer');
select pg_temp.same_set('live_lesson_ids', 'lessons', 'lesson_is_live', 'live lessons: the set and the per-id answer');
select pg_temp.same_set('live_section_ids', 'sections', 'section_is_live', 'live chapters: the set and the per-id answer');
select pg_temp.same_set('live_exam_section_ids', 'sections', 'section_exam_is_live', 'chapters with a live exam: the set and the per-id answer');
-- And the answer is the rule of 0137, written out, so that both cannot drift together.
select is(pg_temp.lesson_tags(public.complete_lesson_ids()),
  array['gone', 'hidden', 'no_video', 'partly', 'placed_bad', 'recap_only', 'video_empty', 'video_uploading', 'whole', 'whole_recap'],
  'complete: every part but the video, a recap with a video and no quiz, whatever the chapter');
select is(pg_temp.lesson_tags(public.live_lesson_ids()),
  array['no_video', 'partly', 'placed_bad', 'recap_only', 'video_empty', 'video_uploading', 'whole', 'whole_recap'], 'live: complete, in a published chapter and subject');
select is(pg_temp.units(public.live_section_ids()),
  array['partly', 'placed', 'placed_bad', 'recap', 'whole'], 'a chapter is live with one live lesson, a placed one or a recap included');
select is(pg_temp.units(public.live_exam_section_ids()),
  array['placed', 'whole'], 'an exam is live when every published lesson of the chapter is complete, and there is one that is no recap');

-- Everybody reads what the per-row policies gave ----------------------------------------------------
-- The four policies as they were, asked per id, for the signed-in caller.
create function pg_temp.before(p_table text) returns setof uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.strong_session() then return; end if;
  if p_table = 'lessons' then
    return query select l.id from public.lessons l where public.is_editor() or public.lesson_is_live(l.id);
  elsif p_table = 'lesson_videos' then
    return query select v.lesson_id from public.lesson_videos v where public.is_editor() or public.lesson_is_live(v.lesson_id);
  elsif p_table = 'sections' then
    return query select s.id from public.sections s where public.is_editor() or public.section_is_live(s.id);
  elsif p_table = 'completable' then
    return query select l.id from public.lessons l
      where (public.is_editor() or public.lesson_is_live(l.id)) and l.kind = 'lesson'
        and (exists (select 1 from public.lesson_videos v where v.lesson_id = l.id and v.status = 'ready' and coalesce(v.duration_s, 0) > 0)
          or exists (select 1 from public.assessments a where a.lesson_id = l.id and a.kind = 'quiz' and a.published))
        and (not public.complete_lessons_only() or public.lesson_is_complete(l.id));
  else
    return query select a.id from public.assessments a
      where public.is_editor() or (a.published and (case
        when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
        when a.section_id is not null then public.section_exam_is_live(a.section_id)
        else true end or a.id = any (public.my_open_assessment_ids())));
  end if;
end $$;
grant execute on function pg_temp.before(text) to authenticated;
create function pg_temp.reads_as_before(p_who text) returns setof text language sql as $$
  select set_eq(q, format('select pg_temp.before(%L)', t), format('%s reads the %s the per-row rule gave', p_who, w))
  from (values
    ('select id from public.lessons', 'lessons', 'lessons'),
    ('select lesson_id from public.lesson_videos', 'lesson_videos', 'videos'),
    ('select id from public.sections', 'sections', 'chapters'),
    ('select id from public.assessments', 'assessments', 'quizzes and exams'),
    ('select lesson_id from public.v_completable_lessons', 'completable', 'completable lessons')) x(q, t, w) $$;

select tests.authenticate_kid(tests.uid('kid1'));
select pg_temp.reads_as_before('a kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select pg_temp.reads_as_before('a parent');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('editor'));
select pg_temp.reads_as_before('an editor');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select pg_temp.reads_as_before('an admin');

-- A session that is not strong gets nothing, from the tables or from the functions ------------------
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is_empty('select id from public.lessons union all select id from public.sections union all select id from public.assessments
  union all select lesson_id from public.lesson_videos', 'a weak session reads no content');
select is(public.live_lesson_ids() || public.live_section_ids() || public.live_exam_section_ids(), '{}'::uuid[],
  'and the set functions name nothing to it');
select throws_ok('select public.complete_lesson_ids()', '42501', null,
  'no client may ask for the complete lessons: they name some in unpublished chapters');
select throws_ok('select 1 from public.v_lesson_state', '42501', null, 'nor read the view under the rule');
-- What a kid may call names no more than the kid can read.
select tests.authenticate_kid(tests.uid('kid1'));
select set_eq('select unnest(public.live_lesson_ids())', 'select id from public.lessons', 'to a kid the live lessons are the lessons it reads');
select set_eq('select unnest(public.live_section_ids())', 'select id from public.sections', 'and the live chapters are the chapters it reads');
select is_empty('select unnest(public.live_exam_section_ids()) except select id from public.sections', 'and an exam names no chapter it cannot read');
select tests.clear_authentication();

-- The switch off: every published lesson, as in 0117 ------------------------------------------------
select tests.show_unfinished_lessons();
select pg_temp.same_set('complete_lesson_ids', 'lessons', 'lesson_is_complete', 'switch off, complete lessons: the same');
select pg_temp.same_set('live_lesson_ids', 'lessons', 'lesson_is_live', 'switch off, live lessons: the same');
select pg_temp.same_set('live_section_ids', 'sections', 'section_is_live', 'switch off, live chapters: the same');
select pg_temp.same_set('live_exam_section_ids', 'sections', 'section_exam_is_live', 'switch off, chapters with a live exam: the same');
select is(pg_temp.units(public.live_section_ids()),
  array['bare', 'partly', 'placed', 'placed_bad', 'placed_out', 'recap', 'whole'], 'every published chapter shows');
select tests.authenticate_kid(tests.uid('kid1'));
select pg_temp.reads_as_before('switch off, a kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select pg_temp.reads_as_before('switch off, an admin');
select tests.clear_authentication();
delete from public.app_settings where key = 'feature.complete_lessons_only';

-- What it costs -------------------------------------------------------------------------------------
-- lesson_missing_parts() is asked by name, so a wrapper can count it. The kid's chapters used to ask
-- it for each lesson of each table read.
create temporary sequence parts_calls;
grant usage, update, select on sequence parts_calls to authenticated;
alter function public.lesson_missing_parts(uuid) rename to counted_missing_parts;
create function public.lesson_missing_parts(p_lesson uuid) returns text[]
language plpgsql stable security definer set search_path = '' as $$
begin
  perform nextval('pg_temp.parts_calls');
  return public.counted_missing_parts(p_lesson);
end $$;
create function pg_temp.parts_calls(p_query text) returns bigint language plpgsql as $$
begin
  perform setval('pg_temp.parts_calls', 1, false);
  execute 'select count(q::text) from (' || p_query || ') q';
  return nextval('pg_temp.parts_calls') - 1;
end $$;
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.parts_calls('select id from public.lessons'), 0::bigint, 'the list of lessons asks no lesson one by one');
select is(pg_temp.parts_calls('select id from public.assessments'), 0::bigint, 'nor does the list of quizzes and exams');
select is(pg_temp.parts_calls(format('select * from public.kid_lesson_progress(%L)', tests.uid('kid1'))), 0::bigint,
  'nor do the lessons with their progress');

select * from finish();
rollback;
