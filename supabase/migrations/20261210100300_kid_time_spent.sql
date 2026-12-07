-- W23 "Time spent" on a child's page, from data the app already keeps, with no new tracking:
--   * video: the seconds of each lesson video watched, as save-progress records them (never more
--     than the video's length or the time that passed while it played);
--   * exams: the time from the start of each closed exam to its submission, never past its
--     deadline.
-- Quizzes have no time limit and may stay open for days, so their time is not counted; the app
-- says so next to the figure.
create function public.kid_time_spent(p_kid uuid)
returns table (video_s bigint, exam_s bigint, exams integer)
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select
      coalesce((select sum(lp.watched_s) from public.lesson_progress lp where lp.kid_id = p_kid), 0)::bigint,
      coalesce((
        select sum(greatest(0, extract(epoch from (
          least(coalesce(a.submitted_at, a.deadline_at), coalesce(a.deadline_at, a.submitted_at)) - a.started_at
        ))))
        from public.attempts a
        join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
        where a.kid_id = p_kid and a.status in ('submitted', 'expired')
      ), 0)::bigint,
      (select count(*) from public.attempts a
         join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
       where a.kid_id = p_kid and a.status in ('submitted', 'expired'))::integer;
end;
$$;

revoke all on function public.kid_time_spent(uuid) from public, anon;
grant execute on function public.kid_time_spent(uuid) to authenticated;
