-- W66c (docs/adr/0067): end-of-unit tests from content/. `content/year-<n>/<unit>/unit-test.json`
-- becomes one exam of the unit's section (assessments.section_id set, lesson_id null).
--
-- content_unit_tests records which unit folder made which exam, with the hash of the file last
-- imported and the ids of its own questions by ref. Written only by content-publish (service
-- role), like content_sources.

create table public.content_unit_tests (
  unit_key text primary key
    constraint content_unit_tests_key_format check (
      char_length(unit_key) <= 200
      and unit_key ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*$'),
  assessment_id uuid not null unique references public.assessments (id) on delete cascade,
  test_hash text check (test_hash ~ '^[0-9a-f]{64}$'),
  question_refs jsonb not null default '{}'::jsonb check (jsonb_typeof(question_refs) = 'object'),
  updated_at timestamptz not null default now()
);
comment on table public.content_unit_tests is
  'Which content/ unit folder made which unit test (a section exam), with the hash of the unit-test.json last imported and its own questions by ref (W66c). Written only by content-publish.';

create trigger content_unit_tests_updated_at before update on public.content_unit_tests
  for each row execute function public.set_updated_at();

alter table public.content_unit_tests enable row level security;
revoke all on public.content_unit_tests from anon, authenticated;
create policy strong_session on public.content_unit_tests as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Imports or updates the unit test of a unit folder in place, and records it in
-- content_unit_tests in the same transaction (so a failed run never leaves a second exam behind).
-- p_items, in order: { question_id } for a lesson
-- question (resolved by the function from content_sources) or { own_ref } for one of the test's
-- own questions, each with optional marks (left out: the question's own). The own questions are
-- saved by ref like a pack's; the exam keeps its published state, and its time limit and attempts
-- when the file leaves them out. Questions taken out leave the exam; attempts are not touched.
create function public.sync_unit_test(
  p_unit_key text,
  p_section_id uuid,
  p_test jsonb,
  p_items jsonb,
  p_test_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_known public.content_unit_tests;
  v_refs jsonb;
  v_items jsonb;
  v_existing public.assessments;
  v_saved jsonb;
begin
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key for update;
  v_refs := public.save_pack_questions(
    jsonb_build_object('questions', coalesce(p_test -> 'questions', '[]'::jsonb)),
    coalesce(v_known.question_refs, '{}'::jsonb)
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', t.qid,
    'marks', coalesce((t.item ->> 'marks')::integer, (select q.marks from public.questions q where q.id = t.qid))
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

  if v_known.assessment_id is not null then
    select a.* into v_existing from public.assessments a where a.id = v_known.assessment_id;
    if v_existing.id is not null and (
      v_existing.kind <> 'exam' or v_existing.lesson_id is not null
      or v_existing.section_id is distinct from p_section_id
    ) then
      raise exception 'the recorded unit test is not an exam of this section' using errcode = '23514';
    end if;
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

-- Publishes a unit test once every lesson of its section is published (and the section has
-- lessons). Answers the number of lessons still waiting; the test is never unpublished here.
create function public.publish_unit_test(p_assessment_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_section uuid;
  v_waiting integer;
begin
  select a.section_id into v_section from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null;
  if v_section is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  select count(*) filter (where l.status <> 'published') + case when count(*) = 0 then 1 else 0 end
  into v_waiting
  from public.lessons l where l.section_id = v_section;
  if v_waiting = 0 then
    update public.assessments set published = true where id = p_assessment_id and not published;
  end if;
  return v_waiting;
end;
$$;

revoke all on function public.sync_unit_test(text, uuid, jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.publish_unit_test(uuid) from public, anon, authenticated;
grant execute on function public.sync_unit_test(text, uuid, jsonb, jsonb, text) to service_role;
grant execute on function public.publish_unit_test(uuid) to service_role;
