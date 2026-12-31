-- A chapter that has a lab is always shown, with its chapter lab (docs/adr/0177): also while none of its
-- lessons is complete. The lessons themselves and the chapter's exam follow docs/adr/0137 as before.

-- The one place that says which chapters have a lab: a published chapter with the lab of a published
-- lesson in use, its own or one placed in it; the same labs as chapter_labs() lists.
create function public.lab_section_ids()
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
        where v.published and v.in_use and v.has_lab and v.kind = 'lesson'
      )
  );
end;
$$;

comment on function public.lab_section_ids() is
  'Every published unit with a lab in its chapter lab: it is shown also while none of its lessons is complete (adr 0177). Nothing for a signed-in caller whose session is not strong.';

revoke all on function public.lab_section_ids() from public, anon;
grant execute on function public.lab_section_ids() to authenticated, service_role;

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
      or section = any (public.lab_section_ids()));
end;
$$;

comment on function public.section_is_live(uuid) is
  'Whether kids and parents may see the unit: published in a published subject, with at least one live lesson (adr 0137) or one lab (adr 0177) while complete_lessons_only().';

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
        select unnest((select public.lab_section_ids())::uuid[])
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
        or v.section_id = any ((select public.lab_section_ids())::uuid[])
      )
    order by v.section_position, v.section_title, v.section_id;
end;
$$;
