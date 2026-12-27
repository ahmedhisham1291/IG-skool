-- W356 (docs/adr/0135): a question's figure and its solution's figure show the numbers of its answer. A
-- caller that sends no figure (the panel's question form) keeps the stored ones, so it cannot change
-- the answer key, or the text of the right option, under them: IG005, which the panel explains. The
-- pipeline and the pack import always send `figure`, null for none, and are not stopped. Only that check
-- is new in save_question. Keys are compared as stored: a key with a flag written out as false, which
-- the panel's form leaves out, would be refused although it means the same. No pack has one.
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
  v_options jsonb;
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
    select q.options into v_options from public.questions q where q.id = p_id for update;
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
    if not v_figures and exists (
      select 1 from public.question_keys k join public.questions q on q.id = k.question_id
      where k.question_id = p_id
        and (q.figure is not null or k.solution_figure is not null)
        and (
          k.answer_key is distinct from p_answer_key
          or (select o ->> 'text_md' from jsonb_array_elements(v_options) o where o ->> 'id' = p_answer_key ->> 'correct')
            is distinct from
            (select o ->> 'text_md' from jsonb_array_elements(q.options) o where o ->> 'id' = p_answer_key ->> 'correct')
        )
    ) then
      raise exception 'the question has a figure that belongs to its answer' using errcode = 'IG005';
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
