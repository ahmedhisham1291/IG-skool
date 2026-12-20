-- W198, docs/adr/0115: fresh questions on each try. An assessment becomes a pool of slots: the
-- questions that share a slot are alternatives of equal marks on one skill, and each attempt shows
-- one question per slot. start-attempt draws the questions and stores them in
-- attempts.question_ids (added by adr 0047, unchanged here), in the same insert that opens the
-- attempt; every later call reads the attempt's questions from there. A question without a slot is
-- a slot of its own, so an assessment written before pools shows every question as it always did.
--
-- Packs and unit tests set the slots (pack_assessment_items, sync_unit_test); the panel's editor,
-- which does not show slots, keeps the slot a question already has. save_assessment refuses a slot
-- whose alternatives carry different marks, so every attempt of an assessment totals the same.

alter table public.assessment_questions
  add column slot integer constraint assessment_questions_slot_check check (slot between 1 and 100);
comment on column public.assessment_questions.slot is
  'Questions of an assessment with the same slot are alternatives of equal marks; each attempt shows one of them (adr 0115). Null: a slot of its own.';

comment on column public.attempts.question_ids is
  'The questions drawn for the attempt by start-attempt, in the order shown (adr 0047, adr 0115); null for attempts started before adr 0047.';

-- The items of a pack's quiz or exam, now with their slot (JSON null when the item has none).
create or replace function public.pack_assessment_items(p_pack jsonb, p_kind text, p_refs jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', p_refs ->> (item ->> 'ref'),
    'marks', coalesce(
      (item ->> 'marks')::integer,
      (select (q ->> 'marks')::integer from jsonb_array_elements(p_pack -> 'questions') q
       where q ->> 'ref' = item ->> 'ref' limit 1)
    ),
    'slot', item -> 'slot'
  ) order by ord), '[]'::jsonb)
  from jsonb_array_elements(coalesce(p_pack -> p_kind -> 'questions', '[]'::jsonb))
    with ordinality as t(item, ord);
$$;

-- As in 20261214150100_panel_save_versions.sql, with the slot: an item that names its slot (even
-- as null) sets it; an item without the key keeps the slot the question already has here.
create or replace function public.save_assessment(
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

  insert into public.assessment_questions (assessment_id, question_id, position, marks, slot)
  select v_id, (t.item ->> 'question_id')::uuid, (t.ord - 1)::integer, (t.item ->> 'marks')::integer,
    case when t.item ? 'slot' then (t.item ->> 'slot')::integer else kept.slot end
  from jsonb_array_elements(p_questions) with ordinality as t(item, ord)
  left join public.assessment_questions kept
    on kept.assessment_id = v_id and kept.question_id = (t.item ->> 'question_id')::uuid
  on conflict (assessment_id, question_id) do update set
    position = excluded.position,
    marks = excluded.marks,
    slot = excluded.slot;

  if exists (
    select 1 from public.assessment_questions aq
    where aq.assessment_id = v_id and aq.slot is not null
    group by aq.slot
    having count(distinct aq.marks) > 1
  ) then
    raise exception 'the alternatives of a slot carry different marks' using errcode = '23514';
  end if;

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;

-- As in 20261214170000_content_unit_tests.sql (and its later changes), with each item's slot.
create or replace function public.sync_unit_test(
  p_unit_key text,
  p_section_id uuid,
  p_test jsonb,
  p_items jsonb,
  p_test_hash text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_recorded uuid := (select u.assessment_id from public.content_unit_tests u where u.unit_key = p_unit_key);
  v_known public.content_unit_tests;
  v_refs jsonb;
  v_items jsonb;
  v_existing public.assessments;
  v_saved jsonb;
begin
  select a.* into v_existing from public.assessments a where a.id = v_recorded
  for update;
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key for update;
  if v_known.assessment_id is distinct from v_recorded then
    raise exception 'the unit test changed while it was imported' using errcode = '40001';
  end if;

  v_refs := public.save_pack_questions(
    jsonb_build_object('questions', coalesce(p_test -> 'questions', '[]'::jsonb)),
    coalesce(v_known.question_refs, '{}'::jsonb)
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', t.qid,
    'marks', coalesce((t.item ->> 'marks')::integer, (select q.marks from public.questions q where q.id = t.qid)),
    'slot', t.item -> 'slot'
  ) order by t.ord), '[]'::jsonb)
  into v_items
  from (
    select i.item, i.ord, coalesce(i.item ->> 'question_id', v_refs ->> (i.item ->> 'own_ref'))::uuid as qid
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
  ) t;
  if jsonb_array_length(v_items) = 0 or exists (
    select 1 from jsonb_array_elements(v_items) x
    where x ->> 'question_id' is null or x ->> 'marks' is null
      or not exists (select 1 from public.questions q where q.id = (x ->> 'question_id')::uuid)
  ) then
    raise exception 'a unit test item names no question' using errcode = '22023';
  end if;

  if v_existing.id is not null and (
    v_existing.kind <> 'exam' or v_existing.lesson_id is not null
    or v_existing.section_id is distinct from p_section_id
  ) then
    raise exception 'the recorded unit test is not an exam of this section' using errcode = '23514';
  end if;

  v_saved := public.save_assessment(
    jsonb_build_object(
      'kind', 'exam',
      'title', p_test ->> 'title',
      'section_id', p_section_id,
      'time_limit_s', coalesce(p_test -> 'time_limit_s', to_jsonb(v_existing.time_limit_s)),
      'max_attempts', coalesce(p_test -> 'max_attempts', to_jsonb(v_existing.max_attempts)),
      'published', coalesce(v_existing.published, false)
    ),
    v_items,
    v_existing.id
  );
  insert into public.content_unit_tests (unit_key, assessment_id, test_hash, question_refs)
  values (p_unit_key, (v_saved ->> 'id')::uuid, p_test_hash, v_refs)
  on conflict (unit_key) do update set
    assessment_id = excluded.assessment_id,
    test_hash = excluded.test_hash,
    question_refs = excluded.question_refs;
  return jsonb_build_object('assessment_id', v_saved ->> 'id', 'created', v_existing.id is null);
end;
$$;
