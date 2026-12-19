-- Review of 19 Dec, night (P-11, docs/adr/0110): playback-token now opens a kid's lesson_progress
-- row, with nothing watched, when it gives the first playable token, so the first save_watch()
-- may keep what was watched since then instead of the slack alone. Such a row is not a start:
-- admin_section_usage() counts as started only the kids who watched something or completed the
-- lesson (v_lesson_progress already does, by watched_s). The comment in save_watch() says where
-- the allowance counts from; its code is unchanged.

create or replace function public.admin_section_usage()
returns table(subject_id uuid, subject_title text, section_id uuid, section_title text, lessons_live bigint, kids_started bigint, lessons_completed bigint, avg_exam_pct numeric)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with kids as (
    select k.id from public.profiles k where k.role = 'kid' and k.deactivated_at is null
  ),
  live as (
    select su.id as subject_id, su.title as subject_title, su.position as subject_position,
      s.id as section_id, s.title as section_title, s.position as section_position, l.id as lesson_id
    from public.sections s
    join public.subjects su on su.id = s.subject_id and su.published
    left join public.lessons l on l.section_id = s.id and l.status = 'published'
    where s.published
  ),
  shelf as (
    select lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position,
      count(distinct lv.lesson_id) as lessons_live
    from live lv
    group by lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position
  ),
  progress as (
    select lv.section_id,
      count(distinct lp.kid_id) filter (where lp.watched_s > 0 or lp.completed_at is not null)
        as kids_started,
      count(lp.completed_at) as lessons_completed
    from live lv
    join public.lesson_progress lp on lp.lesson_id = lv.lesson_id
    join kids on kids.id = lp.kid_id
    group by lv.section_id
  ),
  best as (
    select a.kid_id, s.lesson_id, max(100.0 * a.score / a.max_score) as pct
    from public.attempts a
    join kids on kids.id = a.kid_id
    join public.assessments s on s.id = a.assessment_id
    where s.kind = 'exam' and s.lesson_id is not null and a.status = 'submitted'
      and a.score is not null and a.max_score > 0
    group by a.kid_id, s.lesson_id
  ),
  exams as (
    select lv.section_id, round(avg(b.pct), 1) as avg_exam_pct
    from live lv
    join best b on b.lesson_id = lv.lesson_id
    group by lv.section_id
  )
  select
    sh.subject_id,
    sh.subject_title,
    sh.section_id,
    sh.section_title,
    sh.lessons_live,
    coalesce(p.kids_started, 0),
    coalesce(p.lessons_completed, 0),
    e.avg_exam_pct
  from shelf sh
  left join progress p on p.section_id = sh.section_id
  left join exams e on e.section_id = sh.section_id
  order by sh.subject_position, sh.subject_title, sh.section_position, sh.section_title;
end;
$$;

create or replace function public.save_watch(p_kid uuid, p_lesson uuid, p_ranges jsonb, p_position_s integer, p_rate numeric, p_slack_s integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.video_status;
  v_duration integer;
  v_incoming int4multirange;
  v_room integer;
  v_piece int4range;
  v_end integer;
  v_kept int4multirange := '{}';
  v_covered integer;
  r public.lesson_progress;
begin
  if jsonb_typeof(p_ranges) is distinct from 'array' or jsonb_array_length(p_ranges) > 500 then
    raise exception 'p_ranges must be an array of at most 500 ranges' using errcode = '22023';
  end if;
  if not public.can_access_lesson(p_kid, p_lesson) then
    return jsonb_build_object('outcome', 'forbidden');
  end if;
  select v.status, ceil(coalesce(v.duration_s, 0))::integer into v_status, v_duration
  from public.lesson_videos v where v.lesson_id = p_lesson;
  if v_status is distinct from 'ready' or v_duration <= 0 then
    return jsonb_build_object('outcome', 'no_video');
  end if;

  select coalesce(
    range_agg(int4range(least((e ->> 0)::integer, v_duration), least((e ->> 1)::integer, v_duration))),
    '{}'::int4multirange
  ) into v_incoming
  from jsonb_array_elements(p_ranges) e;

  insert into public.lesson_progress (kid_id, lesson_id) values (p_kid, p_lesson)
  on conflict (kid_id, lesson_id) do nothing;
  select * into r from public.lesson_progress lp
  where lp.kid_id = p_kid and lp.lesson_id = p_lesson
  for update;

  -- New coverage may grow at most as fast as the video can play since the row last changed, plus
  -- slack. playback-token opens a kid's row with the first playable token (docs/adr/0110), so a
  -- first save counts from then; a row made here, just now, has no elapsed time.
  v_room := p_slack_s
    + ceil(greatest(0, extract(epoch from (now() - r.updated_at))) * p_rate)::integer;
  for v_piece in select x from unnest(v_incoming - r.watched_ranges) as x order by lower(x) loop
    exit when v_room <= 0;
    v_end := least(upper(v_piece), lower(v_piece) + v_room);
    v_kept := v_kept + int4multirange(int4range(lower(v_piece), v_end));
    v_room := v_room - (v_end - lower(v_piece));
  end loop;

  r.watched_ranges := r.watched_ranges + v_kept;
  select coalesce(sum(upper(x) - lower(x)), 0)::integer into v_covered
  from unnest(r.watched_ranges * int4multirange(int4range(0, v_duration))) as x;

  update public.lesson_progress lp set
    watched_ranges = r.watched_ranges,
    watched_s = greatest(lp.watched_s, v_covered),
    watched_pct = greatest(lp.watched_pct, least(100, floor(10000.0 * v_covered / v_duration) / 100)),
    last_position_s = least(greatest(p_position_s, 0), v_duration)
  where lp.kid_id = p_kid and lp.lesson_id = p_lesson
  returning lp.* into r;

  return jsonb_build_object('outcome', 'ok', 'progress', to_jsonb(r) - 'watched_ranges');
end;
$$;
