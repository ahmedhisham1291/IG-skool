-- A-42 (docs/CONTENT_PIPELINE.md, "Pack"): content-publish imported a new folder's lesson in one
-- call and recorded the folder in content_sources in the next. Cut off between the two, the draft
-- lesson belonged to no folder, and every later run refused the folder because of its title.
create function public.import_content_lesson(p_source_key text, p_section_id uuid, p_pack jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_made jsonb;
begin
  v_made := public.import_lesson_pack_with_refs(p_section_id, p_pack);
  insert into public.content_sources (source_key, lesson_id, question_refs)
  values (p_source_key, (v_made ->> 'lesson_id')::uuid, v_made -> 'refs');
  return v_made;
end;
$$;
comment on function public.import_content_lesson(text, uuid, jsonb) is
  'A content/ folder''s first import (A-42): import_lesson_pack_with_refs and the folder''s content_sources row in one transaction, so a lesson the pipeline made is never without its row. pack_hash stays null until content-publish has finished the import. A folder that already has a row is refused (23505).';
revoke all on function public.import_content_lesson(text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.import_content_lesson(text, uuid, jsonb) to service_role;
