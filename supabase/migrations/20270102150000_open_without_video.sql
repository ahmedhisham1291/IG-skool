-- A one-topic lesson opens without its video (docs/adr/0202): notes, a quiz and a lab are enough, and the
-- phone says that the video is coming. A recap item is a video, so it still needs one.

-- The one rule of adr 0137: what still keeps a lesson closed. A video is missing only from a recap item.
create or replace function public.lesson_missing_parts(p_lesson uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return (
    select array_remove(array[
      case when not l.has_video and l.kind = 'recap' then 'video' end,
      case when not l.has_notes then 'notes' end,
      case when not l.has_quiz then 'quiz' end,
      case when not l.has_lab then 'lab' end
    ], null)
    from public.v_lesson_state l
    where l.lesson_id = p_lesson
  );
end;
$$;
comment on function public.lesson_missing_parts(uuid) is
  'The one rule of a complete lesson (adr 0137, 0202): which of notes, quiz and lab it still needs. A recap item (lessons.kind) needs a video and no quiz. Null for an unknown lesson.';

-- Its set form; pgTAP 359 holds the two together.
create or replace function public.complete_lesson_ids()
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return array(
    select l.lesson_id from public.v_lesson_state l
    where l.in_use and (l.has_video or l.kind <> 'recap') and l.has_notes and l.has_quiz and l.has_lab
  );
end;
$$;

-- The lessons still listed as coming soon are the ones that set leaves out.
create or replace function public.coming_soon_lessons(p_kid uuid)
returns setof public.v_lesson_progress
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  if public.is_editor() or not public.complete_lessons_only() then
    return;
  end if;
  return query
    select p_kid, su.id, su.position, s.id, s.position, l.id, l.title, l.position,
      0::numeric(5,2), 0, 0, null::numeric, 0, null::integer, null::numeric,
      null::timestamptz, null::timestamptz, 'not_started'::text, l.kind, false
    from public.v_lesson_state v
    join public.lessons l on l.id = v.lesson_id
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    where v.published and v.in_use and v.kind = 'lesson'
      and not (v.lesson_id = any ((select public.complete_lesson_ids())::uuid[]));
end;
$$;
