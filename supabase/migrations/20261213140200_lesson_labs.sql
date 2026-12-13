-- W41 Lesson labs (docs/adr/0034): a lesson may name an interactive lab that is bundled with the
-- apps. The column holds only the lab's slug; the page itself ships in the app, never from here.
-- Access does not change: the lessons policies (editors write, readers read live lessons) and
-- the column grants of the table cover the new column.

alter table public.lessons
  add column lab_slug text
    constraint lessons_lab_slug_format
    check (char_length(lab_slug) <= 80 and lab_slug ~ '^y(7|8|9|10|11|12)-[a-z0-9]+(-[a-z0-9]+)*$');

comment on column public.lessons.lab_slug is
  'The lab bundled with the apps for this lesson, such as y8-1-3-square-cube-roots (W41).';

-- import_lesson_pack takes the optional lesson.lab_slug of a pack (docs/LESSON_PACK.md). The rest
-- of the function is as in 20261207210000_question_bank.sql.
create or replace function public.import_lesson_pack(p_section_id uuid, p_pack jsonb)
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
  insert into public.lessons (section_id, title, summary, notes_md, lab_slug, position, status)
  values (
    p_section_id,
    p_pack -> 'lesson' ->> 'title',
    coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    p_pack -> 'lesson' ->> 'lab_slug',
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
