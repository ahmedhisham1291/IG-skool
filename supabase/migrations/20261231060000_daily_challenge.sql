-- The daily challenge (docs/adr/0172): five questions a day from the quizzes of lessons a kid finished,
-- the ones seen longest ago first. It touches no attempt and no grade.
create table public.daily_questions (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  question_id uuid not null references public.questions (id) on delete cascade,
  position smallint not null check (position between 1 and 5),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  marks integer not null,
  is_correct boolean,
  answered_at timestamptz,
  primary key (kid_id, day, question_id),
  check ((is_correct is null) = (answered_at is null))
);
create index daily_questions_question_idx on public.daily_questions (question_id);
create index daily_questions_lesson_idx on public.daily_questions (lesson_id);
create index daily_questions_attempt_idx on public.daily_questions (attempt_id);
comment on table public.daily_questions is
  'The five questions of a kid''s daily challenge and how they were answered (docs/adr/0172). Functions only.';
alter table public.daily_questions enable row level security;
revoke all on public.daily_questions from anon, authenticated;
grant all on public.daily_questions to service_role;
create policy strong_session on public.daily_questions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- What a challenge can ask: quiz questions the kid answered, still in a published quiz of a finished
-- lesson they may open. An open mistake is left to Master My Mistakes.
create function public.daily_pool(p_kid uuid)
returns table (question_id uuid, lesson_id uuid, attempt_id uuid, marks integer, seen_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with latest as (
    select distinct on (aa.question_id)
      aa.question_id, s.lesson_id, aa.attempt_id, aq.marks, aa.answered_at, aa.is_correct
    from public.attempts a
    join public.assessments s on s.id = a.assessment_id and s.kind = 'quiz' and s.published and s.lesson_id is not null
    join public.lesson_progress lp on lp.kid_id = a.kid_id and lp.lesson_id = s.lesson_id and lp.completed_at is not null
    join public.attempt_answers aa on aa.attempt_id = a.id
    join public.assessment_questions aq on aq.assessment_id = s.id and aq.question_id = aa.question_id
    where a.kid_id = p_kid and a.status = 'submitted'
    order by aa.question_id, aa.answered_at desc, aa.attempt_id
  ), open_lessons as materialized (
    select m.lesson_id from (select distinct lesson_id from latest) m
    join public.lessons l on l.id = m.lesson_id
    where public.lesson_is_live(m.lesson_id) and (l.is_free or public.content_open_for(p_kid))
  )
  select l.question_id, l.lesson_id, l.attempt_id, l.marks,
    greatest(l.answered_at, (select max(d.day)::timestamptz from public.daily_questions d
      where d.kid_id = p_kid and d.question_id = l.question_id))
  from latest l join open_lessons o on o.lesson_id = l.lesson_id
  where l.is_correct
$$;
revoke all on function public.daily_pool(uuid) from public, anon, authenticated;
grant execute on function public.daily_pool(uuid) to service_role;

-- Today's five, chosen at the first call of the day: one of each lesson before a second one of any.
-- Fewer than five in the pool: no challenge yet, no row.
create function public.draw_daily_questions(p_kid uuid)
returns setof public.daily_questions
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone public.study_zone())::date;
begin
  -- Two phones, or two taps, draw the same five.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('daily:' || p_kid::text, 0));
  if not exists (select 1 from public.daily_questions d where d.kid_id = p_kid and d.day = v_today) then
    insert into public.daily_questions (kid_id, day, question_id, position, lesson_id, attempt_id, marks)
    with ranked as (
      select p.*, row_number() over (partition by p.lesson_id order by p.seen_at, p.question_id) as turn
      from public.daily_pool(p_kid) p
    ), five as (
      select r.*, row_number() over (order by r.turn, r.seen_at, r.question_id) as place from ranked r
    )
    select p_kid, v_today, f.question_id, f.place, f.lesson_id, f.attempt_id, f.marks from five f
    where f.place <= 5 and (select count(*) from five) >= 5;
  end if;
  return query select d.* from public.daily_questions d
    where d.kid_id = p_kid and d.day = v_today order by d.position;
end;
$$;
comment on function public.draw_daily_questions(uuid) is
  'The daily challenge of a kid for today, drawn once (docs/adr/0172). Service role only.';
revoke all on function public.draw_daily_questions(uuid) from public, anon, authenticated;
grant execute on function public.draw_daily_questions(uuid) to service_role;

-- For the home: whether there is a challenge today and how far it is. It draws nothing.
create function public.my_daily_challenge()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_kid uuid := public.assert_strong_user();
  v_today date := (now() at time zone public.study_zone())::date;
  v_total integer;
  v_answered integer;
  v_right integer;
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has a challenge' using errcode = '42501';
  end if;
  select count(*), count(d.is_correct), count(*) filter (where d.is_correct)
    into v_total, v_answered, v_right
  from public.daily_questions d where d.kid_id = v_kid and d.day = v_today;
  if v_total = 0 then
    select least(5, count(*)) into v_total from public.daily_pool(v_kid);
    if v_total < 5 then v_total := 0; end if;
  end if;
  return jsonb_build_object('total', v_total, 'answered', v_answered, 'right', v_right);
end;
$$;
comment on function public.my_daily_challenge() is
  'Today''s challenge of the signed-in kid: how many questions, answered and right; no question yet, 0 (docs/adr/0172).';
revoke all on function public.my_daily_challenge() from public, anon;
grant execute on function public.my_daily_challenge() to authenticated, service_role;

-- The challenge finished: 15 points, whatever was right.
alter table public.point_events drop constraint point_events_kind_check;
alter table public.point_events add constraint point_events_kind_check
  check (kind in ('lesson', 'quiz', 'mistake', 'week', 'challenge'));
create function public.points_for_challenge()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.daily_questions d
    where d.kid_id = new.kid_id and d.day = new.day and d.is_correct is null) then
    perform public.award_points(new.kid_id, 'challenge', new.day::text, 15);
  end if;
  return null;
end;
$$;
revoke all on function public.points_for_challenge() from public, anon, authenticated;
create trigger daily_questions_points after update of is_correct on public.daily_questions
  for each row execute function public.points_for_challenge();

-- As before, and a finished challenge makes a day of study too.
create or replace function public.kid_study_days(p_kid uuid, p_zone text)
returns table (day date)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_since timestamptz := now() - interval '400 days';
begin
  perform public.assert_can_see_kid(p_kid);
  if p_zone is null or length(p_zone) > 64 then
    raise exception 'not a time zone' using errcode = '22023';
  end if;
  -- An unknown name ends here with the same code, whatever the kid studied.
  perform now() at time zone p_zone;
  return query
    select (lp.completed_at at time zone p_zone)::date from public.lesson_progress lp
      where lp.kid_id = p_kid and lp.completed_at >= v_since
    union
    select (a.submitted_at at time zone p_zone)::date from public.attempts a
      where a.kid_id = p_kid and a.status = 'submitted' and a.score > 0 and a.submitted_at >= v_since
    union
    select (pa.answered_at at time zone p_zone)::date from public.practice_answers pa
      where pa.kid_id = p_kid and pa.is_correct and pa.answered_at >= v_since
      group by 1 having count(*) >= 3
    union
    select (max(d.answered_at) at time zone p_zone)::date from public.daily_questions d
      where d.kid_id = p_kid and d.day >= v_since::date
      group by d.day having bool_and(d.is_correct is not null)
    order by 1;
end;
$$;
