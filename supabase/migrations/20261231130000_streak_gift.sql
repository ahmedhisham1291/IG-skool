-- A gift for a streak (docs/adr/0181), beside the gift for points: a parent promises it for a number of
-- study days in a row. It costs no points. One of each kind is open at a time.

alter table public.gifts alter column points drop not null;
alter table public.gifts add column streak_days smallint check (streak_days between 3 and 365);
alter table public.gifts add constraint gifts_one_goal_check check (num_nonnulls(points, streak_days) = 1);
drop index public.gifts_one_open_idx;
create unique index gifts_one_open_idx on public.gifts (kid_id) where given_at is null and streak_days is null;
create unique index gifts_one_open_streak_idx on public.gifts (kid_id) where given_at is null and streak_days is not null;
comment on table public.gifts is
  'A gift a parent promised for points or for a streak, and when it was reached and given (docs/adr/0171, 0181). Written by set_gift(), set_streak_gift(), remove_gift() and give_gift().';

-- The study days of the run that ends on a day, as runTo() in the phone app counts them (docs/adr/0170):
-- two missed days of a week that begins on Sunday are rest days.
create function public.streak_to(p_kid uuid, p_last date)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days date[] := array(select d.day from public.study_days_of(p_kid, public.study_zone()) d);
  v_first date := (select min(d) from unnest(v_days) d);
  v_missed integer := 0;
  v_count integer := 0;
begin
  if v_first is null then return 0; end if;
  for i in 0 .. p_last - v_first loop
    -- Read backwards, a week starts with its Saturday.
    if extract(dow from p_last - i) = 6 then v_missed := 0; end if;
    if (p_last - i) = any (v_days) then
      v_count := v_count + 1;
    else
      v_missed := v_missed + 1;
      exit when v_missed > 2;
    end if;
  end loop;
  return v_count;
end;
$$;
comment on function public.streak_to(uuid, date) is
  'How many study days the run of a kid that ends on a day has (docs/adr/0170, 0181). Service role only.';
revoke all on function public.streak_to(uuid, date) from public, anon, authenticated;
grant execute on function public.streak_to(uuid, date) to service_role;

create or replace function public.streak_with_today(p_kid uuid)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone public.study_zone())::date;
begin
  if not exists (select 1 from public.study_days_of(p_kid, public.study_zone()) d where d.day = v_today) then
    return 0;
  end if;
  return public.streak_to(p_kid, v_today);
end;
$$;

-- As before, and the day that brings the streak to the promised number reaches the gift.
create or replace function public.points_for_streak()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days integer := public.streak_with_today(new.kid_id);
  v_points integer;
  v_gift uuid;
begin
  select r.points into v_points
  from (values (3, 20), (7, 50), (14, 100), (30, 250), (60, 500), (100, 1000)) r (days, points)
  where r.days = v_days;
  if found then
    perform public.award_points(new.kid_id, 'streak', (now() at time zone public.study_zone())::date::text, v_points);
  end if;
  update public.gifts g set reached_at = now()
  where g.kid_id = new.kid_id and g.given_at is null and g.reached_at is null and g.streak_days <= v_days
  returning g.id into v_gift;
  if v_gift is not null then
    perform public.raise_notification_event('gift_reached', v_gift);
  end if;
  return null;
end;
$$;

create or replace function public.kid_rewards(p_kid uuid)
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
      from public.gifts g where g.kid_id = p_kid and g.given_at is null and g.streak_days is null),
    'given', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'points', x.points, 'given_at', x.given_at) order by x.given_at desc)
      from (select * from public.gifts g where g.kid_id = p_kid and g.given_at is not null and g.streak_days is null order by g.given_at desc limit 20) x), '[]'),
    -- Apart from the two above, which phones with an older app read as gifts for points.
    'streak_gift', (select jsonb_build_object('title', g.title, 'days', g.streak_days, 'reached_at', g.reached_at)
      from public.gifts g where g.kid_id = p_kid and g.given_at is null and g.streak_days is not null),
    'given_streak', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'days', x.streak_days, 'given_at', x.given_at) order by x.given_at desc)
      from (select * from public.gifts g where g.kid_id = p_kid and g.given_at is not null and g.streak_days is not null order by g.given_at desc limit 20) x), '[]'));
end;
$$;
comment on function public.kid_rewards(uuid) is
  'The points a kid can still spend, the promised gifts and the last given ones (docs/adr/0171, 0181). For the kid, the parent and admins.';

-- As before, for the gift for points only.
create or replace function public.set_gift(p_kid uuid, p_title text, p_points integer)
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
  if exists (select 1 from public.gifts g where g.kid_id = p_kid and g.given_at is null
    and g.reached_at is not null and g.streak_days is null) then
    raise exception 'the kid has reached this gift' using errcode = '22023';
  end if;
  insert into public.gifts as g (kid_id, title, points) values (p_kid, v_title, p_points)
  on conflict (kid_id) where given_at is null and streak_days is null
  do update set title = excluded.title, points = excluded.points;
end;
$$;

-- It must ask for more days than the streak has now; today need not be studied yet.
create function public.set_streak_gift(p_kid uuid, p_title text, p_days integer)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_title text := btrim(p_title);
  v_today date := (now() at time zone public.study_zone())::date;
begin
  perform public.assert_parent_of(p_kid);
  if v_title is null or char_length(v_title) not between 1 and 60 or p_days is null
    or p_days not between 3 and 365
    or p_days <= greatest(public.streak_with_today(p_kid), public.streak_to(p_kid, v_today - 1)) then
    raise exception 'not a gift' using errcode = '22023';
  end if;
  if exists (select 1 from public.gifts g where g.kid_id = p_kid and g.given_at is null
    and g.reached_at is not null and g.streak_days is not null) then
    raise exception 'the kid has reached this gift' using errcode = '22023';
  end if;
  insert into public.gifts as g (kid_id, title, streak_days) values (p_kid, v_title, p_days)
  on conflict (kid_id) where given_at is null and streak_days is not null
  do update set title = excluded.title, streak_days = excluded.streak_days;
end;
$$;
comment on function public.set_streak_gift(uuid, text, integer) is
  'A parent promises their kid a gift for a streak, or changes it until it is reached (docs/adr/0181).';
revoke all on function public.set_streak_gift(uuid, text, integer) from public, anon;
grant execute on function public.set_streak_gift(uuid, text, integer) to authenticated, service_role;

-- With p_streak the gift for the streak; without it, as phones with an older app call them, the one for points.
drop function public.remove_gift(uuid);
create function public.remove_gift(p_kid uuid, p_streak boolean default false)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.assert_parent_of(p_kid);
  delete from public.gifts g
  where g.kid_id = p_kid and g.given_at is null and (g.streak_days is not null) = coalesce(p_streak, false);
end;
$$;
comment on function public.remove_gift(uuid, boolean) is
  'A parent takes back an open gift; the kid keeps the points and the streak (docs/adr/0171, 0181).';
revoke all on function public.remove_gift(uuid, boolean) from public, anon;
grant execute on function public.remove_gift(uuid, boolean) to authenticated, service_role;

drop function public.give_gift(uuid);
create function public.give_gift(p_kid uuid, p_streak boolean default false)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.assert_parent_of(p_kid);
  update public.gifts g set given_at = now()
  where g.kid_id = p_kid and g.given_at is null and g.reached_at is not null
    and (g.streak_days is not null) = coalesce(p_streak, false);
  if not found then
    raise exception 'no gift is reached' using errcode = '22023';
  end if;
end;
$$;
comment on function public.give_gift(uuid, boolean) is
  'A parent says that a reached gift was given; one for points spends its points (docs/adr/0171, 0181).';
revoke all on function public.give_gift(uuid, boolean) from public, anon;
grant execute on function public.give_gift(uuid, boolean) to authenticated, service_role;
