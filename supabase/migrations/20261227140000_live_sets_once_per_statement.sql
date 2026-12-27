-- Review of 27 December night (F-3): "complete lessons only" (docs/adr/0137) was asked once per
-- row: the read policies called lesson_is_live(), section_is_live() and section_exam_is_live() for
-- every lesson, video, chapter and assessment, about 1,300 lookups in one read of the Learn page.
-- Three set functions answer for the whole catalogue once per statement. Who sees what is unchanged.

-- What the rule knows of one lesson, once: the per-id helpers and the set functions both read it.
-- A left join, so that a reader who asks for the parts only does not pay for the chapter.
create view public.v_lesson_state with (security_invoker = true) as
select l.id as lesson_id, l.section_id, l.kind,
  l.status = 'published' and s.published and su.published as published,
  l.status = 'published' and l.withdrawn_on is null as in_use,
  exists (
    select 1 from public.lesson_videos v
    where v.lesson_id = l.id and v.status = 'ready' and coalesce(v.duration_s, 0) > 0) as has_video,
  l.notes_md ~ '\S' as has_notes,
  l.kind = 'recap' or exists (
    select 1 from public.assessments a
    join public.assessment_questions aq on aq.assessment_id = a.id
    where a.lesson_id = l.id and a.kind = 'quiz' and a.published) as has_quiz,
  l.lab_slug is not null as has_lab
from public.lessons l
left join public.sections s on s.id = l.section_id
left join public.subjects su on su.id = s.subject_id;

comment on view public.v_lesson_state is 'What the rule of adr 0137 knows of each lesson: published in a published unit and subject, in use (published, not withdrawn), and which parts it has; a recap item needs no quiz. Read by the lesson_is_ helpers and the live_ set functions only: no role but the owner may select it.';
revoke all on public.v_lesson_state from public, anon, authenticated, service_role;

create or replace function public.lesson_is_published(p_lesson uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.v_lesson_state l where l.lesson_id = p_lesson and l.published);
end;
$$;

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
      case when not l.has_video then 'video' end,
      case when not l.has_notes then 'notes' end,
      case when not l.has_quiz then 'quiz' end,
      case when not l.has_lab then 'lab' end
    ], null)
    from public.v_lesson_state l
    where l.lesson_id = p_lesson
  );
end;
$$;

-- The set forms -----------------------------------------------------------------------------------

create function public.complete_lesson_ids()
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return array(
    select l.lesson_id from public.v_lesson_state l
    where l.in_use and l.has_video and l.has_notes and l.has_quiz and l.has_lab
  );
end;
$$;

comment on function public.complete_lesson_ids() is 'Every lesson lesson_is_complete() says yes to (adr 0137). For the other set functions: it also names lessons of unpublished units, so no client may call it.';
revoke all on function public.complete_lesson_ids() from public, anon, authenticated, service_role;

create function public.live_lesson_ids()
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
    select l.lesson_id from public.v_lesson_state l
    where l.published
      and (not (select public.complete_lessons_only())
        or l.lesson_id = any ((select public.complete_lesson_ids())::uuid[]))
  );
end;
$$;

comment on function public.live_lesson_ids() is 'Every lesson lesson_is_live() says yes to (adr 0137), for the read policies: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';

create function public.live_section_ids()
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
      ))
  );
end;
$$;

comment on function public.live_section_ids() is 'Every unit section_is_live() says yes to (adr 0137), for the read policy of sections: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';

create function public.live_exam_section_ids()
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

comment on function public.live_exam_section_ids() is 'Every unit section_exam_is_live() says yes to (adr 0137), for the read policy of assessments: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';

revoke all on function public.live_lesson_ids() from public, anon;
revoke all on function public.live_section_ids() from public, anon;
revoke all on function public.live_exam_section_ids() from public, anon;
grant execute on function public.live_lesson_ids() to authenticated, service_role;
grant execute on function public.live_section_ids() to authenticated, service_role;
grant execute on function public.live_exam_section_ids() to authenticated, service_role;

-- The readers -------------------------------------------------------------------------------------

alter policy "lessons: live or editor read" on public.lessons
  using ((select public.is_editor()) or id = any ((select public.live_lesson_ids())::uuid[]));

alter policy "lesson_videos: live or editor read" on public.lesson_videos
  using ((select public.is_editor()) or lesson_id = any ((select public.live_lesson_ids())::uuid[]));

alter policy "sections: live or editor read" on public.sections
  using ((select public.is_editor()) or id = any ((select public.live_section_ids())::uuid[]));

alter policy "assessments: published or editor read" on public.assessments
  using ((select public.is_editor()) or (published and (
    case
      when lesson_id is not null then lesson_id = any ((select public.live_lesson_ids())::uuid[])
      when section_id is not null then section_id = any ((select public.live_exam_section_ids())::uuid[])
      else true
    end
    or id = any ((select public.my_open_assessment_ids())::uuid[])
  )));

-- While the switch is on a live lesson is a complete one, so the middle term only saves asking
-- lesson_is_complete() about each of them: the answer is that function's for every caller.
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
      where a.lesson_id = l.id and a.kind = 'quiz' and a.published)
  )
  and (not (select public.complete_lessons_only())
    or l.id = any ((select public.live_lesson_ids())::uuid[])
    or public.lesson_is_complete(l.id));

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
      when a.lesson_id is not null then a.lesson_id = any ((select public.live_lesson_ids())::uuid[])
      when a.section_id is not null then a.section_id = any ((select public.live_exam_section_ids())::uuid[])
      else true
    end
  order by a.id
$$;
