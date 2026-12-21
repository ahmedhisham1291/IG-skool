-- W208 (docs/adr/0118): the outline lists a unit only when it shows a live lesson.
--
-- kid_section_progress() is the outline query of the kid's Learn page, the parent's page of a
-- child and the teacher's page of a kid. It listed every published unit of a published subject,
-- so a unit whose lessons were all drafts (the early demo unit "Number" on the test project, its
-- lessons hidden by the owner on 16 Dec) was drawn as an empty chapter, and with no book it was
-- drawn under the subject's title "Mathematics". A unit is now listed when it shows at least one
-- live lesson: its own (lessons.section_id) or one placed in it (lesson_placements, docs/adr/0108),
-- with lesson_is_live() deciding as it does for the lesson itself. A coming-soon lesson and a recap
-- item are live lessons, so every chapter with something listed stays (docs/adr/0117).
-- Access is unchanged: the function still runs as the caller, behind assert_can_see_kid(), and
-- v_section_progress (counts, unit tests, the summaries) is not touched.

create or replace function public.kid_section_progress(p_kid uuid, p_subject uuid default null)
returns setof public.v_section_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_section_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
      and (
        exists (
          select 1 from public.lessons l
          where l.section_id = v.section_id and public.lesson_is_live(l.id)
        )
        or exists (
          select 1 from public.lesson_placements pl
          where pl.section_id = v.section_id and public.lesson_is_live(pl.lesson_id)
        )
      )
    order by v.section_position, v.section_title, v.section_id;
end;
$$;
