-- Master My Mistakes by chapter (docs/adr/0195): how many open mistakes each chapter has, for the list a
-- kid chooses from and the same list on the parent's page.
create function public.kid_mistake_chapters(p_kid uuid)
returns table (section_id uuid, section_title text, section_position integer, book text, mistakes integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select s.id, s.title, s.position, s.book, count(*)::integer
    from public.open_mistakes(p_kid) m
    join public.lessons l on l.id = m.lesson_id
    join public.sections s on s.id = l.section_id
    join public.subjects b on b.id = s.subject_id
    group by s.id, s.title, s.position, s.book, b.school_year, b.position
    order by b.school_year, b.position, s.position, s.id;
end;
$$;
comment on function public.kid_mistake_chapters(uuid) is
  'Open mistakes of a kid by chapter, in the order of the books (docs/adr/0195). For the kid, their parent, their teachers and admins.';
revoke all on function public.kid_mistake_chapters(uuid) from public, anon;
grant execute on function public.kid_mistake_chapters(uuid) to authenticated, service_role;
