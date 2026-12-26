-- W245 (docs/adr/0127, "Who sees a lesson"): some lessons are free for every kid, every other one
-- needs Pro. Nothing changes for anyone while free_period is true. Every lesson, old and new, is
-- Pro (is_free = false) until an admin says otherwise, so turning payments on opens nothing by
-- accident.

alter table public.lessons add column is_free boolean not null default false;
comment on column public.lessons.is_free is
  'Open to every kid without Pro once free_period is off (adr 0127). Set by an admin only.';

-- Editors write lessons, but what is given away is an admin's choice. The publishing workflow
-- (no user) never writes the column.
create function public.lesson_free_by_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'only an admin chooses the free lessons' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.lesson_free_by_admin() from public, anon, authenticated;
create trigger lessons_free_by_admin_insert before insert on public.lessons
  for each row when (new.is_free) execute function public.lesson_free_by_admin();
create trigger lessons_free_by_admin_update before update of is_free on public.lessons
  for each row when (new.is_free is distinct from old.is_free) execute function public.lesson_free_by_admin();

-- A chapter's exam asks about the whole chapter: it is free only when every lesson it needs, the
-- chapter's own and the ones placed in it (adr 0108), is free.
create function public.section_is_free(p_section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_and(l.is_free), false)
  from public.lessons l
  join public.v_completable_lessons c on c.lesson_id = l.id
  where l.section_id = p_section
    or exists (select 1 from public.lesson_placements lp where lp.lesson_id = l.id and lp.section_id = p_section)
$$;
revoke all on function public.section_is_free(uuid) from public, anon, authenticated;
grant execute on function public.section_is_free(uuid) to service_role;

create or replace function public.can_access_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_lesson."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.lesson_is_live(can_access_lesson.lesson)
          and public.year_allows_lesson(can_access_lesson."user", can_access_lesson.lesson)
          and (public.content_open_for(can_access_lesson."user")
            or exists (select 1 from public.lessons f where f.id = can_access_lesson.lesson and f.is_free))
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = can_access_lesson.lesson)
$$;

create or replace function public.can_access_section("user" uuid, section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_section."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.section_is_live(can_access_section.section)
          and public.year_allows_section(can_access_section."user", can_access_section.section)
          and (public.content_open_for(can_access_section."user")
            or public.section_is_free(can_access_section.section))
        )
      )
  )
  and exists (select 1 from public.sections s where s.id = can_access_section.section)
$$;

-- The panel's switch, for one lesson or for every lesson of a chapter. Each changed lesson has its
-- entry from the content audit; a chapter has one more that says what was asked.
create function public.admin_set_lessons_free(p_free boolean, p_lesson uuid default null, p_section uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform public.require_admin();
  if not public.check_rate_limit('admin_set_lessons_free:' || auth.uid()::text, 300, 3600) then
    raise exception 'rate limited' using errcode = 'PT429';
  end if;
  if p_free is null or (p_lesson is null) = (p_section is null) then
    raise exception 'one lesson or one chapter, and free or not' using errcode = '22023';
  end if;
  if not exists (select 1 from public.lessons l where l.id = p_lesson)
     and not exists (select 1 from public.sections s where s.id = p_section) then
    raise exception 'no such lesson or chapter' using errcode = 'P0002';
  end if;
  update public.lessons l set is_free = p_free
  where (l.id = p_lesson or l.section_id = p_section) and l.is_free <> p_free;
  get diagnostics v_count = row_count;
  if p_section is not null then
    insert into public.audit_log (actor_id, action, entity, entity_id, data)
    values (auth.uid(), 'content.set_free', 'sections', p_section::text,
      jsonb_build_object('free', p_free, 'lessons', v_count));
  end if;
  return v_count;
end;
$$;
revoke all on function public.admin_set_lessons_free(boolean, uuid, uuid) from public, anon;
grant execute on function public.admin_set_lessons_free(boolean, uuid, uuid) to authenticated, service_role;
