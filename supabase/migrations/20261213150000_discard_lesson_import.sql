-- W45 Lesson packs carry their diagrams (docs/adr/0048). The panel imports a pack in two steps:
-- import_lesson_pack makes the lesson, its questions, quiz and exam in one transaction, then the
-- pack's pictures are stored under the new lesson's id and the notes are pointed at them. When a
-- picture cannot be stored, discard_lesson_import takes the whole import back, so nothing is left
-- half-imported.
--
-- It removes only a fresh import: a draft lesson made in the last 10 minutes, its quiz and exam,
-- and the questions the same editor made in that same transaction (they share the lesson's
-- created_at, which is the transaction's now()) that no other quiz or exam uses. It runs as the
-- caller, so the editors' policies and strong_session() apply as for any delete.

create function public.discard_lesson_import(p_lesson_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_created timestamptz;
begin
  select l.created_at into v_created
  from public.lessons l
  where l.id = p_lesson_id
    and l.status = 'draft'
    and l.created_at > now() - interval '10 minutes';
  if not found or auth.uid() is null then
    raise exception 'no fresh import to discard' using errcode = 'P0002';
  end if;

  delete from public.assessments a where a.lesson_id = p_lesson_id;
  delete from public.questions q
  where q.created_at = v_created
    and q.created_by = auth.uid()
    and not exists (select 1 from public.assessment_questions aq where aq.question_id = q.id);
  delete from public.lessons l where l.id = p_lesson_id;
end;
$$;

revoke all on function public.discard_lesson_import(uuid) from public, anon;
grant execute on function public.discard_lesson_import(uuid) to authenticated;
