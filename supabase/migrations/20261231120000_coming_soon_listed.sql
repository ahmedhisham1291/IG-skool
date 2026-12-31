-- Every chapter and lesson is listed again, the unfinished ones as coming soon (docs/adr/0182). They stay as
-- closed as docs/adr/0137 made them: this lists a title and a place, and no policy opens anything more.

-- The published chapters that hold a published one-topic lesson, their own or a placed one. In place
-- of lab_section_ids(), whose chapters are all among them.
create function public.listed_section_ids()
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
      and s.id in (
        select shown.section_id
        from (
          select l.section_id, l.id as lesson_id from public.lessons l
          union all
          select lp.section_id, lp.lesson_id from public.lesson_placements lp
        ) shown
        join public.v_lesson_state v on v.lesson_id = shown.lesson_id
        where v.published and v.in_use and v.kind = 'lesson'
      )
  );
end;
$$;
comment on function public.listed_section_ids() is
  'Every published unit with a published one-topic lesson in use, finished or not: it is shown (adr 0182). Nothing for a signed-in caller whose session is not strong.';
revoke all on function public.listed_section_ids() from public, anon;
grant execute on function public.listed_section_ids() to authenticated, service_role;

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
      or section = any (public.listed_section_ids()));
end;
$$;
comment on function public.section_is_live(uuid) is
  'Whether kids and parents may see the unit: published in a published subject, with a live lesson (adr 0137) or a one-topic lesson that is coming soon (adr 0182) while complete_lessons_only().';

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
      )
    order by v.section_position, v.section_title, v.section_id;
end;
$$;

drop function public.lab_section_ids();

-- The lessons the caller may not open because a part is missing: a title and a place, as a progress row
-- with nothing done. Editors and admins read them as they are, and so does everyone with the switch off.
create function public.coming_soon_lessons(p_kid uuid)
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
      and not (v.has_video and v.has_notes and v.has_quiz and v.has_lab);
end;
$$;
comment on function public.coming_soon_lessons(uuid) is
  'The published lessons that wait for a part, for the lists of a kid and their parent (adr 0182): title and place only. The lesson itself stays closed (adr 0137).';
revoke all on function public.coming_soon_lessons(uuid) from public, anon;
grant execute on function public.coming_soon_lessons(uuid) to authenticated, service_role;

create or replace function public.kid_lesson_progress(p_kid uuid, p_subject uuid default null)
returns setof public.v_lesson_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select x.* from (
      select v.* from public.v_lesson_progress v where v.kid_id = p_kid
      union all
      select c.* from public.coming_soon_lessons(p_kid) c
    ) x
    where p_subject is null or x.subject_id = p_subject
    order by x.subject_position, x.section_position, x.lesson_position, x.lesson_title, x.lesson_id;
end;
$$;

-- Where those lessons are also shown (docs/adr/0108).
create function public.coming_soon_placements(p_kid uuid)
returns table (lesson_id uuid, section_id uuid, "position" integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return query
    select p.lesson_id, p.section_id, p.position
    from public.lesson_placements p
    join public.sections s on s.id = p.section_id and s.published
    join public.subjects su on su.id = s.subject_id and su.published
    where p.lesson_id in (select c.lesson_id from public.coming_soon_lessons(p_kid) c);
end;
$$;
comment on function public.coming_soon_placements(uuid) is
  'The other chapters of the lessons of coming_soon_lessons() (adr 0182), under the same guard.';
revoke all on function public.coming_soon_placements(uuid) from public, anon;
grant execute on function public.coming_soon_placements(uuid) to authenticated, service_role;

create or replace function public.kid_lesson_placements(p_kid uuid)
returns table (lesson_id uuid, section_id uuid, "position" integer)
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  -- A placement is listed when its lesson has a row of kid_lesson_progress(): one the caller may
  -- read, or one that is coming soon.
  return query
    select x.lesson_id, x.section_id, x.position
    from (
      select p.lesson_id, p.section_id, p.position
      from public.lesson_placements p
      where exists (select 1 from public.profiles k where k.id = p_kid and k.role = 'kid')
        and exists (
          select 1
          from public.lessons l
          join public.sections hs on hs.id = l.section_id
          join public.subjects su on su.id = hs.subject_id
          where l.id = p.lesson_id and l.status = 'published' and hs.published and su.published
        )
      union all
      select c.lesson_id, c.section_id, c.position from public.coming_soon_placements(p_kid) c
    ) x
    join public.sections s on s.id = x.section_id and s.published
    order by s.position, x.position, x.lesson_id;
end;
$$;
