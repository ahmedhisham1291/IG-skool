-- Review 14 Dec (E-3): a save from the panel carries the version (updated_at) its form was loaded
-- with, and a save over a row that changed since is refused with IG002, so an editor working on a
-- stale copy cannot wipe a newer change (another editor's, or the publishing pipeline's) without
-- a warning. updated_at moves on every write: the set_updated_at triggers of assessments and
-- questions fire on each update, save_assessment updates the assessment row whenever it changes
-- its question list, and save_question updates the question row whenever it changes its key.
-- Both now answer {id, updated_at}, the version the next save of that form must carry.
--
-- A call without a version is the publishing pipeline's (save_pack_questions and
-- save_pack_assessments, under sync_lesson_pack and import_lesson_pack): it writes the
-- repository's copy as it is. The panel's server actions always send one for an update.

drop function public.save_assessment(jsonb, jsonb, uuid);
drop function public.save_question(jsonb, jsonb, text, uuid);

create function public.save_question(
  p_question jsonb,
  p_answer_key jsonb,
  p_solution_md text,
  p_id uuid default null,
  p_expected_updated_at timestamptz default null
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_version timestamptz;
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
    returning id, updated_at into v_id, v_version;
  else
    update public.questions q set
      type = (p_question ->> 'type')::public.question_type,
      stem_md = p_question ->> 'stem_md',
      options = nullif(p_question -> 'options', 'null'::jsonb),
      marks = (p_question ->> 'marks')::integer,
      calculator = (p_question ->> 'calculator')::boolean,
      tags = coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      image_path = p_question ->> 'image_path'
    where q.id = p_id
      and (p_expected_updated_at is null or q.updated_at = p_expected_updated_at)
    returning q.id, q.updated_at into v_id, v_version;
    if v_id is null then
      if p_expected_updated_at is not null
        and exists (select 1 from public.questions q where q.id = p_id) then
        raise exception 'question changed since it was loaded' using errcode = 'IG002';
      end if;
      raise exception 'question not found' using errcode = 'P0002';
    end if;
  end if;

  insert into public.question_keys (question_id, answer_key, solution_md)
  values (v_id, p_answer_key, coalesce(p_solution_md, ''))
  on conflict (question_id) do update set
    answer_key = excluded.answer_key,
    solution_md = excluded.solution_md;

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;

create function public.save_assessment(
  p_assessment jsonb,
  p_questions jsonb,
  p_id uuid default null,
  p_expected_updated_at timestamptz default null
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_version timestamptz;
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
    returning id, updated_at into v_id, v_version;
  else
    update public.assessments a set
      kind = v_kind,
      title = p_assessment ->> 'title',
      lesson_id = (p_assessment ->> 'lesson_id')::uuid,
      section_id = (p_assessment ->> 'section_id')::uuid,
      time_limit_s = (p_assessment ->> 'time_limit_s')::integer,
      max_attempts = (p_assessment ->> 'max_attempts')::integer,
      published = coalesce((p_assessment ->> 'published')::boolean, false)
    where a.id = p_id
      and (p_expected_updated_at is null or a.updated_at = p_expected_updated_at)
    returning a.id, a.updated_at into v_id, v_version;
    if v_id is null then
      if p_expected_updated_at is not null
        and exists (select 1 from public.assessments a where a.id = p_id) then
        raise exception 'assessment changed since it was loaded' using errcode = 'IG002';
      end if;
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

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;

revoke all on function public.save_question(jsonb, jsonb, text, uuid, timestamptz) from public, anon;
revoke all on function public.save_assessment(jsonb, jsonb, uuid, timestamptz) from public, anon;
grant execute on function public.save_question(jsonb, jsonb, text, uuid, timestamptz) to authenticated;
grant execute on function public.save_assessment(jsonb, jsonb, uuid, timestamptz) to authenticated;

-- The pipeline reads the question id from save_question's new answer.
create or replace function public.save_pack_questions(p_pack jsonb, p_refs jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_refs jsonb := '{}'::jsonb;
  v_question jsonb;
  v_known uuid;
  v_qid uuid;
begin
  for v_question in select value from jsonb_array_elements(p_pack -> 'questions') loop
    v_known := (coalesce(p_refs, '{}'::jsonb) ->> (v_question ->> 'ref'))::uuid;
    if v_known is not null and not exists (select 1 from public.questions q where q.id = v_known) then
      v_known := null;
    end if;
    v_qid := (public.save_question(
      v_question - 'answer_key' - 'solution_md' - 'ref' - 'image_path',
      v_question -> 'answer_key',
      v_question ->> 'solution_md',
      v_known
    ) ->> 'id')::uuid;
    v_refs := v_refs || jsonb_build_object(v_question ->> 'ref', v_qid);
  end loop;
  return v_refs;
end;
$$;
