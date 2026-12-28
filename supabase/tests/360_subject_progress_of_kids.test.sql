-- 13-P1 (28 December morning; docs/adr/0111, addendum): the website's parent pages read the subjects
-- of all the parent's kids through subject_progress_of_kids(), one call, where v_subject_progress
-- with a list of kids scanned profiles once per live lesson. First: every kind of caller gets the
-- rows the view gave before, from the function and from the view. Then: what one read costs, in rows
-- of profiles and attempts read, so a slow runner changes nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(32);

select tests.make_world();
create function pg_temp.id(k text) returns uuid language sql immutable as $$ select md5('360-' || k)::uuid $$;
grant execute on function pg_temp.id(text) to authenticated;

-- A parent without kids, beside parent1 (kid1, kid2) and parent2 (kid3). Subjects: two with 60 whole
-- lessons each in 6 chapters, one of them with an unfinished lesson, a draft and a recap; one with a
-- recap only (shown, nothing to complete); one unfinished, one without lessons, one unpublished.
select tests.create_user(pg_temp.id('alone'), 'parent');
insert into public.subjects (id, slug, title, position, published, school_year)
select pg_temp.id('s:' || t), 'of-kids-360-' || t, t, n, t <> 'off', 7
from unnest(array['one', 'two', 'recap', 'unfinished', 'bare', 'off']) with ordinality x(t, n);
insert into public.sections (id, subject_id, title, position, published)
select pg_temp.id('u:' || t || u), pg_temp.id('s:' || t), t || ' ' || u, u, true
from unnest(array['one', 'two', 'recap', 'unfinished', 'bare', 'off']) t, generate_series(1, 6) u;
insert into public.lessons (id, section_id, title, position, status)
select pg_temp.id('l:' || t || i), pg_temp.id('u:' || t || (1 + i % 6)), 'Lesson ' || i, i, 'published'
from unnest(array['one', 'two', 'off']) t, generate_series(1, 60) i;
select tests.complete_lessons(array(select pg_temp.id('l:' || t || i) from unnest(array['one', 'two', 'off']) t, generate_series(1, 60) i));
insert into public.lessons (id, section_id, title, position, status, kind, notes_md, lab_slug) values
  (pg_temp.id('l:draft'), pg_temp.id('u:one1'), 'Draft', 90, 'draft', 'lesson', 'Notes', 'y7-test-lab'),
  (pg_temp.id('l:soon'), pg_temp.id('u:one2'), 'Soon', 91, 'published', 'lesson', '', null),
  (pg_temp.id('l:recap1'), pg_temp.id('u:one3'), 'Recap: one', 92, 'published', 'recap', 'Notes', 'y7-test-lab'),
  (pg_temp.id('l:recap2'), pg_temp.id('u:recap1'), 'Recap: two', 1, 'published', 'recap', 'Notes', 'y7-test-lab'),
  (pg_temp.id('l:soon2'), pg_temp.id('u:unfinished1'), 'Soon too', 1, 'published', 'lesson', '', null);
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
select pg_temp.id('l:' || t), 'play-360-' || t, 300, 'ready' from unnest(array['recap1', 'recap2']) t;
insert into public.lesson_placements (lesson_id, section_id, position) values (pg_temp.id('l:one1'), pg_temp.id('u:one4'), 99);
insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts)
select pg_temp.id('e:' || t || u), 'exam', pg_temp.id('u:' || t || u), 'Exam', u <> 6, 2700, 2
from unnest(array['one', 'two', 'off']) t, generate_series(1, 6) u;
-- kid1 did much, kid2 a little, kid3 something else; one try is open and one ran out of time.
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at, updated_at)
select tests.uid(k), pg_temp.id('l:' || t || i), 290, 96, case when i % 3 <> 0 then now() end, now() - make_interval(hours => i)
from (values ('kid1', 'one', 40), ('kid1', 'two', 7), ('kid2', 'two', 5), ('kid3', 'one', 11), ('kid1', 'off', 9)) x(k, t, n),
  lateral generate_series(1, n) i;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select a.id, tests.uid(k), 'submitted', now() - make_interval(mins => n * 10), now() - make_interval(mins => n * 10 - 3), (n * 5) % 9, 8
from (values ('kid1', 'one', 1), ('kid1', 'one', 2), ('kid1', 'two', 3), ('kid2', 'one', 4), ('kid3', 'two', 5), ('kid1', 'off', 6)) x(k, t, n)
join public.sections s on s.subject_id = pg_temp.id('s:' || t)
join public.assessments a on a.section_id = s.id;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select a.id, tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '50 minutes', 1, 1
from public.assessments a where a.kind = 'quiz' and a.lesson_id in (select pg_temp.id('l:one' || i) from generate_series(1, 60) i);
insert into public.attempts (assessment_id, kid_id, status, started_at) values
  (pg_temp.id('e:two2'), tests.uid('kid2'), 'in_progress', now()), (pg_temp.id('e:two3'), tests.uid('kid2'), 'expired', now() - interval '1 day');
analyze public.lessons;
analyze public.sections;
analyze public.assessments;
analyze public.attempts;
analyze public.lesson_progress;
analyze public.profiles;

-- v_subject_progress as it was before 20261228080000, read as the caller.
create view pg_temp.before with (security_invoker = true) as
select k.id as kid_id, su.id as subject_id, su.slug as subject_slug, su.title as subject_title, su.position as subject_position,
  coalesce(lp.lessons_total, 0::bigint) as lessons_total, coalesce(lp.lessons_completed, 0::bigint) as lessons_completed,
  case when coalesce(lp.lessons_total, 0::bigint) = 0 then 0::numeric
    else round(100.0 * lp.lessons_completed::numeric / lp.lessons_total::numeric, 2) end as completed_pct,
  (select g.grade_pct from public.chapter_grades(array[k.id], su.id) g) as avg_best_exam_pct,
  lp.last_activity_at
from public.profiles k
cross join public.subjects su
left join (
  select v.kid_id, v.subject_id, count(v.lesson_id) as lessons_total, count(v.completed_at) as lessons_completed,
    max(v.last_activity_at) as last_activity_at
  from public.v_lesson_progress v where v.completable group by v.kid_id, v.subject_id
) lp on lp.kid_id = k.id and lp.subject_id = su.id
where k.role = 'kid' and su.published and exists (
  select 1 from public.lessons l join public.sections s on s.id = l.section_id
  where s.subject_id = su.id and s.published and l.status = 'published');
grant select on pg_temp.before to authenticated;

-- Everybody asks for all three kids, whoever they are: the policies decide what comes back.
create function pg_temp.asked() returns uuid[] language sql stable as $$ select array[tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')] $$;
create function pg_temp.same_as_before(p_who text) returns setof text language sql as $$
  select bag_eq('select t::text from public.subject_progress_of_kids(pg_temp.asked()) t',
    'select b::text from pg_temp.before b where b.kid_id = any (pg_temp.asked())', p_who || ' gets from the function what the view gave')
  union all
  select bag_eq('select v::text from public.v_subject_progress v', 'select b::text from pg_temp.before b', 'and from the view') $$;
create function pg_temp.kids_read() returns text[] language sql as $$
  select coalesce(array_agg(distinct k order by k), '{}') from unnest(array['kid1', 'kid2', 'kid3']) k
  join public.subject_progress_of_kids(pg_temp.asked()) t on t.kid_id = tests.uid(k) $$;

-- Who gets which rows -------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.kids_read(), array['kid1', 'kid2'], 'a parent of two gets both kids, and nothing for the kid of another family asked for with them');
select pg_temp.same_as_before('a parent of two');
select results_eq(
  format('select subject_title, lessons_total, lessons_completed, completed_pct, avg_best_exam_pct is not null
    from public.subject_progress_of_kids(array[%L]::uuid[]) where subject_slug like ''of-kids-360-%%'' order by subject_position', tests.uid('kid1')),
  $$ values ('one', 60::bigint, 27::bigint, 45.00, true), ('two', 60, 5, 8.33, true), ('recap', 0, 0, 0, false) $$,
  'the numbers: whole lessons count, once each; a draft, an unfinished one and a recap do not; a subject with nothing to show is not there');
select is((select count(*) from public.subject_progress_of_kids(array[tests.uid('kid1'), tests.uid('kid1'), null, gen_random_uuid()])),
  (select count(*) from public.subject_progress_of_kids(array[tests.uid('kid1')])), 'an id twice, none and an unknown one change nothing');
select is_empty('select 1 from public.subject_progress_of_kids(null)', 'no list gives no row');
select is_empty('select 1 from public.subject_progress_of_kids(''{}'')', 'nor does an empty one');
select is_empty(format('select 1 from public.subject_progress_of_kids(array[%L]::uuid[])', tests.uid('kid3')), 'nor another family''s kid alone');
select is_empty('select 1 from public.subject_progress_of_kids(array(select gen_random_uuid() from generate_series(1, 20000)))',
  'nor 20,000 made-up ids');

-- The website signs in again: the older session is replaced (docs/adr/0132).
do $$ begin
  perform tests.ensure_session(tests.uid('parent1'), md5('360-newer')::uuid);
  perform tests.ensure_verified(tests.uid('parent1'), md5('360-newer')::uuid);
end $$;
select is(pg_temp.kids_read(), '{}', 'a replaced parent session gets nothing');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(pg_temp.kids_read(), '{}', 'a weak parent session gets nothing');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent2'));
select is(pg_temp.kids_read(), array['kid3'], 'a parent of one gets that kid');
select pg_temp.same_as_before('a parent of one');
select tests.clear_authentication();
select tests.authenticate_as(pg_temp.id('alone'));
select is(pg_temp.kids_read(), '{}', 'a parent without kids gets nothing');
select pg_temp.same_as_before('a parent without kids');

select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.kids_read(), array['kid1'], 'a kid gets the own rows, not a sibling''s');
select pg_temp.same_as_before('a kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is(pg_temp.kids_read(), '{}', 'a kid session that is not the registered one gets nothing');

select tests.clear_authentication();
select tests.authenticate_as(tests.uid('teacher1'));
select pg_temp.same_as_before('a teacher');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.kids_read(), '{}', 'an editor gets no kid');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.kids_read(), array['kid1', 'kid2', 'kid3'], 'an admin gets every kid');
select pg_temp.same_as_before('an admin');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select * from public.subject_progress_of_kids(''{}'')', '42501', null, 'signed out, it cannot be called');
select tests.clear_authentication();

-- Unfinished lessons shown, as before docs/adr/0137.
select tests.show_unfinished_lessons();
select tests.authenticate_as(tests.uid('parent1'));
select pg_temp.same_as_before('with the switch off, a parent of two');
select tests.clear_authentication();
delete from public.app_settings where key = 'feature.complete_lessons_only';

-- What it costs -------------------------------------------------------------------------------------
-- 1,200 more kids in 400 more families, with five tries each.
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', pg_temp.id('parent' || p), 'authenticated', 'authenticated',
  'parent-360-' || p || '@test.invalid', jsonb_build_object('role', 'parent'), '{}'::jsonb, now(), now()
from generate_series(1, 400) p;
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', pg_temp.id('kid' || k), 'authenticated', 'authenticated',
  'kid-360-' || k || '@test.invalid',
  jsonb_build_object('role', 'kid', 'username', 'kid_360_' || k, 'parent_id', pg_temp.id('parent' || (1 + (k - 1) / 3))), '{}'::jsonb, now(), now()
from generate_series(1, 1200) k;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select pg_temp.id('e:one' || n), pg_temp.id('kid' || k), 'submitted', now() - make_interval(hours => n), now(), 5, 8
from generate_series(1, 1200) k, generate_series(1, 5) n;
analyze public.profiles;
analyze public.attempts;

-- Rows of a table that one read goes through, by the table's own counters, functions included.
create function pg_temp.rows_read(p_table regclass, p_query text) returns bigint language plpgsql as $$
declare
  v_before bigint;
begin
  select seq_tup_read + coalesce(idx_tup_fetch, 0) into v_before from pg_stat_xact_all_tables where relid = p_table;
  -- Every column, as the page reads them: a bare count lets the planner drop the joins.
  execute 'select count(q::text) from (' || p_query || ') q';
  return (select seq_tup_read + coalesce(idx_tup_fetch, 0) from pg_stat_xact_all_tables where relid = p_table) - v_before;
end $$;
create temp table cost as select null::text as what, null::bigint as n limit 0;
grant all on cost to authenticated;
select tests.authenticate_as(tests.uid('parent1'));
insert into cost
select w || ' ' || t, pg_temp.rows_read(('public.' || t)::regclass, format(q, tests.uid('kid1'), tests.uid('kid2')))
from (values ('now', 'select * from public.subject_progress_of_kids(array[%L, %L]::uuid[])'),
  ('before', 'select * from pg_temp.before where kid_id = any (array[%L, %L]::uuid[])')) x(w, q),
  unnest(array['profiles', 'attempts']) t;
select tests.clear_authentication();
select diag(string_agg(what || ': ' || n || ' rows', ', ' order by what)) from cost;
select cmp_ok((select n from cost where what = 'now profiles'), '<', 1200::bigint,
  'the subjects of two kids are read without going through the 1,600 profiles of the service even once');
select cmp_ok((select n from cost where what = 'now attempts'), '<', 1200::bigint, 'nor through the tries of other families');

select * from finish();
rollback;
