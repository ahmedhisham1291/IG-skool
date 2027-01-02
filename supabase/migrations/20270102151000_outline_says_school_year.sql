-- The phone starts a kid in the book of their own year (docs/adr/0203): the lesson list says which it is.
-- The caller reads the kid's profile row under its own policies, as everything else here.
create or replace function public.kid_outline(p_kid uuid)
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
    'chapter_labs', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_id, t.lab_position, t.title), '[]')
      from public.chapter_labs() t),
    'covers', (
      select coalesce(jsonb_agg(jsonb_build_object('recap_id', c.recap_id, 'lesson_id', c.lesson_id)
        order by c.recap_id, c.lesson_id), '[]')
      from public.lesson_recap_covers c),
    'free_lessons', (
      select coalesce(jsonb_agg(l.id order by l.id), '[]') from public.lessons l where l.is_free),
    'free_period', (select s.value from public.app_settings s where s.key = 'free_period'),
    'school_year', (select p.school_year from public.profiles p where p.id = p_kid)
  )
$$;

comment on function public.kid_outline(uuid) is
  'What the phone''s lesson list of one kid is made of, in one answer: the rows of the kid_* progress functions, lab names, the labs of each chapter, recap covers, free lessons, the free_period setting and the school year of the kid. RLS of the caller applies; the chapter labs follow their own rule (docs/adr/0153, 0157, 0203).';
