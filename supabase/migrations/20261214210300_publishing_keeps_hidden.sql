-- Review 14 Dec night (docs/adr/0074-hiding-is-remembered.md): what staff hide in the panel stays
-- hidden through publishing runs until its content changes (docs/CONTENT_PIPELINE.md, "Hide it
-- now"; adr 0057 and 0067).
--
-- 1. Unit tests: content_unit_tests.published_test_hash is the test_hash that was last live.
--    publish_unit_test() records it when it publishes, and keeps an unpublished test whose hash
--    is that one hidden. Hiding a unit test in the panel records its current hash.
-- 2. Lessons: setting a published lesson back to draft records its current pack and video hashes
--    as the published ones in content_sources, so publish_content_lesson() keeps it hidden also
--    when the pipeline never published it (published by hand, then hidden).
-- 3. Sections and subjects: ever_published is true once the row has been published (kept by a
--    trigger; the rows published today are backfilled). publish_content_lesson() publishes a
--    section or a subject only when it has never been published: one that staff hid stays hidden.
-- RLS and grants are unchanged.

-- 1. Unit tests -----------------------------------------------------------------------------------
alter table public.content_unit_tests
  add column published_test_hash text check (published_test_hash ~ '^[0-9a-f]{64}$');
comment on column public.content_unit_tests.published_test_hash is
  'test_hash when the unit test was last live (recorded when it is published or hidden). An unpublished test with this hash stays hidden.';

update public.content_unit_tests u set published_test_hash = u.test_hash
from public.assessments a
where a.id = u.assessment_id and a.published and u.test_hash is not null;

-- Answers the number of lessons still waiting, as before. 0 while the test stays unpublished:
-- staff hid it and its file has not changed since it was last live.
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
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null;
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

-- 2. Hiding records what was live -----------------------------------------------------------------
create function public.remember_hidden_content()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'lessons' then
    update public.content_sources s set
      published_pack_hash = s.pack_hash,
      published_video_hash = s.video_hash
    where s.lesson_id = new.id and s.pack_hash is not null;
  else
    update public.content_unit_tests u set published_test_hash = u.test_hash
    where u.assessment_id = new.id and u.test_hash is not null;
  end if;
  return null;
end;
$$;
comment on function public.remember_hidden_content() is
  'A lesson set back to draft or a unit test unpublished: its current content is recorded as the published one, so publishing runs keep it hidden until it changes (adr 0074).';
revoke all on function public.remember_hidden_content() from public, anon, authenticated;

create trigger lessons_remember_hidden after update of status on public.lessons
  for each row when (old.status = 'published' and new.status = 'draft')
  execute function public.remember_hidden_content();
create trigger assessments_remember_hidden after update of published on public.assessments
  for each row when (old.published and not new.published and new.lesson_id is null)
  execute function public.remember_hidden_content();

-- 3. Sections and subjects remember being published -------------------------------------------------
alter table public.subjects add column ever_published boolean not null default false;
alter table public.sections add column ever_published boolean not null default false;
comment on column public.subjects.ever_published is
  'True once the subject has been published. The publishing pipeline publishes only a subject that never was (adr 0074).';
comment on column public.sections.ever_published is
  'True once the section has been published. The publishing pipeline publishes only a section that never was (adr 0074).';

-- The backfill is not a content change: no audit entry and no new updated_at (the panel's save
-- versions) for it.
alter table public.subjects disable trigger subjects_audit, disable trigger subjects_updated_at;
alter table public.sections disable trigger sections_audit, disable trigger sections_updated_at;
update public.subjects set ever_published = true where published;
update public.sections set ever_published = true where published;
alter table public.subjects enable trigger subjects_audit, enable trigger subjects_updated_at;
alter table public.sections enable trigger sections_audit, enable trigger sections_updated_at;

-- Kept by the database alone: a client cannot set or clear it.
create function public.set_ever_published()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.ever_published := new.published or old.ever_published;
  else
    new.ever_published := new.published;
  end if;
  return new;
end;
$$;
revoke all on function public.set_ever_published() from public, anon, authenticated;
create trigger subjects_ever_published before insert or update on public.subjects
  for each row execute function public.set_ever_published();
create trigger sections_ever_published before insert or update on public.sections
  for each row execute function public.set_ever_published();

-- publish_content_lesson (20261214150000) with one change: the section and the subject are
-- published only when they never were.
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
