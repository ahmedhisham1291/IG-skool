-- A kid's weekly goal (docs/adr/0163): how many lessons they want to finish in a week. What was finished
-- is in lesson_progress already; only the wish is stored.
create table public.study_plans (
  kid_id uuid primary key references public.profiles (id) on delete cascade,
  weekly_goal smallint not null default 3 check (weekly_goal between 1 and 14),
  updated_at timestamptz not null default now()
);
comment on table public.study_plans is
  'What a kid plans to study (docs/adr/0163). No row: the default. Written by set_weekly_goal().';
alter table public.study_plans enable row level security;
revoke all on public.study_plans from anon, authenticated;
grant select on public.study_plans to authenticated;
grant all on public.study_plans to service_role;
create policy strong_session on public.study_plans as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy "study_plans: kid, parent, teacher, admin read" on public.study_plans for select to authenticated
  using ((select public.can_see_kid(kid_id)));

create function public.set_weekly_goal(p_goal integer)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_kid uuid := public.assert_strong_user();
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid sets their own goal' using errcode = '42501';
  end if;
  if p_goal is null or p_goal not between 1 and 14 then
    raise exception 'a goal is 1 to 14 lessons' using errcode = '22023';
  end if;
  insert into public.study_plans as sp (kid_id, weekly_goal) values (v_kid, p_goal)
  on conflict (kid_id) do update set weekly_goal = excluded.weekly_goal, updated_at = now();
  return p_goal;
end;
$$;
comment on function public.set_weekly_goal(integer) is
  'A kid sets how many lessons they want to finish in a week (docs/adr/0163).';
revoke all on function public.set_weekly_goal(integer) from public, anon;
grant execute on function public.set_weekly_goal(integer) to authenticated, service_role;
