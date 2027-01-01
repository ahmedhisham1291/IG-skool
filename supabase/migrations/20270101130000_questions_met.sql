-- The questions of an exam that a kid has met somewhere else (W543, docs/adr/0190). Quizzes and
-- exams hold copies of the same questions as rows of their own (docs/adr/0187, 0188), so they are
-- compared by what the kid sees: the type, the text, the choices in any order, and the picture.

create function public.questions_met(p_assessment uuid, p_kid uuid)
returns table (question_id uuid, met_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with shown as (
    select q.id, a.started_at as at
    from public.attempts a
    cross join lateral unnest(a.question_ids) as q(id)
    where a.kid_id = p_kid and a.assessment_id <> p_assessment
    union all
    select aa.question_id, aa.answered_at
    from public.attempts a
    join public.attempt_answers aa on aa.attempt_id = a.id
    where a.kid_id = p_kid and a.assessment_id <> p_assessment and a.question_ids is null
    union all
    select d.question_id, d.answered_at from public.daily_questions d
    where d.kid_id = p_kid and d.answered_at is not null
    union all
    select p.question_id, p.answered_at from public.placement_questions p
    where p.kid_id = p_kid and p.answered_at is not null
  ), last_shown as (
    select s.id, max(s.at) as at from shown s group by s.id
  ), met as materialized (
    select q.type, q.stem_md, q.options, coalesce(k.figure_source -> 'figure', q.figure) as figure, l.at
    from last_shown l
    join public.questions q on q.id = l.id
    left join public.question_keys k on k.question_id = q.id
  )
  select q.id, max(m.at)
  from public.assessment_questions aq
  join public.questions q on q.id = aq.question_id
  left join public.question_keys k on k.question_id = q.id
  join met m on m.stem_md = q.stem_md and m.type = q.type
  where aq.assessment_id = p_assessment
    and coalesce(k.figure_source -> 'figure', q.figure) is not distinct from m.figure
    and (select array_agg(o ->> 'text_md' order by o ->> 'text_md')
         from jsonb_array_elements(case when jsonb_typeof(q.options) = 'array' then q.options else '[]' end) o)
      is not distinct from
        (select array_agg(o ->> 'text_md' order by o ->> 'text_md')
         from jsonb_array_elements(case when jsonb_typeof(m.options) = 'array' then m.options else '[]' end) o)
  group by q.id
$$;
comment on function public.questions_met(uuid, uuid) is
  'The questions of an assessment that the kid has met in another quiz or exam, the daily challenge or the placement test, as the same row or a copy, with the last time (docs/adr/0190). For start-attempt only.';
revoke all on function public.questions_met(uuid, uuid) from public, anon, authenticated;
grant execute on function public.questions_met(uuid, uuid) to service_role;
