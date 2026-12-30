-- Practise my mistakes (docs/adr/0160): the questions of lesson quizzes a kid last answered wrong, asked
-- again until one is answered right. A quiz attempt stays as it was handed in: practice changes no
-- attempt, no grade and no completion, so it keeps its own small table.

-- The latest practice answer of each question. Written by practice-mistakes only.
create table public.practice_answers (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (kid_id, question_id)
);
create index practice_answers_question_idx on public.practice_answers (question_id);
comment on table public.practice_answers is
  'The latest practice answer of a kid to each question they once got wrong (docs/adr/0160). Functions only.';
alter table public.practice_answers enable row level security;
revoke all on public.practice_answers from anon, authenticated;
grant all on public.practice_answers to service_role;
create policy strong_session on public.practice_answers as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The open mistakes of one kid: the last quiz answer to the question was wrong, and no practice
-- answer after it was right. Only questions still in a published quiz of a lesson the kid may open.
-- Exams are left out: their questions belong to no quiz, and an exam may still be taken again.
create function public.open_mistakes(p_kid uuid)
returns table (question_id uuid, lesson_id uuid, attempt_id uuid, marks integer, missed_at timestamptz, practised_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with latest as (
    select distinct on (aa.question_id)
      aa.question_id, s.lesson_id, aa.attempt_id, aq.marks, aa.answered_at, aa.is_correct
    from public.attempts a
    join public.assessments s
      on s.id = a.assessment_id and s.kind = 'quiz' and s.published and s.lesson_id is not null
    join public.attempt_answers aa on aa.attempt_id = a.id
    join public.assessment_questions aq
      on aq.assessment_id = s.id and aq.question_id = aa.question_id
    where a.kid_id = p_kid
    order by aa.question_id, aa.answered_at desc, aa.attempt_id
  ), missed as (
    select l.*, p.answered_at as practised_at
    from latest l
    left join public.practice_answers p on p.kid_id = p_kid and p.question_id = l.question_id
    where l.is_correct is false
      and not (p.question_id is not null and p.is_correct and p.answered_at > l.answered_at)
  ), open_lessons as materialized (
    -- The rule of can_access_lesson() for a kid. That function answers a signed-in caller about
    -- themselves only, and a parent reads the count of their kid.
    select m.lesson_id from (select distinct lesson_id from missed) m
    join public.lessons l on l.id = m.lesson_id
    where public.lesson_is_live(m.lesson_id) and (l.is_free or public.content_open_for(p_kid))
  )
  select m.question_id, m.lesson_id, m.attempt_id, m.marks, m.answered_at, m.practised_at
  from missed m
  join open_lessons o on o.lesson_id = m.lesson_id
$$;
comment on function public.open_mistakes(uuid) is
  'The quiz questions a kid last answered wrong and has not put right in practice (docs/adr/0160). Service role only.';
revoke all on function public.open_mistakes(uuid) from public, anon, authenticated;
grant execute on function public.open_mistakes(uuid) to service_role;

-- How many open mistakes each lesson has, for the kid and whoever may see the kid's progress.
create function public.kid_mistakes(p_kid uuid)
returns table (lesson_id uuid, lesson_title text, mistakes integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select l.id, l.title, count(*)::integer
    from public.open_mistakes(p_kid) m
    join public.lessons l on l.id = m.lesson_id
    group by l.id, l.title
    order by count(*) desc, l.title, l.id;
end;
$$;
comment on function public.kid_mistakes(uuid) is
  'Open mistakes of a kid by lesson, most first (docs/adr/0160). For the kid, their parent, their teachers and admins.';
revoke all on function public.kid_mistakes(uuid) from public, anon;
grant execute on function public.kid_mistakes(uuid) to authenticated, service_role;
