-- The kid's lesson list in one request (docs/adr/0153). The phone asked seven lists and a setting, each
-- with an exact count, which makes the Data API work each list out twice; the page then waited for the
-- slowest of them. This answers the same rows as one JSON object, each list once and whole: a single
-- value is never cut at max_rows (docs/adr/0079).
--
-- It adds no rule of its own. It runs as the caller, over the functions and tables the phone read
-- before, so the policies decide what comes back exactly as they did.
create function public.kid_outline(p_kid uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'subjects', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.subject_title, t.subject_id), '[]')
      from public.kid_subject_progress(p_kid) t),
    'sections', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_position, t.section_title, t.section_id), '[]')
      from public.kid_section_progress(p_kid) t),
    'lessons', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.section_position,
        t.lesson_position, t.lesson_title, t.lesson_id), '[]')
      from public.kid_lesson_progress(p_kid) t),
    'placements', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_id, t.position, t.lesson_id), '[]')
      from public.kid_lesson_placements(p_kid) t),
    'unit_tests', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.section_position,
        t.section_id, t.assessment_id), '[]')
      from public.kid_unit_test_progress(p_kid) t),
    'labs', (
      select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'lab_slug', l.lab_slug) order by l.id), '[]')
      from public.lessons l where l.lab_slug is not null),
    'covers', (
      select coalesce(jsonb_agg(jsonb_build_object('recap_id', c.recap_id, 'lesson_id', c.lesson_id)
        order by c.recap_id, c.lesson_id), '[]')
      from public.lesson_recap_covers c),
    'free_lessons', (
      select coalesce(jsonb_agg(l.id order by l.id), '[]') from public.lessons l where l.is_free),
    'free_period', (select s.value from public.app_settings s where s.key = 'free_period')
  )
$$;

comment on function public.kid_outline(uuid) is
  'What the phone''s lesson list of one kid is made of, in one answer: the rows of the kid_* progress functions, lab names, recap covers, free lessons and the free_period setting. RLS of the caller applies (docs/adr/0153).';

revoke all on function public.kid_outline(uuid) from public, anon;
grant execute on function public.kid_outline(uuid) to authenticated, service_role;
