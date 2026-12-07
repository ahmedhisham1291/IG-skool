-- W06 content changes in audit_log. Editors write subjects, sections and lessons directly
-- under RLS, and signed-in users have no write grant on audit_log, so a trigger records every
-- insert, update and delete with the actor from the session (docs/adr/0012).
--
-- data holds the title, and for an update the names of the changed columns with the old and
-- new values of the short ones. Long text (summary, notes) is named but not copied.

create function public.audit_content_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
  v_changed jsonb := '{}'::jsonb;
  v_key text;
begin
  if tg_op = 'UPDATE' then
    for v_key in select jsonb_object_keys(v_new) loop
      continue when v_key in ('updated_at', 'created_at', 'published_at');
      continue when (v_new -> v_key) is not distinct from (v_old -> v_key);
      v_changed := v_changed || jsonb_build_object(
        v_key,
        case
          when v_key in ('summary', 'notes_md') then jsonb_build_object('length', char_length(v_new ->> v_key))
          else jsonb_build_object('old', v_old -> v_key, 'new', v_new -> v_key)
        end
      );
    end loop;
    -- Nothing an editor changed (only timestamps): no entry.
    if v_changed = '{}'::jsonb then
      return null;
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'content.' || lower(tg_op),
    tg_table_name,
    v_row ->> 'id',
    jsonb_strip_nulls(jsonb_build_object(
      'title', v_row ->> 'title',
      'changed', case when tg_op = 'UPDATE' then v_changed end
    ))
  );
  return null;
end;
$$;

comment on function public.audit_content_change() is
  'Writes each change of subjects, sections and lessons to audit_log (W06).';
revoke execute on function public.audit_content_change() from public, anon, authenticated;

create trigger subjects_audit after insert or update or delete on public.subjects
  for each row execute function public.audit_content_change();
create trigger sections_audit after insert or update or delete on public.sections
  for each row execute function public.audit_content_change();
create trigger lessons_audit after insert or update or delete on public.lessons
  for each row execute function public.audit_content_change();
