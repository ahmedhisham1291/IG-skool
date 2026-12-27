-- W352 (docs/adr/0135): figures of questions, as data.
-- - questions.figure: the drawn form, what the picture shows and nothing more. The functions send it.
-- - question_keys.solution_figure: the drawn form of the worked solution's picture, sent only where
--   solution_md is.
-- - question_keys.figure_source: the author's own form with what the figure is checked against. It
--   says the answer, so it sits with the key and is never sent.
-- No policy changes: questions and question_keys are readable by editors and admins with a strong
-- session only, and the restrictive strong_session policy covers every column.

alter table public.questions
  add column figure jsonb,
  -- `v` is the version every drawn form carries, so an author's form is refused here. The coalesce
  -- matters: a check that answers null passes.
  add constraint questions_figure_drawn check (
    figure is null or coalesce(
      jsonb_typeof(figure) = 'object'
      and jsonb_typeof(figure -> 'v') = 'number'
      and not figure ?| array['figure_check', 'figure_reads_answer', 'solution_figure']
      and octet_length(figure::text) <= 16384, false)
  );

alter table public.question_keys
  add column figure_source jsonb,
  add column solution_figure jsonb,
  add constraint question_keys_figure_source_size check (
    figure_source is null or coalesce(
      jsonb_typeof(figure_source) = 'object' and octet_length(figure_source::text) <= 40960, false)
  ),
  add constraint question_keys_solution_figure_drawn check (
    solution_figure is null or coalesce(
      jsonb_typeof(solution_figure) = 'object'
      and jsonb_typeof(solution_figure -> 'v') = 'number'
      and octet_length(solution_figure::text) <= 16384, false)
  );

comment on column public.questions.figure is
  'The figure in its drawn form (adr 0135): only what the picture shows. No answer data here.';
comment on column public.question_keys.figure_source is
  'The figure as its author wrote it, with its check against the key (adr 0135). Never sent to a client before the answer.';
comment on column public.question_keys.solution_figure is
  'The figure of the worked solution in its drawn form (adr 0135); sent only with solution_md.';

-- save_question: a caller that sends `figure` in p_question (the pipeline, null for none) writes the
-- three figure columns; one that does not (the panel's question form) keeps what is stored, so an
-- edit of the words never drops a picture.
create or replace function public.save_question(
  p_question jsonb,
  p_answer_key jsonb,
  p_solution_md text,
  p_id uuid default null,
  p_expected_updated_at timestamptz default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_version timestamptz;
  v_figures boolean := p_question ? 'figure';
begin
  if p_id is null then
    insert into public.questions (type, stem_md, options, marks, calculator, tags, image_path, figure)
    values (
      (p_question ->> 'type')::public.question_type,
      p_question ->> 'stem_md',
      nullif(p_question -> 'options', 'null'::jsonb),
      (p_question ->> 'marks')::integer,
      (p_question ->> 'calculator')::boolean,
      coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      p_question ->> 'image_path',
      nullif(p_question -> 'figure', 'null'::jsonb)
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
      image_path = p_question ->> 'image_path',
      figure = case when v_figures then nullif(p_question -> 'figure', 'null'::jsonb) else q.figure end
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

  insert into public.question_keys as k (question_id, answer_key, solution_md, figure_source, solution_figure)
  values (
    v_id,
    p_answer_key,
    coalesce(p_solution_md, ''),
    nullif(p_question -> 'figure_source', 'null'::jsonb),
    nullif(p_question -> 'solution_figure', 'null'::jsonb)
  )
  on conflict (question_id) do update set
    answer_key = excluded.answer_key,
    solution_md = excluded.solution_md,
    figure_source = case when v_figures then excluded.figure_source else k.figure_source end,
    solution_figure = case when v_figures then excluded.solution_figure else k.solution_figure end;

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;

-- The pipeline and the panel's pack import: a question of a pack without a figure sends null, so a
-- figure taken out of the pack is taken off the question.
create or replace function public.save_pack_questions(p_pack jsonb, p_refs jsonb)
returns jsonb
language plpgsql
security invoker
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
      '{"figure": null}'::jsonb || (v_question - 'answer_key' - 'solution_md' - 'ref' - 'image_path'),
      v_question -> 'answer_key',
      v_question ->> 'solution_md',
      v_known
    ) ->> 'id')::uuid;
    v_refs := v_refs || jsonb_build_object(v_question ->> 'ref', v_qid);
  end loop;
  return v_refs;
end;
$$;

-- The switch: off until the apps can draw figures. While off, the publishing function and the panel
-- refuse a pack that has one, and the attempt functions send none.
insert into public.app_settings (key, value, is_public)
values ('feature.question_figures', 'false'::jsonb, true)
on conflict (key) do nothing;
