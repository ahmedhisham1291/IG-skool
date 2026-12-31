-- Points for study and a parent's gift (docs/adr/0171). A kid earns points for work, never for a grade;
-- a parent promises a gift for a number of points and gives it themselves. The app pays nobody.

-- Days and weeks of points are those of the schools, not of a phone that can change its clock.
create function public.study_zone() returns text language sql immutable set search_path = ''
as $$ select 'Africa/Cairo' $$;
revoke all on function public.study_zone() from public, anon, authenticated;
grant execute on function public.study_zone() to service_role;

-- What a kid earned. Each lesson, quiz, question and week pays once. Written by triggers only.
create table public.point_events (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('lesson', 'quiz', 'mistake', 'week')),
  ref text not null check (char_length(ref) <= 40),
  points smallint not null check (points between 0 and 200),
  earned_at timestamptz not null default now(),
  primary key (kid_id, kind, ref)
);
create index point_events_kid_time_idx on public.point_events (kid_id, earned_at);
comment on table public.point_events is
  'The points a kid earned, once for each lesson, quiz, corrected question and week (docs/adr/0171).';
alter table public.point_events enable row level security;
revoke all on public.point_events from anon, authenticated;
grant all on public.point_events to service_role;
create policy strong_session on public.point_events as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The gifts a parent promised. One is open at a time; a given one stays as history and as spent points.
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60 and title = btrim(title)),
  points integer not null check (points between 50 and 20000),
  created_at timestamptz not null default now(),
  reached_at timestamptz,
  given_at timestamptz check (given_at is null or reached_at is not null)
);
create unique index gifts_one_open_idx on public.gifts (kid_id) where given_at is null;
create index gifts_kid_idx on public.gifts (kid_id, given_at);
comment on table public.gifts is
  'A gift a parent promised for points, and when it was reached and given (docs/adr/0171). Written by set_gift(), remove_gift() and give_gift().';
alter table public.gifts enable row level security;
revoke all on public.gifts from anon, authenticated;
grant all on public.gifts to service_role;
create policy strong_session on public.gifts as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Points earned and not spent on a gift that was given.
create function public.points_left(p_kid uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select (coalesce((select sum(e.points) from public.point_events e where e.kid_id = p_kid), 0)
    - coalesce((select sum(g.points) from public.gifts g where g.kid_id = p_kid and g.given_at is not null), 0))::integer
$$;
revoke all on function public.points_left(uuid) from public, anon, authenticated;
grant execute on function public.points_left(uuid) to service_role;

alter table public.notification_events drop constraint notification_events_kind_check;
alter table public.notification_events add constraint notification_events_kind_check check (
  kind in ('lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in', 'kid_added', 'kid_code_made',
    'password_changed', 'number_changed', 'email_changed', 'new_device', 'gift_reached'));

-- Pays once for a thing, up to 200 points a day, and tells the parent when the gift is reached.
create function public.award_points(p_kid uuid, p_kind text, p_ref text, p_points integer)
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
  where e.kid_id = p_kid
    and e.earned_at >= (date_trunc('day', now() at time zone public.study_zone()) at time zone public.study_zone());
  insert into public.point_events (kid_id, kind, ref, points)
  values (p_kid, p_kind, p_ref, greatest(0, least(p_points, 200 - v_today)))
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
  'Gives a kid points once for a thing, at most 200 a day (docs/adr/0171). Called by triggers.';
revoke all on function public.award_points(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.award_points(uuid, text, text, integer) to service_role;

-- A lesson finished: 20 points. The lesson that reaches the week's goal: 10 more for each lesson of the goal.
create function public.points_for_lesson()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sunday date;
  v_goal integer;
  v_done integer;
begin
  if new.completed_at is null or (tg_op = 'UPDATE' and old.completed_at is not null)
    or not exists (select 1 from public.lessons l where l.id = new.lesson_id and l.kind = 'lesson') then
    return null;
  end if;
  perform public.award_points(new.kid_id, 'lesson', new.lesson_id::text, 20);
  v_sunday := (now() at time zone public.study_zone())::date;
  v_sunday := v_sunday - extract(dow from v_sunday)::integer;
  v_goal := coalesce((select sp.weekly_goal from public.study_plans sp where sp.kid_id = new.kid_id), 3);
  select count(*) into v_done
  from public.lesson_progress lp join public.lessons l on l.id = lp.lesson_id and l.kind = 'lesson'
  where lp.kid_id = new.kid_id and lp.completed_at >= (v_sunday::timestamp at time zone public.study_zone());
  if v_done >= v_goal then
    perform public.award_points(new.kid_id, 'week', v_sunday::text, least(10 * v_goal, 100));
  end if;
  return null;
end;
$$;
revoke all on function public.points_for_lesson() from public, anon, authenticated;
create trigger lesson_progress_points after insert or update of completed_at on public.lesson_progress
  for each row execute function public.points_for_lesson();

-- A quiz of a lesson handed in with at least 70%, the first time: 10 points.
create function public.points_for_quiz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'submitted' and new.max_score > 0 and new.score >= 0.7 * new.max_score
    and (tg_op = 'INSERT' or old.status is distinct from 'submitted')
    and exists (select 1 from public.assessments s where s.id = new.assessment_id and s.kind = 'quiz') then
    perform public.award_points(new.kid_id, 'quiz', new.assessment_id::text, 10);
  end if;
  return null;
end;
$$;
revoke all on function public.points_for_quiz() from public, anon, authenticated;
create trigger attempts_points after insert or update of status on public.attempts
  for each row execute function public.points_for_quiz();

-- A mistake put right, once for each question: 5 points.
create function public.points_for_mistake()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_correct then
    perform public.award_points(new.kid_id, 'mistake', new.question_id::text, 5);
  end if;
  return null;
end;
$$;
revoke all on function public.points_for_mistake() from public, anon, authenticated;
create trigger practice_answers_points after insert or update of is_correct on public.practice_answers
  for each row execute function public.points_for_mistake();

-- Who may read a kid's points and gifts: the kid, the parent and an admin. A gift is a family matter.
create function public.kid_rewards(p_kid uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_kid is null or not public.strong_session()
    or not (public.is_parent_of(p_kid) or public.is_admin()
      or (p_kid = auth.uid() and public.current_app_role() = 'kid')) then
    raise exception 'not allowed to read this kid''s points' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'points', public.points_left(p_kid),
    'gift', (select jsonb_build_object('title', g.title, 'points', g.points, 'reached_at', g.reached_at)
      from public.gifts g where g.kid_id = p_kid and g.given_at is null),
    'given', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'points', x.points, 'given_at', x.given_at) order by x.given_at desc)
      from (select * from public.gifts g where g.kid_id = p_kid and g.given_at is not null order by g.given_at desc limit 20) x), '[]'));
end;
$$;
comment on function public.kid_rewards(uuid) is
  'The points a kid can still spend, the promised gift and the last given ones (docs/adr/0171). For the kid, the parent and admins.';
revoke all on function public.kid_rewards(uuid) from public, anon;
grant execute on function public.kid_rewards(uuid) to authenticated, service_role;

create function public.assert_parent_of(p_kid uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_strong_user();
  if p_kid is null or not public.is_parent_of(p_kid) then
    raise exception 'only the parent of this kid' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.assert_parent_of(uuid) from public, anon, authenticated;
grant execute on function public.assert_parent_of(uuid) to service_role;

-- Promises a gift, or changes the promise until it is reached. It must ask for more than the kid has.
create function public.set_gift(p_kid uuid, p_title text, p_points integer)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_title text := btrim(p_title);
begin
  perform public.assert_parent_of(p_kid);
  if v_title is null or char_length(v_title) not between 1 and 60 or p_points is null
    or p_points not between 50 and 20000 or p_points <= public.points_left(p_kid) then
    raise exception 'not a gift' using errcode = '22023';
  end if;
  if exists (select 1 from public.gifts g where g.kid_id = p_kid and g.given_at is null and g.reached_at is not null) then
    raise exception 'the kid has reached this gift' using errcode = '22023';
  end if;
  insert into public.gifts as g (kid_id, title, points) values (p_kid, v_title, p_points)
  on conflict (kid_id) where given_at is null do update set title = excluded.title, points = excluded.points;
end;
$$;
comment on function public.set_gift(uuid, text, integer) is
  'A parent promises their kid a gift for points, or changes it until it is reached (docs/adr/0171).';
revoke all on function public.set_gift(uuid, text, integer) from public, anon;
grant execute on function public.set_gift(uuid, text, integer) to authenticated, service_role;

create function public.remove_gift(p_kid uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.assert_parent_of(p_kid);
  delete from public.gifts g where g.kid_id = p_kid and g.given_at is null;
end;
$$;
comment on function public.remove_gift(uuid) is
  'A parent takes back the open gift; the kid keeps the points (docs/adr/0171).';
revoke all on function public.remove_gift(uuid) from public, anon;
grant execute on function public.remove_gift(uuid) to authenticated, service_role;

create function public.give_gift(p_kid uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.assert_parent_of(p_kid);
  update public.gifts g set given_at = now()
  where g.kid_id = p_kid and g.given_at is null and g.reached_at is not null;
  if not found then
    raise exception 'no gift is reached' using errcode = '22023';
  end if;
end;
$$;
comment on function public.give_gift(uuid) is
  'A parent says that the reached gift was given, which spends its points (docs/adr/0171).';
revoke all on function public.give_gift(uuid) from public, anon;
grant execute on function public.give_gift(uuid) to authenticated, service_role;

-- As before, with the parent of a kid who reached a gift.
create or replace function public.notification_audience(p_kind text, p_entity uuid)
returns table (user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  with targets as (
    -- Every kid who can open the lesson: a new lesson, or a file on the whole lesson.
    select o.id, false as with_parent
    from (
      select p_entity as lesson_id
      where p_kind = 'lesson_published' and public.lesson_completable(p_entity)
      union all
      select a.lesson_id from public.attachments a
      where p_kind = 'attachment_added' and a.id = p_entity and a.kid_id is null and a.class_id is null
    ) whole
    cross join lateral public.kids_who_can_open(whole.lesson_id) as o(id)
    union all
    -- A file for one kid, whose parent hears of it too, or for the kids of one class.
    select named.id, named.with_parent
    from public.attachments a
    cross join lateral (
      select a.kid_id as id, true as with_parent where a.kid_id is not null
      union all
      select m.kid_id, false from public.class_members m where a.kid_id is null and m.class_id = a.class_id
    ) named
    where p_kind = 'attachment_added' and a.id = p_entity
      and public.can_access_lesson(named.id, a.lesson_id)
    union all
    select t.kid_id, true
    from public.attempts t
    join public.assessments s on s.id = t.assessment_id and s.kind = 'exam'
    where p_kind = 'exam_result' and t.id = p_entity and t.status = 'submitted'
      and public.assessment_is_live(t.assessment_id)
  ),
  kids as (
    select k.id, k.display_name, k.parent_id, targets.with_parent
    from targets
    join public.profiles k on k.id = targets.id and k.role = 'kid' and k.deactivated_at is null
  )
  select kids.id, 'kid', kids.id, kids.display_name from kids
  union all
  select p.id, 'parent', kids.id, kids.display_name
  from kids
  join public.profiles p on p.id = kids.parent_id and p.role = 'parent' and p.deactivated_at is null
  where kids.with_parent
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.profiles k
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where k.role = 'kid' and k.deactivated_at is null and (
    (p_kind = 'kid_added' and k.id = p_entity)
    or (p_kind = 'gift_reached' and k.id = (select g.kid_id from public.gifts g where g.id = p_entity))
    or (p_kind = 'kid_code_made' and k.id::text = (
      select a.entity_id from public.audit_log a
      where a.id = p_entity and a.action = 'device_code.create_for_parent')))
  union all
  select p.id, 'self', null::uuid, null::text
  from public.audit_log a
  join public.profiles p on p.id::text = a.entity_id and p.deactivated_at is null
  where p_kind in ('password_changed', 'number_changed', 'email_changed', 'new_device')
    and a.id = p_entity and a.action = 'account.' || p_kind;
$$;
