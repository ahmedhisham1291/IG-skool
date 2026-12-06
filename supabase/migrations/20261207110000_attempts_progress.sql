-- W11 attempts and progress: the feedback of each marked answer, and two functions the Edge
-- Functions call with the service role so that scores and progress change in one statement.

alter table public.attempt_answers
  add column feedback text check (
    feedback is null or feedback in (
      'correct', 'incorrect', 'no_answer', 'invalid', 'precision', 'wrong_form',
      'missing_unit', 'wrong_unit', 'too_long'
    )
  );
comment on column public.attempt_answers.feedback is 'Why the marking engine marked the answer as it did (MARK_FEEDBACK in packages/shared).';

-- Recomputes the score of an open attempt from its stored answers and, with p_close, closes it
-- as submitted or expired at p_at. A closed attempt is returned unchanged, so a repeated call
-- never changes a result. The row lock serialises concurrent calls on one attempt.
create function public.score_attempt(
  p_attempt uuid,
  p_close public.attempt_status default null,
  p_at timestamptz default null
)
returns public.attempts
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r public.attempts;
begin
  if p_close = 'in_progress' then
    raise exception 'p_close must be submitted or expired' using errcode = '22023';
  end if;
  select * into r from public.attempts a where a.id = p_attempt for update;
  if not found or r.status <> 'in_progress' then
    return r;
  end if;
  update public.attempts a
  set
    score = least(
      (select coalesce(sum(aa.marks_awarded), 0) from public.attempt_answers aa where aa.attempt_id = p_attempt),
      coalesce(a.max_score, 'infinity'::numeric)
    ),
    status = coalesce(p_close, a.status),
    submitted_at = case when p_close is null then a.submitted_at else p_at end
  where a.id = p_attempt
  returning * into r;
  return r;
end;
$$;

-- Saves video progress without ever lowering it: watched time and percentage keep their
-- highest value, completion is set once and never cleared. A null argument keeps the stored value.
create function public.record_lesson_progress(
  p_kid uuid,
  p_lesson uuid,
  p_watched_s integer default null,
  p_watched_pct numeric default null,
  p_position_s integer default null,
  p_completed_at timestamptz default null
)
returns public.lesson_progress
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.lesson_progress as lp (kid_id, lesson_id, watched_s, watched_pct, last_position_s, completed_at)
  values (
    p_kid, p_lesson, coalesce(p_watched_s, 0), coalesce(p_watched_pct, 0), coalesce(p_position_s, 0), p_completed_at
  )
  on conflict (kid_id, lesson_id) do update set
    watched_s = greatest(lp.watched_s, coalesce(p_watched_s, lp.watched_s)),
    watched_pct = greatest(lp.watched_pct, coalesce(p_watched_pct, lp.watched_pct)),
    last_position_s = coalesce(p_position_s, lp.last_position_s),
    completed_at = coalesce(lp.completed_at, p_completed_at)
  returning lp.*;
$$;

revoke all on function
  public.score_attempt(uuid, public.attempt_status, timestamptz),
  public.record_lesson_progress(uuid, uuid, integer, numeric, integer, timestamptz)
from public, anon, authenticated;

grant execute on function
  public.score_attempt(uuid, public.attempt_status, timestamptz),
  public.record_lesson_progress(uuid, uuid, integer, numeric, integer, timestamptz)
to service_role;
