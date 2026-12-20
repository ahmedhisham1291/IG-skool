-- W193, docs/adr/0112: a lesson pack carries its kind (lesson or recap) and its common mistakes,
-- and a recap item names the lessons it covers. The import and the sync of a pack write the two
-- columns; set_recap_covers() sets a recap item's covers to exactly the given lessons. Everything
-- else of both functions is as in 20261214150100 (same signatures, same grants). Every recap
-- item's title starts with "Recap: " (the owner, 20 Dec 2026), checked here as in the pack schema.

alter table public.lessons add constraint lessons_recap_title_check
  check (kind <> 'recap' or title like 'Recap: %');

create or replace function public.import_lesson_pack_with_refs(p_section_id uuid, p_pack jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_lesson uuid;
  v_refs jsonb;
begin
  insert into public.lessons (section_id, title, summary, notes_md, lab_slug, position, status, kind, mistakes)
  values (
    p_section_id,
    p_pack -> 'lesson' ->> 'title',
    coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    p_pack -> 'lesson' ->> 'lab_slug',
    coalesce((select max(l.position) + 1 from public.lessons l where l.section_id = p_section_id), 0),
    'draft',
    coalesce(p_pack -> 'lesson' ->> 'kind', 'lesson'),
    coalesce(p_pack -> 'lesson' -> 'mistakes', '[]'::jsonb)
  )
  returning id into v_lesson;

  v_refs := public.save_pack_questions(p_pack, '{}'::jsonb);
  perform public.save_pack_assessments(v_lesson, p_pack, v_refs);
  return jsonb_build_object('lesson_id', v_lesson, 'refs', v_refs);
end;
$$;

create or replace function public.sync_lesson_pack(p_lesson_id uuid, p_pack jsonb, p_refs jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_refs jsonb;
begin
  update public.lessons set
    title = p_pack -> 'lesson' ->> 'title',
    summary = coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    notes_md = coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    lab_slug = p_pack -> 'lesson' ->> 'lab_slug',
    kind = coalesce(p_pack -> 'lesson' ->> 'kind', 'lesson'),
    mistakes = coalesce(p_pack -> 'lesson' -> 'mistakes', '[]'::jsonb)
  where id = p_lesson_id;
  if not found then
    raise exception 'lesson not found' using errcode = 'P0002';
  end if;
  v_refs := public.save_pack_questions(p_pack, p_refs);
  perform public.save_pack_assessments(p_lesson_id, p_pack, v_refs);
  return v_refs;
end;
$$;

-- A recap item covers exactly these lessons: rows not listed are removed, new ones added. The
-- cover trigger refuses a lesson that is not a one-topic lesson of the recap's subject.
create function public.set_recap_covers(p_recap uuid, p_lessons uuid[])
returns integer
language plpgsql
set search_path = ''
as $$
begin
  delete from public.lesson_recap_covers c
  where c.recap_id = p_recap and c.lesson_id <> all (coalesce(p_lessons, '{}'));
  insert into public.lesson_recap_covers (recap_id, lesson_id)
  select p_recap, l from unnest(coalesce(p_lessons, '{}')) l
  on conflict do nothing;
  return (select count(*)::integer from public.lesson_recap_covers c where c.recap_id = p_recap);
end;
$$;
revoke all on function public.set_recap_covers(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.set_recap_covers(uuid, uuid[]) to service_role;
