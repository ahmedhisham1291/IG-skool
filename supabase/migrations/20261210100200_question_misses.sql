-- W23 Reports: the questions most often answered wrong (left over from W19). For admins with a
-- strong session, like the other reports. Counts the marked answers of active kids, in quizzes
-- and exams alike; a question nobody answered is not listed.
create function public.admin_question_misses(p_limit integer default 20)
returns table (
  question_id uuid,
  stem_md text,
  type text,
  where_used text,
  answers bigint,
  wrong bigint,
  wrong_pct numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with marked as (
    select aa.question_id, aa.is_correct
    from public.attempt_answers aa
    join public.attempts a on a.id = aa.attempt_id
    join public.profiles k on k.id = a.kid_id and k.role = 'kid' and k.deactivated_at is null
    where aa.is_correct is not null
  ),
  counts as (
    select m.question_id, count(*) as answers, count(*) filter (where not m.is_correct) as wrong
    from marked m
    group by m.question_id
  ),
  used as (
    select aq.question_id,
      string_agg(distinct l.title || ' (' || s.kind || ')', ', ' order by l.title || ' (' || s.kind || ')') as where_used
    from public.assessment_questions aq
    join public.assessments s on s.id = aq.assessment_id
    join public.lessons l on l.id = s.lesson_id
    group by aq.question_id
  )
  select c.question_id, q.stem_md, q.type::text, coalesce(u.where_used, ''), c.answers, c.wrong,
    round(100.0 * c.wrong / c.answers, 1)
  from counts c
  join public.questions q on q.id = c.question_id
  left join used u on u.question_id = c.question_id
  where c.wrong > 0
  order by c.wrong desc, round(100.0 * c.wrong / c.answers, 1) desc, c.question_id
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
end;
$$;

revoke all on function public.admin_question_misses(integer) from public, anon;
grant execute on function public.admin_question_misses(integer) to authenticated;
