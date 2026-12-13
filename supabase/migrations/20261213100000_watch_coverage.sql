-- W36: the 90% video rule counts coverage, not time (docs/adr/0031). lesson_progress keeps the
-- watched parts as a multirange of whole seconds, and save_watch() does a whole save-progress
-- in one call: access, the ready video, the union of the new ranges with the stored ones, the
-- rate cap on how fast coverage may grow, and the position. watched_s becomes the covered seconds.

alter table public.lesson_progress
  add column watched_ranges int4multirange not null default '{}'::int4multirange;

-- Rows saved before coverage existed: their watched time becomes the stretch from the start.
update public.lesson_progress
set watched_ranges = int4multirange(int4range(0, watched_s))
where watched_s > 0;

create function public.save_watch(
  p_kid uuid,
  p_lesson uuid,
  p_ranges jsonb,
  p_position_s integer,
  p_rate numeric,
  p_slack_s integer
)
returns jsonb
language plpgsql
volatile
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

  -- New coverage may grow at most as fast as the video can play since the last save, plus slack
  -- (a row made just now has no elapsed time).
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
  from unnest(r.watched_ranges) as x;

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

revoke all on function public.save_watch(uuid, uuid, jsonb, integer, numeric, integer)
from public, anon, authenticated;
grant execute on function public.save_watch(uuid, uuid, jsonb, integer, numeric, integer)
to service_role;
