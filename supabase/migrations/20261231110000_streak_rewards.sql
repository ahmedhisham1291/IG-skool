-- Rewards for a daily streak (docs/adr/0179): points at 3, 7, 14, 30, 60 and 100 days of study in a row,
-- on top of the 200 points a day. They count towards the parent's gift like all points.

-- The rule of a study day in one place, for the reader below and for the streak itself.
create function public.study_days_of(p_kid uuid, p_zone text)
returns table (day date)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_since timestamptz := now() - interval '400 days';
begin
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
comment on function public.study_days_of(uuid, text) is
  'The days of the last 400 on which a kid studied (docs/adr/0170), for functions that have checked who asks. Service role only.';
revoke all on function public.study_days_of(uuid, text) from public, anon, authenticated;
grant execute on function public.study_days_of(uuid, text) to service_role;

create or replace function public.kid_study_days(p_kid uuid, p_zone text)
returns table (day date)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  if p_zone is null or length(p_zone) > 64 then
    raise exception 'not a time zone' using errcode = '22023';
  end if;
  -- An unknown name ends here with the same code, whatever the kid studied.
  perform now() at time zone p_zone;
  return query select d.day from public.study_days_of(p_kid, p_zone) d order by d.day;
end;
$$;

-- The days of the streak that today adds to; 0 while today is no study day yet. As streakState() in
-- the phone app counts: two missed days of a week that begins on Sunday are rest days.
create function public.streak_with_today(p_kid uuid)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone public.study_zone())::date;
  v_days date[] := array(select d.day from public.study_days_of(p_kid, public.study_zone()) d);
  v_first date := (select min(d) from unnest(v_days) d);
  v_missed integer := 0;
  v_count integer := 0;
begin
  if not (v_today = any (v_days)) then return 0; end if;
  for i in 0 .. v_today - v_first loop
    -- Read backwards, a week starts with its Saturday.
    if extract(dow from v_today - i) = 6 then v_missed := 0; end if;
    if (v_today - i) = any (v_days) then
      v_count := v_count + 1;
    else
      v_missed := v_missed + 1;
      exit when v_missed > 2;
    end if;
  end loop;
  return v_count;
end;
$$;
comment on function public.streak_with_today(uuid) is
  'How many study days the streak of a kid has with today, 0 before today is one (docs/adr/0179). Service role only.';
revoke all on function public.streak_with_today(uuid) from public, anon, authenticated;
grant execute on function public.streak_with_today(uuid) to service_role;

alter table public.point_events drop constraint point_events_kind_check;
alter table public.point_events add constraint point_events_kind_check
  check (kind in ('lesson', 'quiz', 'mistake', 'week', 'challenge', 'streak'));
alter table public.point_events drop constraint point_events_points_check;
alter table public.point_events add constraint point_events_points_check check (points between 0 and 1000);

-- As before, and a streak reward is neither cut by the limit of a day nor counted in it.
create or replace function public.award_points(p_kid uuid, p_kind text, p_ref text, p_points integer)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_today integer;
  v_gift uuid;
begin
  select coalesce(sum(e.points), 0) into v_today from public.point_events e
  where e.kid_id = p_kid and e.kind <> 'streak'
    and e.earned_at >= (date_trunc('day', now() at time zone public.study_zone()) at time zone public.study_zone());
  insert into public.point_events (kid_id, kind, ref, points)
  values (p_kid, p_kind, p_ref,
    case when p_kind = 'streak' then p_points else greatest(0, least(p_points, 200 - v_today)) end)
  on conflict (kid_id, kind, ref) do nothing;
  if not found then return; end if;
  update public.gifts g set reached_at = now()
  where g.kid_id = p_kid and g.given_at is null and g.reached_at is null and g.points <= public.points_left(p_kid)
  returning g.id into v_gift;
  if v_gift is not null then
    perform public.raise_notification_event('gift_reached', v_gift);
  end if;
end;
$$;
comment on function public.award_points(uuid, text, text, integer) is
  'Gives a kid points once for a thing, at most 200 a day besides streak rewards (docs/adr/0171, 0179). Called by triggers.';

-- The day that brings a streak to one of these numbers pays, once. The phone shows the same numbers:
-- STREAK_REWARDS in packages/shared, held together by a test there.
create function public.points_for_streak()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_points integer;
begin
  select r.points into v_points
  from (values (3, 20), (7, 50), (14, 100), (30, 250), (60, 500), (100, 1000)) r (days, points)
  where r.days = public.streak_with_today(new.kid_id);
  if found then
    perform public.award_points(new.kid_id, 'streak', (now() at time zone public.study_zone())::date::text, v_points);
  end if;
  return null;
end;
$$;
revoke all on function public.points_for_streak() from public, anon, authenticated;
create trigger lesson_progress_streak after insert or update of completed_at on public.lesson_progress
  for each row when (new.completed_at is not null) execute function public.points_for_streak();
create trigger attempts_streak after insert or update of status on public.attempts
  for each row when (new.status = 'submitted' and new.score > 0) execute function public.points_for_streak();
create trigger practice_answers_streak after insert or update of is_correct on public.practice_answers
  for each row when (new.is_correct) execute function public.points_for_streak();
create trigger daily_questions_streak after update of is_correct on public.daily_questions
  for each row when (new.is_correct is not null) execute function public.points_for_streak();
