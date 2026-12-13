-- Review of 13 Dec (B-2, B-3, B-5, A-5): progress summaries read one kid at a time, attachment
-- links follow the kid's school year, the year helpers answer for the caller only, and watched
-- coverage counts inside the current video only. Signatures, grants and results are unchanged.

-- B-2. kids_progress_summary() and class_lesson_progress() joined every kid to v_lesson_progress,
-- whose attempts are grouped per kid and lesson before any join: Postgres cannot push a join
-- condition into an aggregate, so each call read the attempts of every family (and ran their row
-- policy on each). Both now choose the visible kids first through indexed paths and read each
-- kid's lessons in a LATERAL subquery that is not flattened (an aggregate in the first, OFFSET 0 in
-- the second), so the kid id reaches the view as a parameter and the scans of attempts and
-- lesson_progress use their kid_id indexes. can_see_kid() still filters the chosen kids, so
-- nobody sees more or fewer kids than before.
create or replace function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
returns table (
  kid_id uuid,
  username text,
  display_name text,
  lessons_total integer,
  lessons_completed integer,
  completed_pct numeric,
  avg_best_exam_pct numeric,
  last_activity_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_subject uuid := p_subject;
  v_user uuid := (select auth.uid());
  v_role public.app_role := public.current_app_role();
begin
  if not public.strong_session() then
    raise exception 'a strong session is needed' using errcode = '42501';
  end if;
  if p_class is not null then
    if not (public.teaches_class(p_class) or public.is_admin()) then
      raise exception 'not allowed to read this class' using errcode = '42501';
    end if;
    select coalesce(v_subject, c.subject_id) into v_subject from public.classes c where c.id = p_class;
  end if;
  return query
    with candidates as (
      select cm.kid_id as id from public.class_members cm
      where p_class is not null and cm.class_id = p_class
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'kid' and k.id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'parent' and k.parent_id = v_user
      union
      select cm.kid_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where p_class is null and v_role = 'teacher' and c.teacher_id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'admin' and k.role = 'kid'
    )
    select
      k.id,
      k.username,
      k.display_name,
      s.n_total::integer,
      s.n_completed::integer,
      case when s.n_total = 0 then 0::numeric
           else round(100.0 * s.n_completed / s.n_total, 2) end,
      round(s.avg_exam, 2),
      s.last_at
    from candidates cd
    join public.profiles k on k.id = cd.id
    cross join lateral (
      select
        count(lp.lesson_id) as n_total,
        count(lp.completed_at) as n_completed,
        avg(lp.best_exam_pct) as avg_exam,
        max(lp.last_activity_at) as last_at
      from public.v_lesson_progress lp
      where lp.kid_id = k.id
        and (v_subject is null or lp.subject_id = v_subject)
        and public.lesson_completable(lp.lesson_id)
    ) s
    where k.role = 'kid'
      and k.deactivated_at is null
      and public.can_see_kid(k.id)
    order by k.display_name, k.username, k.id;
end;
$$;

create or replace function public.class_lesson_progress(p_class uuid)
returns setof public.v_lesson_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_class is null or not (public.strong_session() and (public.teaches_class(p_class) or public.is_admin())) then
    raise exception 'not allowed to read this class' using errcode = '42501';
  end if;
  return query
    select v.*
    from public.classes c
    join public.class_members cm on cm.class_id = c.id
    cross join lateral (
      select lp.* from public.v_lesson_progress lp
      where lp.kid_id = cm.kid_id and lp.subject_id = c.subject_id
      offset 0
    ) v
    where c.id = p_class
    order by v.kid_id, v.section_position, v.lesson_position, v.lesson_title, v.lesson_id;
end;
$$;

-- B-3. attachment-url reads the row with the service role, which skips the restrictive
-- school_year policy on attachments, so this rule is the only check there: a kid reads the
-- attachments of their own school year's lessons only, as the policy says.
create or replace function public.attachment_may_read(
  p_user uuid, p_lesson uuid, p_class uuid, p_kid uuid, p_created_by uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when u.role = 'admin' or p_created_by = p_user then true
      when u.role = 'editor' then p_class is null and p_kid is null
      when u.role = 'teacher' then
        case
          when p_class is not null then exists (
            select 1 from public.classes c where c.id = p_class and c.teacher_id = p_user)
          when p_kid is not null then exists (
            select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
            where cm.kid_id = p_kid and c.teacher_id = p_user)
          else public.lesson_is_live(p_lesson)
        end
      when u.role = 'kid' then public.lesson_is_live(p_lesson)
        and public.year_allows_lesson(p_user, p_lesson)
        and (
          (p_class is null and p_kid is null)
          or p_kid = p_user
          or (p_class is not null and exists (
            select 1 from public.class_members cm where cm.class_id = p_class and cm.kid_id = p_user))
        )
      when u.role = 'parent' then public.lesson_is_live(p_lesson) and (
        (p_class is null and p_kid is null)
        or (p_kid is not null and exists (
          select 1 from public.profiles k where k.id = p_kid and k.role = 'kid' and k.parent_id = p_user))
        or (p_class is not null and exists (
          select 1 from public.class_members cm join public.profiles k on k.id = cm.kid_id
          where cm.class_id = p_class and k.role = 'kid' and k.parent_id = p_user))
      )
      else false
    end
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
$$;

-- B-5. The year helpers are granted to authenticated for the content policies, which always pass
-- auth.uid(). A signed-in caller asking about another user gets false, so the helpers no longer
-- tell whether a uuid is a kid of a given year. Calls with no user in the request (the service
-- role through can_access_lesson and attachment_may_read, jobs, migrations) still answer for any
-- user. year_allows_section() and year_allows_lesson() end in year_allows_subject(), so the check
-- lives here once.
create or replace function public.year_allows_subject("user" uuid, subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select ((select auth.uid()) is null or (select auth.uid()) = year_allows_subject."user")
  and (
    not exists (
      select 1 from public.profiles p where p.id = year_allows_subject."user" and p.role = 'kid'
    )
    or exists (
      select 1
      from public.profiles p
      join public.subjects su on su.school_year = p.school_year
      where p.id = year_allows_subject."user" and p.role = 'kid' and su.id = year_allows_subject.subject
    )
  )
$$;

comment on function public.year_allows_subject(uuid, uuid) is
  'True when the user may see the subject by school year (only kids are limited). A signed-in caller gets an answer about themselves only; false for another user.';

-- A-5. Coverage stored beyond the end of a replaced, shorter video no longer counts: the covered
-- seconds are those inside [0, duration). watched_s and watched_pct still never go down, and the
-- per-save slack and rate bound is unchanged (adr 0031).
create or replace function public.save_watch(
  p_kid uuid, p_lesson uuid, p_ranges jsonb, p_position_s integer, p_rate numeric, p_slack_s integer
)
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
