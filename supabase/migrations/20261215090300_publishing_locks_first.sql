-- Review 15 Dec morning (A-21): the publishing functions take their locks in the order a hide in
-- the panel takes them, and read only under the lock.
-- A hide of a unit test (save_assessment, or an update of assessments.published) locks the
-- assessment, then its content_unit_tests row (trigger assessments_remember_hidden). A hide of a
-- lesson (the panel's lesson save) locks the lesson, then its content_sources row (trigger
-- lessons_remember_hidden). publish_unit_test read `published` without a lock and then locked
-- content_unit_tests; publish_content_lesson locked content_sources before the lesson. A hide in
-- between was lost (the unit test was published again), and a hide at the same moment could
-- deadlock (Postgres ended one side; nothing was half-written).
-- Both functions now lock the assessment or the lesson first, in the statement that reads it, so
-- a hide that is running is waited for and then read: a staff hide and a publish now take the
-- same order (the lesson or assessment row first). sync_unit_test() still locks
-- content_unit_tests before the assessment; that is fixed separately (review finding B-10).
-- Nothing else changes (adr 0074 kept: the published hashes, a hidden test or lesson stays
-- hidden). Grants are kept by create or replace.

-- publish_unit_test (20261214210300): the assessment is locked as it is read.
create or replace function public.publish_unit_test(p_assessment_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_section uuid;
  v_published boolean;
  v_known public.content_unit_tests;
  v_waiting integer;
begin
  select a.section_id, a.published into v_section, v_published from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null
  for update;
  if v_section is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  select u.* into v_known from public.content_unit_tests u
  where u.assessment_id = p_assessment_id for update;
  select count(*) filter (where l.status <> 'published') + case when count(*) = 0 then 1 else 0 end
  into v_waiting
  from public.lessons l where l.section_id = v_section;
  if v_waiting = 0 then
    if not v_published and v_known.published_test_hash is not null
      and v_known.published_test_hash = v_known.test_hash then
      return 0;
    end if;
    update public.assessments set published = true where id = p_assessment_id and not published;
    update public.content_unit_tests set published_test_hash = test_hash
    where assessment_id = p_assessment_id and test_hash is not null;
  end if;
  return v_waiting;
end;
$$;

-- publish_content_lesson (20261214210300): the lesson is locked before its content source.
create or replace function public.publish_content_lesson(p_lesson_id uuid)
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

  update public.content_sources set
    published_pack_hash = pack_hash,
    published_video_hash = video_hash
  where source_key = v_source.source_key;
  return 'published';
end;
$$;
