-- A quiz question that was right only after help waits in Master My Mistakes (docs/adr/0178), until the kid
-- gets it right without help.

-- Which help was used: in the quiz before the answer (in_practice false), or later, while the kid
-- tries the question again. A row of practice is taken away by the answer it helped.
create table public.question_help (
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  in_practice boolean not null,
  asked_at timestamptz not null default now(),
  primary key (attempt_id, question_id, in_practice)
);
create index question_help_question_idx on public.question_help (question_id);
comment on table public.question_help is
  'Quiz questions a kid read a hint or the method of (docs/adr/0178). Functions only.';
alter table public.question_help enable row level security;
revoke all on public.question_help from anon, authenticated;
grant all on public.question_help to service_role;
create policy strong_session on public.question_help as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The open mistakes of one kid: the last quiz answer to the question was wrong, or right after help,
-- and no practice answer after it was right without help (practice-mistakes stores one with help as
-- not right). The rest is as in docs/adr/0160.
create or replace function public.open_mistakes(p_kid uuid)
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
    where (l.is_correct is false or exists (
        select 1 from public.question_help h
        where h.attempt_id = l.attempt_id and h.question_id = l.question_id and not h.in_practice
      ))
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
  'The quiz questions a kid last answered wrong, or right only after help, and has not put right in practice without help (docs/adr/0160, 0178). Service role only.';
