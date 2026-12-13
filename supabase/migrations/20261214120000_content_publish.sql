-- W48 Publishing lessons from the repository (docs/CONTENT_PIPELINE.md, docs/adr/0052).
--
-- The `content-publish` function imports a lesson folder of content/ the same way as the panel's
-- Lesson packs page, then keeps it in step: a changed pack updates the same lesson, the same
-- questions (matched by their `ref` in the pack) and the same quiz and exam, so attempts, answers
-- and grades already made keep pointing at rows that still exist. Nothing a kid made is deleted.
--
-- 1. import_lesson_pack keeps its behaviour, but its body moves into two building blocks that the
--    update path uses too, so the rule of how a pack becomes questions and assessments lives once:
--    save_pack_questions (a pack's questions, new or matched by ref) and save_pack_assessments
--    (the quiz and the exam of a lesson, new or updated in place).
-- 2. sync_lesson_pack updates an imported lesson from a newer pack. Service role only.
-- 3. content_sources records which repository folder made which lesson, with content hashes so an
--    unchanged lesson is skipped; content_publish_tokens holds the hash of the short-lived key of
--    one publishing run (the workflow writes it, the function checks it). Service role only.

-- Building blocks ------------------------------------------------------------------------------

-- The quiz or exam items of a pack: question ids by ref, the item's marks or the question's own.
create function public.pack_assessment_items(p_pack jsonb, p_kind text, p_refs jsonb)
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
    )
  ) order by ord), '[]'::jsonb)
  from jsonb_array_elements(coalesce(p_pack -> p_kind -> 'questions', '[]'::jsonb))
    with ordinality as t(item, ord);
$$;

-- Saves every question of a pack. A ref found in p_refs whose question still exists is updated
-- in place (same id); any other ref becomes a new question. Answers the ref -> id map.
create function public.save_pack_questions(p_pack jsonb, p_refs jsonb)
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
    v_qid := public.save_question(
      v_question - 'answer_key' - 'solution_md' - 'ref' - 'image_path',
      v_question -> 'answer_key',
      v_question ->> 'solution_md',
      v_known
    );
    v_refs := v_refs || jsonb_build_object(v_question ->> 'ref', v_qid);
  end loop;
  return v_refs;
end;
$$;

-- Saves the quiz and the exam of a lesson from a pack. An assessment the lesson already has is
-- updated in place and keeps its published state; an exam keeps its time limit and attempts when
-- the pack leaves them out. Questions leave both lists before any is added, so a question can move
-- between the quiz and the exam. A kind the pack no longer has is unpublished, never deleted.
create function public.save_pack_assessments(p_lesson uuid, p_pack jsonb, p_refs jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kind text;
  v_assessment jsonb;
  v_existing public.assessments;
  v_items jsonb;
begin
  foreach v_kind in array array['quiz', 'exam'] loop
    v_items := public.pack_assessment_items(p_pack, v_kind, p_refs);
    delete from public.assessment_questions aq
    using public.assessments a
    where aq.assessment_id = a.id and a.lesson_id = p_lesson and a.kind = v_kind::public.assessment_kind
      and aq.question_id not in (
        select (i ->> 'question_id')::uuid from jsonb_array_elements(v_items) i
        where i ->> 'question_id' is not null
      );
  end loop;

  foreach v_kind in array array['quiz', 'exam'] loop
    v_assessment := p_pack -> v_kind;
    select a.* into v_existing from public.assessments a
    where a.lesson_id = p_lesson and a.kind = v_kind::public.assessment_kind
    order by a.created_at limit 1;
    if v_assessment is null or jsonb_typeof(v_assessment) = 'null' then
      if v_existing.id is not null then
        update public.assessments set published = false where id = v_existing.id;
      end if;
      continue;
    end if;
    perform public.save_assessment(
      jsonb_build_object(
        'kind', v_kind,
        'title', v_assessment ->> 'title',
        'lesson_id', p_lesson,
        'time_limit_s', case when v_kind = 'exam'
          then coalesce(v_assessment -> 'time_limit_s', to_jsonb(v_existing.time_limit_s)) end,
        'max_attempts', case when v_kind = 'exam'
          then coalesce(v_assessment -> 'max_attempts', to_jsonb(v_existing.max_attempts)) end,
        'published', coalesce(v_existing.published, false)
      ),
      public.pack_assessment_items(p_pack, v_kind, p_refs),
      v_existing.id
    );
  end loop;
end;
$$;

-- The panel's import, answering the ref -> question id map as well (the publishing function
-- keeps it to update the same questions later).
create function public.import_lesson_pack_with_refs(p_section_id uuid, p_pack jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_lesson uuid;
  v_refs jsonb;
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

  v_refs := public.save_pack_questions(p_pack, '{}'::jsonb);
  perform public.save_pack_assessments(v_lesson, p_pack, v_refs);
  return jsonb_build_object('lesson_id', v_lesson, 'refs', v_refs);
end;
$$;

-- Unchanged for the panel: a new draft lesson, new questions, an unpublished quiz and exam.
create or replace function public.import_lesson_pack(p_section_id uuid, p_pack jsonb)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select (public.import_lesson_pack_with_refs(p_section_id, p_pack) ->> 'lesson_id')::uuid;
$$;

-- Updates an imported lesson from a newer pack: its text and lab, its questions by ref, its quiz
-- and exam in place. Its status, position, video and pictures are left as they are. Questions
-- that left the pack stay in the bank (old answers point at them) and leave the quiz and exam.
create function public.sync_lesson_pack(p_lesson_id uuid, p_pack jsonb, p_refs jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_refs jsonb;
begin
  update public.lessons set
    title = p_pack -> 'lesson' ->> 'title',
    summary = coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    notes_md = coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    lab_slug = p_pack -> 'lesson' ->> 'lab_slug'
  where id = p_lesson_id;
  if not found then
    raise exception 'lesson not found' using errcode = 'P0002';
  end if;
  v_refs := public.save_pack_questions(p_pack, p_refs);
  perform public.save_pack_assessments(p_lesson_id, p_pack, v_refs);
  return v_refs;
end;
$$;

revoke all on function public.pack_assessment_items(jsonb, text, jsonb) from public, anon;
revoke all on function public.save_pack_questions(jsonb, jsonb) from public, anon;
revoke all on function public.save_pack_assessments(uuid, jsonb, jsonb) from public, anon;
revoke all on function public.import_lesson_pack_with_refs(uuid, jsonb) from public, anon;
revoke all on function public.sync_lesson_pack(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.pack_assessment_items(jsonb, text, jsonb) to authenticated;
grant execute on function public.save_pack_questions(jsonb, jsonb) to authenticated;
grant execute on function public.save_pack_assessments(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.import_lesson_pack_with_refs(uuid, jsonb) to authenticated;
grant execute on function public.sync_lesson_pack(uuid, jsonb, jsonb) to service_role;

-- State of the publishing runs -------------------------------------------------------------------

create table public.content_sources (
  source_key text primary key
    constraint content_sources_key_format check (
      char_length(source_key) <= 200
      and source_key ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$'),
  lesson_id uuid not null unique references public.lessons (id) on delete cascade,
  pack_hash text check (pack_hash ~ '^[0-9a-f]{64}$'),
  question_refs jsonb not null default '{}'::jsonb check (jsonb_typeof(question_refs) = 'object'),
  video_hash text check (video_hash ~ '^[0-9a-f]{64}$'),
  video_upload_id text check (char_length(video_upload_id) <= 128),
  captions_hash text check (captions_hash ~ '^[0-9a-f]{64}$'),
  updated_at timestamptz not null default now()
);
comment on table public.content_sources is
  'Which content/ folder made which lesson, with the hashes of what was last imported, uploaded (and the Mux upload that carried it) and captioned (W48). A lesson video whose upload is not video_upload_id was made by hand and is kept. Written only by content-publish.';

create table public.content_publish_tokens (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint content_publish_tokens_short check (expires_at <= created_at + interval '3 hours')
);
comment on table public.content_publish_tokens is
  'SHA-256 of the key of one publishing run, written by the Publish lessons workflow and removed at its end (W48).';

create trigger content_sources_updated_at before update on public.content_sources
  for each row execute function public.set_updated_at();

alter table public.content_sources enable row level security;
alter table public.content_publish_tokens enable row level security;
revoke all on public.content_sources, public.content_publish_tokens from anon, authenticated;
create policy strong_session on public.content_sources as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.content_publish_tokens as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
