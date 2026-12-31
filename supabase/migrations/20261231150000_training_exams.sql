-- Training exams (W510, docs/adr/0183): a unit that holds one exam and no lessons, and the lesson
-- each question of such an exam teaches, so a kid's results lead to the lesson to study again.

alter table public.sections add column exams_only boolean not null default false;
comment on column public.sections.exams_only is
  'The unit holds an exam and no lessons (docs/adr/0183): it is shown, and its exam open, as soon as the exam is published. Its result is in no chapter grade.';

create table public.question_lessons (
  question_id uuid primary key references public.questions (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade
);
create index question_lessons_lesson_idx on public.question_lessons (lesson_id);
comment on table public.question_lessons is
  'The lesson that teaches an exam question (docs/adr/0183). Written by content-publish and read by get-attempt-review, both with the service role.';
alter table public.question_lessons enable row level security;
revoke all on public.question_lessons from public, anon, authenticated;
grant select, insert, update, delete on public.question_lessons to service_role;
create policy strong_session on public.question_lessons as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The units that hold a published exam only. ----------------------------------------------------------
create function public.exam_only_section_ids()
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.exams_only and s.published and su.published
      and exists (
        select 1 from public.assessments a
        where a.section_id = s.id and a.lesson_id is null and a.kind = 'exam' and a.published
      )
  );
end;
$$;
comment on function public.exam_only_section_ids() is
  'Every published unit that holds a published exam and no lessons (docs/adr/0183). Empty for a weak session.';
revoke all on function public.exam_only_section_ids() from public, anon;
grant execute on function public.exam_only_section_ids() to authenticated, service_role;

create or replace function public.section_is_live(section uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.section_is_published(section)
    and (not public.complete_lessons_only()
      or exists (select 1 from public.section_lesson_ids(section) as x(id) where public.lesson_is_live(x.id))
      or section = any (public.listed_section_ids())
      or section = any (public.exam_only_section_ids()));
end;
$$;

create or replace function public.live_section_ids()
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.published and su.published
      and (not (select public.complete_lessons_only()) or s.id in (
        select l.section_id from public.lessons l
        where l.id = any ((select public.live_lesson_ids())::uuid[])
        union all
        select lp.section_id from public.lesson_placements lp
        where lp.lesson_id = any ((select public.live_lesson_ids())::uuid[])
        union all
        select unnest((select public.listed_section_ids())::uuid[])
        union all
        select unnest((select public.exam_only_section_ids())::uuid[])
      ))
  );
end;
$$;

create or replace function public.section_exam_is_live(p_section uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.section_is_published(p_section)
    and (not public.complete_lessons_only()
      or exists (select 1 from public.sections s where s.id = p_section and s.exams_only)
      or coalesce((
        select bool_and(public.lesson_is_complete(x.id))
        from public.section_lesson_ids(p_section) as x(id)
        where (select l.kind from public.lessons l where l.id = x.id) <> 'recap'
          and public.lesson_is_published(x.id)
      ), false));
end;
$$;

create or replace function public.live_exam_section_ids()
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.published and su.published
      and (not (select public.complete_lessons_only()) or s.exams_only or s.id in (
        select shown.section_id
        from (
          select l.section_id, l.id as lesson_id from public.lessons l
          union all
          select lp.section_id, lp.lesson_id from public.lesson_placements lp
        ) shown
        join public.v_lesson_state l on l.lesson_id = shown.lesson_id
        where l.published and l.kind <> 'recap'
        group by shown.section_id
        having bool_and(l.lesson_id = any ((select public.complete_lesson_ids())::uuid[]))
      ))
  );
end;
$$;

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
        or v.section_id = any ((select public.listed_section_ids())::uuid[])
        or v.section_id = any ((select public.exam_only_section_ids())::uuid[])
      )
    order by v.section_position, v.section_title, v.section_id;
end;
$$;

-- The chapter grade is of chapters: a training exam is practice and counts in none.
create or replace function public.chapter_exam_bests(p_kids uuid[])
returns table (kid_id uuid, section_id uuid, best_pct numeric)
language sql
stable
set search_path = ''
as $$
  -- The one rule of the chapter grade: the best submitted attempt of a published section exam
  -- (not a lesson's, not a training exam's), per kid and section, as v_unit_test_progress.best_pct.
  -- Runs as the caller, so the policies decide. As in lesson_progress_of_kids() (adr 0111), each
  -- kid's attempts are read by key (attempts_kid_idx), so a parent's or a class's read never touches
  -- another family's attempts, whatever the statistics say. Then the exams these kids handed in are
  -- read once, by id: whether a chapter's exam is live (adr 0137) is asked for those only, not for
  -- the whole catalogue.
  with handed_in as materialized (
    select k.id as kid_id, b.assessment_id, b.best_pct
    from (select distinct u.id from unnest(p_kids) as u(id)) k
    cross join lateral (
      select t.assessment_id, max(round(100 * t.score / t.max_score, 2)) as best_pct
      from public.attempts t
      where t.kid_id = k.id
        and t.status = 'submitted' and t.score is not null and t.max_score > 0
      group by t.assessment_id
    ) b
  ),
  exams as materialized (
    select a.id, a.section_id
    from public.assessments a
    join public.sections s on s.id = a.section_id and not s.exams_only
    where a.id = any (array(select distinct h.assessment_id from handed_in h))
      and a.lesson_id is null and a.kind = 'exam' and a.published
      and (not (select public.complete_lessons_only()) or public.section_exam_is_live(a.section_id))
  )
  select h.kid_id, e.section_id, max(h.best_pct)
  from handed_in h
  join exams e on e.id = h.assessment_id
  group by h.kid_id, e.section_id
$$;

-- Publishing ------------------------------------------------------------------------------------------
create or replace function public.publish_unit_test(p_assessment_id uuid)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_section uuid;
  v_published boolean;
  v_alone boolean;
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
  if exists (select 1 from public.assessments a where a.id = p_assessment_id and a.withdrawn_on is not null) then
    return 0;
  end if;
  v_alone := (select s.exams_only from public.sections s where s.id = v_section);
  select count(*) filter (where l.status <> 'published')
    + case when count(*) = 0 and not v_alone then 1 else 0 end
  into v_waiting
  from public.lessons l
  where l.withdrawn_on is null and (l.section_id = v_section
    or l.id in (select p.lesson_id from public.lesson_placements p where p.section_id = v_section));
  if v_waiting = 0 then
    if not v_published and v_known.published_test_hash is not null
      and v_known.published_test_hash = v_known.test_hash then
      return 0;
    end if;
    -- No lesson publishes a unit of exams, so its exam does, the first time only: a unit that staff
    -- hid stays hidden (adr 0074).
    update public.sections set published = true
    where id = v_section and exams_only and not published and not ever_published;
    update public.assessments set published = true where id = p_assessment_id and not published;
    update public.content_unit_tests set published_test_hash = test_hash
    where assessment_id = p_assessment_id and test_hash is not null;
  end if;
  return v_waiting;
end;
$$;

create function public.set_unit_test_lessons(p_unit_key text, p_lessons jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_refs jsonb := (select u.question_refs from public.content_unit_tests u where u.unit_key = p_unit_key);
begin
  if v_refs is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  delete from public.question_lessons q
  where q.question_id in (select r.value::uuid from jsonb_each_text(v_refs) r);
  insert into public.question_lessons (question_id, lesson_id)
  select (v_refs ->> l.key)::uuid, l.value::uuid
  from jsonb_each_text(p_lessons) l
  where v_refs ? l.key;
end;
$$;
comment on function public.set_unit_test_lessons(text, jsonb) is
  'The lesson of each own question of a unit test, as {ref: lesson id}: replaces what was recorded (docs/adr/0183).';
revoke all on function public.set_unit_test_lessons(text, jsonb) from public, anon, authenticated;
grant execute on function public.set_unit_test_lessons(text, jsonb) to service_role;

create function public.lessons_of_questions(p_questions uuid[])
returns table (question_id uuid, lesson_id uuid, title text)
language sql
stable
set search_path = ''
as $$
  select q.question_id, l.id, l.title
  from public.question_lessons q
  join public.lessons l on l.id = q.lesson_id
  where q.question_id = any (p_questions) and public.lesson_is_live(l.id)
$$;
comment on function public.lessons_of_questions(uuid[]) is
  'The lesson that teaches each question, only where kids can see it now (docs/adr/0183).';
revoke all on function public.lessons_of_questions(uuid[]) from public, anon, authenticated;
grant execute on function public.lessons_of_questions(uuid[]) to service_role;
