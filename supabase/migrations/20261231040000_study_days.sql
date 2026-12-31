-- The daily streak (docs/adr/0170): the days a kid really studied, in the time zone of the asking phone.
-- A day counts with a finished lesson, a quiz or an exam handed in with at least one mark, or three
-- mistakes put right. Opening the app is not studying. Nothing is stored: the dates are there already.
create function public.kid_study_days(p_kid uuid, p_zone text)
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
    order by 1;
end;
$$;
comment on function public.kid_study_days(uuid, text) is
  'The days of the last 400 on which a kid studied (docs/adr/0170). For the kid, their parent, their teachers and admins.';
revoke all on function public.kid_study_days(uuid, text) from public, anon;
grant execute on function public.kid_study_days(uuid, text) to authenticated, service_role;
