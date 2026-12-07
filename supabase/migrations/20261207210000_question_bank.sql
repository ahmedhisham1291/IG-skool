-- W10 question bank: a private bucket for question images, and three functions that write a
-- question with its key, a quiz or exam with its questions, and a whole lesson pack, each in one
-- transaction. The functions are security invoker: the caller's RLS policies decide, so only
-- editors and admins with a strong session can use them.

-- Question images ----------------------------------------------------------------------------

-- Private; the storage server refuses other types and anything over 2 MiB, and the panel checks
-- the bytes again before upload. Objects are named `<uuid>.<png|jpg|webp>`.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images', 'question-images', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "question images: editor read" on storage.objects for select to authenticated
  using (bucket_id = 'question-images' and (select public.is_editor()) and (select public.strong_session()));
create policy "question images: editor insert" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'question-images' and (select public.is_editor()) and (select public.strong_session())
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
  );
create policy "question images: editor delete" on storage.objects for delete to authenticated
  using (bucket_id = 'question-images' and (select public.is_editor()) and (select public.strong_session()));

alter table public.questions add constraint questions_image_path_format check (
  image_path is null
  or image_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
);

-- The bank lists the newest questions first.
create index questions_created_at_idx on public.questions (created_at desc);

-- save_question ------------------------------------------------------------------------------

-- Creates (no p_id) or updates a question and its key. The shape of the key is checked by the
-- panel with the marking engine's schemas before this is called. Returns the question id.
create function public.save_question(
  p_question jsonb,
  p_answer_key jsonb,
  p_solution_md text,
  p_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_id is null then
    insert into public.questions (type, stem_md, options, marks, calculator, tags, image_path)
    values (
      (p_question ->> 'type')::public.question_type,
      p_question ->> 'stem_md',
      nullif(p_question -> 'options', 'null'::jsonb),
      (p_question ->> 'marks')::integer,
      (p_question ->> 'calculator')::boolean,
      coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      p_question ->> 'image_path'
    )
    returning id into v_id;
  else
    update public.questions set
      type = (p_question ->> 'type')::public.question_type,
      stem_md = p_question ->> 'stem_md',
      options = nullif(p_question -> 'options', 'null'::jsonb),
      marks = (p_question ->> 'marks')::integer,
      calculator = (p_question ->> 'calculator')::boolean,
      tags = coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      image_path = p_question ->> 'image_path'
    where id = p_id
    returning id into v_id;
    if v_id is null then
      raise exception 'question not found' using errcode = 'P0002';
    end if;
  end if;

  insert into public.question_keys (question_id, answer_key, solution_md)
  values (v_id, p_answer_key, coalesce(p_solution_md, ''))
  on conflict (question_id) do update set
    answer_key = excluded.answer_key,
    solution_md = excluded.solution_md;

  return v_id;
end;
$$;

-- save_assessment ----------------------------------------------------------------------------

-- Creates (no p_id) or updates a quiz or exam and replaces its list of questions.
-- p_assessment: { kind, title, lesson_id, section_id, time_limit_s, max_attempts, published }
-- p_questions: [{ question_id, marks }] in order. Returns the assessment id.
create function public.save_assessment(p_assessment jsonb, p_questions jsonb, p_id uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_kind public.assessment_kind := (p_assessment ->> 'kind')::public.assessment_kind;
begin
  if p_id is null then
    insert into public.assessments (kind, title, lesson_id, section_id, time_limit_s, max_attempts, published)
    values (
      v_kind,
      p_assessment ->> 'title',
      (p_assessment ->> 'lesson_id')::uuid,
      (p_assessment ->> 'section_id')::uuid,
      (p_assessment ->> 'time_limit_s')::integer,
      (p_assessment ->> 'max_attempts')::integer,
      coalesce((p_assessment ->> 'published')::boolean, false)
    )
    returning id into v_id;
  else
    update public.assessments set
      kind = v_kind,
      title = p_assessment ->> 'title',
      lesson_id = (p_assessment ->> 'lesson_id')::uuid,
      section_id = (p_assessment ->> 'section_id')::uuid,
      time_limit_s = (p_assessment ->> 'time_limit_s')::integer,
      max_attempts = (p_assessment ->> 'max_attempts')::integer,
      published = coalesce((p_assessment ->> 'published')::boolean, false)
    where id = p_id
    returning id into v_id;
    if v_id is null then
      raise exception 'assessment not found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.assessment_questions aq
  where aq.assessment_id = v_id
    and aq.question_id not in (
      select (item ->> 'question_id')::uuid from jsonb_array_elements(p_questions) item
    );

  insert into public.assessment_questions (assessment_id, question_id, position, marks)
  select v_id, (item ->> 'question_id')::uuid, (ord - 1)::integer, (item ->> 'marks')::integer
  from jsonb_array_elements(p_questions) with ordinality as t(item, ord)
  on conflict (assessment_id, question_id) do update set
    position = excluded.position,
    marks = excluded.marks;

  return v_id;
end;
$$;

-- import_lesson_pack -------------------------------------------------------------------------

-- Creates a draft lesson at the end of a section with the pack's questions, quiz and exam.
-- The panel validates the pack with lessonPackSchema (packages/shared) and sends it with every
-- default filled in. Returns the new lesson id.
create function public.import_lesson_pack(p_section_id uuid, p_pack jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_lesson uuid;
  v_refs jsonb := '{}'::jsonb;
  v_question jsonb;
  v_qid uuid;
  v_kind text;
  v_assessment jsonb;
  v_items jsonb;
begin
  insert into public.lessons (section_id, title, summary, notes_md, position, status)
  values (
    p_section_id,
    p_pack -> 'lesson' ->> 'title',
    coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    coalesce((select max(l.position) + 1 from public.lessons l where l.section_id = p_section_id), 0),
    'draft'
  )
  returning id into v_lesson;

  for v_question in select value from jsonb_array_elements(p_pack -> 'questions') loop
    v_qid := public.save_question(
      v_question - 'answer_key' - 'solution_md' - 'ref' - 'image_path',
      v_question -> 'answer_key',
      v_question ->> 'solution_md'
    );
    v_refs := v_refs || jsonb_build_object(v_question ->> 'ref', v_qid);
  end loop;

  foreach v_kind in array array['quiz', 'exam'] loop
    v_assessment := p_pack -> v_kind;
    continue when v_assessment is null or jsonb_typeof(v_assessment) = 'null';
    select coalesce(jsonb_agg(jsonb_build_object(
      'question_id', v_refs ->> (item ->> 'ref'),
      'marks', coalesce(
        (item ->> 'marks')::integer,
        (select (q ->> 'marks')::integer from jsonb_array_elements(p_pack -> 'questions') q
         where q ->> 'ref' = item ->> 'ref' limit 1)
      )
    ) order by ord), '[]'::jsonb)
    into v_items
    from jsonb_array_elements(v_assessment -> 'questions') with ordinality as t(item, ord);

    perform public.save_assessment(
      jsonb_build_object(
        'kind', v_kind,
        'title', v_assessment ->> 'title',
        'lesson_id', v_lesson,
        'time_limit_s', case when v_kind = 'exam' then v_assessment -> 'time_limit_s' end,
        'max_attempts', case when v_kind = 'exam' then v_assessment -> 'max_attempts' end,
        'published', false
      ),
      v_items
    );
  end loop;

  return v_lesson;
end;
$$;

revoke all on function public.save_question(jsonb, jsonb, text, uuid) from public, anon;
revoke all on function public.save_assessment(jsonb, jsonb, uuid) from public, anon;
revoke all on function public.import_lesson_pack(uuid, jsonb) from public, anon;
grant execute on function public.save_question(jsonb, jsonb, text, uuid) to authenticated;
grant execute on function public.save_assessment(jsonb, jsonb, uuid) to authenticated;
grant execute on function public.import_lesson_pack(uuid, jsonb) to authenticated;

-- Audit ----------------------------------------------------------------------------------------

-- Quizzes and exams use the content audit trigger of W06 (short values only). Questions, keys
-- and the lists of questions use this one, which records which columns changed but never their
-- values, so no stem, answer key or worked solution is copied into audit_log.
create function public.audit_question_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
  v_changed text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(key order by key) into v_changed
    from jsonb_object_keys(v_new) as key
    where key not in ('updated_at', 'created_at')
      and (v_new -> key) is distinct from (v_old -> key);
    if v_changed is null then
      return null;
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'content.' || lower(tg_op),
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'question_id'),
    jsonb_strip_nulls(jsonb_build_object(
      'type', v_row ->> 'type',
      'assessment_id', v_row ->> 'assessment_id',
      'question_id', case when tg_table_name = 'assessment_questions' then v_row ->> 'question_id' end,
      'changed', to_jsonb(v_changed)
    ))
  );
  return null;
end;
$$;

comment on function public.audit_question_change() is
  'Writes each change of questions, question_keys and assessment_questions to audit_log, without values (W10).';
revoke execute on function public.audit_question_change() from public, anon, authenticated;

create trigger questions_audit after insert or update or delete on public.questions
  for each row execute function public.audit_question_change();
create trigger question_keys_audit after insert or update or delete on public.question_keys
  for each row execute function public.audit_question_change();
create trigger assessment_questions_audit after insert or update or delete on public.assessment_questions
  for each row execute function public.audit_question_change();
create trigger assessments_audit after insert or update or delete on public.assessments
  for each row execute function public.audit_content_change();
