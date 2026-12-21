-- W206 (docs/adr/0117, 0116): a quiz added to a lesson that is already live is published with it.
-- A coming-soon lesson is published with no quiz; when its pack later brings one, the import made
-- the quiz with published = false (the flag of an existing quiz, or false), and
-- publish_content_lesson() publishes quizzes only when a lesson goes from draft to live. So the
-- filled lesson showed its video and notes but no quiz.
--
-- 1. save_pack_assessments(): a new quiz or exam of a live lesson is created published; an
--    existing one keeps its flag, so a quiz staff hid stays hidden. The rest is as in
--    20261214120000.
-- 2. Once: a lesson quiz that is not published, holds questions, has no attempt and was made after
--    its lesson was published is published (on the test project, the Factors quiz only).

create or replace function public.save_pack_assessments(p_lesson uuid, p_pack jsonb, p_refs jsonb)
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
        -- An existing quiz or exam keeps its flag (staff may have hidden it). A new one is live
        -- when its lesson already is: a coming-soon lesson filled later (adr 0117) shows it.
        'published', case when v_existing.id is not null then v_existing.published
          else coalesce((select l.status = 'published' from public.lessons l where l.id = p_lesson), false) end
      ),
      public.pack_assessment_items(p_pack, v_kind, p_refs),
      v_existing.id
    );
  end loop;
end;
$$;

revoke all on function public.save_pack_assessments(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.save_pack_assessments(uuid, jsonb, jsonb) to authenticated;

update public.assessments a set published = true
from public.lessons l
where a.lesson_id = l.id
  and a.kind = 'quiz'
  and not a.published
  and l.status = 'published'
  and l.published_at is not null
  and a.created_at > l.published_at
  and exists (select 1 from public.assessment_questions aq where aq.assessment_id = a.id)
  and not exists (select 1 from public.attempts t where t.assessment_id = a.id);
