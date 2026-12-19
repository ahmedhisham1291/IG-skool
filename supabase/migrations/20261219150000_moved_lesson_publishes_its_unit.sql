-- W181 follow-up (docs/adr/0108): a published lesson that the pipeline moves into a unit made for
-- it (a Learner 9 unit) left that unit unpublished, because publish_content_lesson published a
-- lesson's unit only when the lesson itself went from draft to published. Now a published lesson
-- publishes its own unit as it does the units it is placed in, never one that staff hid
-- (ever_published). The units that the move of 19 December left unpublished are published here
-- by the same rule: never published before, holding a published lesson the pipeline made.

create or replace function public.publish_content_lesson(p_lesson_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_source public.content_sources;
  v_status public.lesson_status;
  v_section uuid;
  v_subject uuid;
begin
  select l.status, l.section_id into v_status, v_section
  from public.lessons l where l.id = p_lesson_id for update;
  select s.* into v_source from public.content_sources s where s.lesson_id = p_lesson_id for update;
  if not found then
    raise exception 'content source not found' using errcode = 'P0002';
  end if;
  if v_source.pack_hash is null then
    raise exception 'the import of this lesson has not finished' using errcode = '55000';
  end if;

  if v_status = 'draft'
    and v_source.published_pack_hash is not null
    and v_source.published_pack_hash = v_source.pack_hash
    and v_source.published_video_hash is not distinct from v_source.video_hash then
    return 'kept_hidden';
  end if;

  if v_status = 'draft' then
    update public.lessons set status = 'published' where id = p_lesson_id;
    update public.assessments a set published = true
    where a.lesson_id = p_lesson_id and not a.published
      and exists (select 1 from public.assessment_questions aq where aq.assessment_id = a.id);
    select s.subject_id into v_subject from public.sections s where s.id = v_section;
    update public.sections set published = true
    where id = v_section and not published and not ever_published;
    update public.subjects set published = true
    where id = v_subject and not published and not ever_published;
  end if;

  -- W181: its own unit (also after a move into a new one) and the units it is also shown in
  -- follow a published lesson; never a unit staff hid (adr 0074).
  update public.sections s set published = true
  where (s.id = v_section
      or s.id in (select p.section_id from public.lesson_placements p where p.lesson_id = p_lesson_id))
    and not s.published and not s.ever_published
    and exists (select 1 from public.lessons l where l.id = p_lesson_id and l.status = 'published');

  update public.content_sources set
    published_pack_hash = pack_hash,
    published_video_hash = video_hash
  where source_key = v_source.source_key;
  return 'published';
end;
$$;


update public.sections s set published = true
where not s.published and not s.ever_published
  and exists (
    select 1 from public.lessons l
    join public.content_sources c on c.lesson_id = l.id
    where l.status = 'published'
      and (l.section_id = s.id
        or exists (select 1 from public.lesson_placements p where p.lesson_id = l.id and p.section_id = s.id))
  );
