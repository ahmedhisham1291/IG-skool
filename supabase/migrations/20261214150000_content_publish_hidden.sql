-- Review 14 Dec (A-10): a lesson that staff set back to draft stays hidden, and a publish is one
-- transaction (docs/adr/0057-publishing-keeps-hidden-lessons-hidden.md).
--
-- 1. content_sources records the pack and video hashes the pipeline last published.
-- 2. publish_content_lesson does the whole publish in one transaction: a draft lesson whose
--    recorded hashes equal its current ones was hidden by somebody and is kept hidden; any other
--    draft lesson is published with its quiz and exam that have questions, its section and its
--    subject. A failure inside leaves nothing changed. Service role only.
-- 3. record_published_content_sources is the backfill: a source whose lesson is live today gets
--    its current hashes, so hiding it after this migration is respected.

alter table public.content_sources
  add column published_pack_hash text check (published_pack_hash ~ '^[0-9a-f]{64}$'),
  add column published_video_hash text check (published_video_hash ~ '^[0-9a-f]{64}$');
comment on column public.content_sources.published_pack_hash is
  'pack_hash when the pipeline last published the lesson (A-10). Null: never published by it.';
comment on column public.content_sources.published_video_hash is
  'video_hash when the pipeline last published the lesson (A-10).';

-- Answers 'published' or 'kept_hidden'. A lesson already published only has its hashes recorded,
-- so a quiz or exam an editor unpublished stays so.
create function public.publish_content_lesson(p_lesson_id uuid)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_source public.content_sources;
  v_status public.lesson_status;
  v_section uuid;
  v_subject uuid;
begin
  select s.* into v_source from public.content_sources s where s.lesson_id = p_lesson_id for update;
  if not found then
    raise exception 'content source not found' using errcode = 'P0002';
  end if;
  if v_source.pack_hash is null then
    raise exception 'the import of this lesson has not finished' using errcode = '55000';
  end if;
  select l.status, l.section_id into v_status, v_section
  from public.lessons l where l.id = p_lesson_id for update;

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
    update public.sections set published = true where id = v_section
    returning subject_id into v_subject;
    update public.subjects set published = true where id = v_subject;
  end if;

  update public.content_sources set
    published_pack_hash = pack_hash,
    published_video_hash = video_hash
  where source_key = v_source.source_key;
  return 'published';
end;
$$;

-- Records the current hashes of every source whose lesson is published and that has none yet.
-- Answers how many sources it recorded.
create function public.record_published_content_sources()
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.content_sources s set
    published_pack_hash = s.pack_hash,
    published_video_hash = s.video_hash
  from public.lessons l
  where l.id = s.lesson_id and l.status = 'published'
    and s.pack_hash is not null and s.published_pack_hash is null;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.publish_content_lesson(uuid) from public, anon, authenticated;
revoke all on function public.record_published_content_sources() from public, anon, authenticated;
grant execute on function public.publish_content_lesson(uuid) to service_role;
grant execute on function public.record_published_content_sources() to service_role;

select public.record_published_content_sources();
