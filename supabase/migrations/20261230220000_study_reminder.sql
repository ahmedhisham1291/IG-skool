-- A study reminder (docs/adr/0164): the parent chooses the days and the time, and the kid's phone shows
-- it by itself. Days as Postgres counts them: 0 is Sunday. No day: no reminder. The time is minutes
-- after midnight on the kid's phone, on a half hour from 7:00 to 21:00: never at night.
alter table public.study_plans
  add column reminder_days smallint[] not null default '{}'
    check (reminder_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[] and cardinality(reminder_days) <= 7),
  add column reminder_minute smallint not null default 1080
    check (reminder_minute between 420 and 1260 and reminder_minute % 30 = 0);
comment on table public.study_plans is
  'What a kid plans to study: the weekly goal (docs/adr/0163) and the parent''s reminder (docs/adr/0164). No row: the defaults. Written by set_weekly_goal() and set_study_reminder().';

create function public.set_study_reminder(p_kid uuid, p_days integer[], p_minute integer)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.assert_strong_user();
  if p_kid is null or not (public.is_parent_of(p_kid) or public.is_admin()) then
    raise exception 'not allowed to change this kid''s reminder' using errcode = '42501';
  end if;
  if p_days is null or p_minute is null or cardinality(p_days) > 7
    or exists (select 1 from unnest(p_days) d where d is null or d not between 0 and 6)
    or p_minute not between 420 and 1260 or p_minute % 30 <> 0 then
    raise exception 'not a reminder' using errcode = '22023';
  end if;
  insert into public.study_plans as sp (kid_id, reminder_days, reminder_minute)
  values (p_kid, (select coalesce(array_agg(distinct d::smallint order by d::smallint), '{}') from unnest(p_days) d), p_minute)
  on conflict (kid_id) do update
    set reminder_days = excluded.reminder_days, reminder_minute = excluded.reminder_minute, updated_at = now();
end;
$$;
comment on function public.set_study_reminder(uuid, integer[], integer) is
  'A parent chooses when their kid is reminded to study; no day turns it off (docs/adr/0164).';
revoke all on function public.set_study_reminder(uuid, integer[], integer) from public, anon;
grant execute on function public.set_study_reminder(uuid, integer[], integer) to authenticated, service_role;
