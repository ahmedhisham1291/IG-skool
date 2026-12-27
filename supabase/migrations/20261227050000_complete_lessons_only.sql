-- W353 (docs/adr/0137): kids and parents see a lesson only when it has everything: a video, notes,
-- a quiz and a lab (a recap item never has a quiz). A chapter with no such lesson is not shown, and
-- a chapter's exam waits until every lesson of the chapter is complete. Nothing is unpublished or
-- deleted: progress, attempts and grades stay, and are shown again when the lesson is complete.
-- The switch `feature.complete_lessons_only` turns the rule off; a missing row reads as on.
insert into public.app_settings (key, value, is_public)
values ('feature.complete_lessons_only', 'true'::jsonb, true)
on conflict (key) do nothing;

-- The helpers asked once per row are PL/pgSQL: it keeps their plans for the session, where nested SQL
-- functions plan again at every call (adr 0117, addendum).
create function public.complete_lessons_only()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce(
    (select s.value <> 'false'::jsonb from public.app_settings s where s.key = 'feature.complete_lessons_only'),
    true);
end;
$$;
comment on function public.complete_lessons_only() is
  'Whether kids and parents see complete lessons only (adr 0137): app_settings feature.complete_lessons_only, on when missing.';

-- The one rule of a complete lesson: what is still missing, in the order the panel lists it.
-- A video without a duration cannot be watched to the end (save_watch), so it does not count.
create function public.lesson_missing_parts(p_lesson uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return (
    select array_remove(array[
      case when not exists (
        select 1 from public.lesson_videos v
        where v.lesson_id = l.id and v.status = 'ready' and coalesce(v.duration_s, 0) > 0) then 'video' end,
      case when l.notes_md !~ '\S' then 'notes' end,
      case when l.kind <> 'recap' and not exists (
        select 1 from public.assessments a
        join public.assessment_questions aq on aq.assessment_id = a.id
        where a.lesson_id = l.id and a.kind = 'quiz' and a.published) then 'quiz' end,
      case when l.lab_slug is null then 'lab' end
    ], null)
    from public.lessons l
    where l.id = p_lesson
  );
end;
$$;
comment on function public.lesson_missing_parts(uuid) is
  'The one rule of a complete lesson (adr 0137): which of video, notes, quiz and lab it still needs. A recap item (lessons.kind) needs no quiz. Null for an unknown lesson.';

create function public.lesson_is_complete(p_lesson uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (
    select 1 from public.lessons l
    where l.id = p_lesson and l.status = 'published' and l.withdrawn_on is null
  )
  and public.lesson_missing_parts(p_lesson) = '{}';
end;
$$;
comment on function public.lesson_is_complete(uuid) is
  'Published, not withdrawn and with nothing missing (lesson_missing_parts, adr 0137).';

-- What lesson_is_live() was before: published, in a published unit and subject.
create function public.lesson_is_published(p_lesson uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.lessons l
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    where l.id = p_lesson and l.status = 'published' and s.published and su.published
  );
end;
$$;

-- Every policy, view and function that lets a kid or a parent at a lesson asks this.
create or replace function public.lesson_is_live(lesson uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.lesson_is_published(lesson)
    and (not public.complete_lessons_only() or public.lesson_is_complete(lesson));
end;
$$;
comment on function public.lesson_is_live(uuid) is
  'Whether kids and parents may see the lesson: published in a published unit and subject, and complete while complete_lessons_only() (adr 0137).';

-- The lessons a unit shows: its own and the ones placed in it (adr 0108).
create function public.section_lesson_ids(p_section uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select l.id from public.lessons l where l.section_id = p_section
  union
  select lp.lesson_id from public.lesson_placements lp where lp.section_id = p_section
$$;

create function public.section_is_published(p_section uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.id = p_section and s.published and su.published
  );
end;
$$;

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
      or exists (select 1 from public.section_lesson_ids(section) as x(id) where public.lesson_is_live(x.id)));
end;
$$;
comment on function public.section_is_live(uuid) is
  'Whether kids and parents may see the unit: published in a published subject, with at least one live lesson while complete_lessons_only() (adr 0137).';

-- A unit's exam asks about the whole unit, so it is shown only when every published lesson of the
-- unit is complete (recap items do not count, and one lesson at least must). The lock of
-- adr 0067 and 0070, which waits for the kid, comes after this.
create function public.section_exam_is_live(p_section uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.section_is_published(p_section)
    and (not public.complete_lessons_only() or coalesce((
      select bool_and(public.lesson_is_complete(l.id))
      from public.section_lesson_ids(p_section) as x(id)
      join public.lessons l on l.id = x.id
      where l.kind <> 'recap' and public.lesson_is_published(l.id)
    ), false));
end;
$$;
comment on function public.section_exam_is_live(uuid) is
  'Whether kids and parents may see the unit''s exam: every published lesson of the unit is complete while complete_lessons_only() (adr 0137).';

alter policy "assessments: published or editor read" on public.assessments
  using (
    (select public.is_editor())
    or (published and case
      when lesson_id is not null then (select public.lesson_is_live(lesson_id))
      when section_id is not null then (select public.section_exam_is_live(section_id))
      else true
    end)
  );

-- Access of one user. Who the user is and what they paid for is written once, for the check that
-- opens content and for the one that lets an open attempt end.
create function public.lesson_open_to("user" uuid, lesson uuid, shown boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = lesson_open_to."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          lesson_open_to.shown
          and public.year_allows_lesson(lesson_open_to."user", lesson_open_to.lesson)
          and (public.content_open_for(lesson_open_to."user")
            or exists (select 1 from public.lessons f where f.id = lesson_open_to.lesson and f.is_free))
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = lesson_open_to.lesson)
$$;

create function public.section_open_to("user" uuid, section uuid, shown boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = section_open_to."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          section_open_to.shown
          and public.year_allows_section(section_open_to."user", section_open_to.section)
          and (public.content_open_for(section_open_to."user")
            or public.section_is_free(section_open_to.section))
        )
      )
  )
  and exists (select 1 from public.sections s where s.id = section_open_to.section)
$$;

create or replace function public.can_access_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.lesson_open_to(can_access_lesson."user", can_access_lesson.lesson,
    public.lesson_is_live(can_access_lesson.lesson))
$$;

-- A unit is opened for its exam only (start-attempt), so this asks the exam's rule.
create or replace function public.can_access_section("user" uuid, section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.section_open_to(can_access_section."user", can_access_section.section,
    public.section_exam_is_live(can_access_section.section))
$$;

-- An attempt the kid began may be finished after its lesson or chapter became incomplete: only the
-- completeness is let go. A draft or withdrawn lesson, a retired quiz and ended access still stop it.
create function public.can_finish_attempt("user" uuid, attempt uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when a.lesson_id is not null then
        public.lesson_open_to(t.kid_id, a.lesson_id, public.lesson_is_published(a.lesson_id))
      when a.section_id is not null then
        public.section_open_to(t.kid_id, a.section_id, public.section_is_published(a.section_id))
      else false
    end
    from public.attempts t
    join public.assessments a on a.id = t.assessment_id and a.published
    where t.id = can_finish_attempt.attempt and t.kid_id = can_finish_attempt."user"
  ), false)
$$;
comment on function public.can_finish_attempt(uuid, uuid) is
  'Whether the kid may go on with this attempt of theirs: can_access_lesson/section without the completeness of the lesson (adr 0137).';

-- A lesson nobody can open is in no total, for whoever counts (an admin, the weekly report).
create or replace view public.v_completable_lessons with (security_invoker = true) as
  select l.id as lesson_id
  from public.lessons l
  where l.kind = 'lesson'
    and (
      exists (
        select 1 from public.lesson_videos v
        where v.lesson_id = l.id and v.status = 'ready' and coalesce(v.duration_s, 0) > 0)
      or exists (
        select 1 from public.assessments a
        where a.lesson_id = l.id and a.kind = 'quiz' and a.published))
    and (not (select public.complete_lessons_only()) or public.lesson_is_complete(l.id));
comment on view public.v_completable_lessons is
  'The one rule of a completable lesson (adr 0112, 0117): the ids of the one-topic lessons with a ready video or a published quiz, the parts completion needs (completeIfDone); while complete_lessons_only(), of the complete lessons only (adr 0137). Security invoker: the caller''s RLS applies. lesson_completable() and the progress views read it.';

-- The grade of a chapter whose exam is hidden is left out for every reader, as the policies leave it
-- out for the kid and the parent.
create or replace function public.chapter_exam_bests(p_kids uuid[])
returns table (kid_id uuid, section_id uuid, best_pct numeric)
language sql
stable
set search_path = ''
as $$
  -- The one rule of the chapter grade: the best submitted attempt of a published section exam
  -- (not a lesson's), per kid and section, as v_unit_test_progress.best_pct. Runs as the caller, so
  -- the policies decide. As in lesson_progress_of_kids() (adr 0111), the exams are read once and
  -- each kid's attempts by key (attempts_kid_idx), so a parent's or a class's read never touches
  -- another family's attempts, whatever the statistics say.
  with exams as materialized (
    select a.id, a.section_id
    from public.assessments a
    where a.section_id is not null and a.lesson_id is null and a.kind = 'exam' and a.published
      and (not (select public.complete_lessons_only()) or public.section_exam_is_live(a.section_id))
  )
  select k.id, b.section_id, b.best_pct
  from (select distinct u.id from unnest(p_kids) as u(id)) k
  cross join lateral (
    select e.section_id, max(round(100 * t.score / t.max_score, 2)) as best_pct
    from public.attempts t
    join exams e on e.id = t.assessment_id
    where t.kid_id = k.id
      and t.status = 'submitted' and t.score is not null and t.max_score > 0
    group by e.section_id
  ) b
$$;

-- The fresh-question note follows the exam it is about.
create or replace function public.fresh_question_assessments()
returns table (assessment_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with slots as (
    select aq.assessment_id, aq.slot, count(*) as size
    from public.assessment_questions aq
    group by aq.assessment_id, aq.slot
  ),
  fresh as (
    select s.assessment_id
    from slots s
    group by s.assessment_id
    having bool_and(s.slot is not null and s.size >= 2)
  )
  select a.id
  from public.assessments a
  join fresh f on f.assessment_id = a.id
  where public.strong_session()
    and a.published
    and case
      when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
      when a.section_id is not null then public.section_exam_is_live(a.section_id)
      else true
    end
  order by a.id
$$;

-- Notifications that lead to a lesson nobody can open are left out of the list and its number.
create or replace function public.withdrawn_lesson_ids()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select array(select l.id::text from public.lessons l
    where public.strong_session()
      and (l.withdrawn_on is not null
        or (l.status = 'published' and (select public.complete_lessons_only())
          and not public.lesson_is_complete(l.id))))
$$;
comment on function public.withdrawn_lesson_ids() is
  'Lessons whose notifications are left out: withdrawn (adr 0129), or published but not complete while complete_lessons_only() (adr 0137).';

-- The panel's content list: why a lesson is hidden from kids. Computed field lessons.missing_parts.
create function public.missing_parts(l public.lessons)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.strong_session() and public.is_editor() and public.complete_lessons_only()
    then public.lesson_missing_parts(l.id) end
$$;
comment on function public.missing_parts(public.lessons) is
  'Computed field lessons.missing_parts for editors and admins: what hides the lesson from kids (lesson_missing_parts); null for everyone else and while complete_lessons_only() is off.';

revoke all on function public.complete_lessons_only() from public, anon;
revoke all on function public.lesson_is_complete(uuid) from public, anon;
revoke all on function public.section_exam_is_live(uuid) from public, anon;
revoke all on function public.missing_parts(public.lessons) from public, anon;
grant execute on function public.complete_lessons_only() to authenticated, service_role;
grant execute on function public.lesson_is_complete(uuid) to authenticated, service_role;
grant execute on function public.section_exam_is_live(uuid) to authenticated, service_role;
grant execute on function public.missing_parts(public.lessons) to authenticated, service_role;

revoke all on function public.lesson_missing_parts(uuid) from public, anon, authenticated;
revoke all on function public.lesson_is_published(uuid) from public, anon, authenticated;
revoke all on function public.section_is_published(uuid) from public, anon, authenticated;
revoke all on function public.section_lesson_ids(uuid) from public, anon, authenticated;
revoke all on function public.lesson_open_to(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.section_open_to(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.can_finish_attempt(uuid, uuid) from public, anon, authenticated;
grant execute on function public.lesson_missing_parts(uuid) to service_role;
grant execute on function public.lesson_is_published(uuid) to service_role;
grant execute on function public.section_is_published(uuid) to service_role;
grant execute on function public.section_lesson_ids(uuid) to service_role;
grant execute on function public.lesson_open_to(uuid, uuid, boolean) to service_role;
grant execute on function public.section_open_to(uuid, uuid, boolean) to service_role;
grant execute on function public.can_finish_attempt(uuid, uuid) to service_role;
