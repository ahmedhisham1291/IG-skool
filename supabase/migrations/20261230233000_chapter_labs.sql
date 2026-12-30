-- The chapter lab holds every lab of its chapter (docs/adr/0157), also the labs of lessons that kids
-- do not see yet because their video, notes or quiz is missing (docs/adr/0137).
--
-- A lab is a page bundled with the app and says nothing secret, so this gives its slug and the title
-- of its lesson, and no lesson id: the lesson itself stays hidden. It names only labs of published
-- lessons that are in use (not a draft, not withdrawn), in chapters the reader sees.
create function public.chapter_labs()
returns table (section_id uuid, lab_position integer, title text, lab_slug text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not public.strong_session() then
    return;
  end if;
  return query
    with shown as (
      select l.section_id as unit, l.position as place, l.id
      from public.lessons l
      union all
      select p.section_id, p.position, p.lesson_id
      from public.lesson_placements p
    )
    select s.unit, min(s.place), l.title, l.lab_slug
    from shown s
    join public.lessons l on l.id = s.id
    join public.v_lesson_state v on v.lesson_id = l.id
    where v.published and v.in_use and v.has_lab and v.kind = 'lesson'
      and s.unit = any ((select public.live_section_ids())::uuid[])
    group by s.unit, l.id, l.title, l.lab_slug
    order by s.unit, min(s.place), l.title;
end;
$$;

comment on function public.chapter_labs() is
  'Every lab of each chapter the caller sees, in lesson order, with its lesson''s title and no lesson id: also labs of published lessons that are not complete yet. Drafts, withdrawn lessons and recap items are not in it (docs/adr/0157).';

revoke all on function public.chapter_labs() from public, anon;
grant execute on function public.chapter_labs() to authenticated, service_role;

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
    'free_period', (select s.value from public.app_settings s where s.key = 'free_period')
  )
$$;

comment on function public.kid_outline(uuid) is
  'What the phone''s lesson list of one kid is made of, in one answer: the rows of the kid_* progress functions, lab names, the labs of each chapter, recap covers, free lessons and the free_period setting. RLS of the caller applies; the chapter labs follow their own rule (docs/adr/0153, 0157).';
