-- What a kid finished in a lab (docs/adr/0199): kept, so that the lab goes on where it stopped, and 10
-- points once when every question of it is done. A lab is never graded and never required.
create table public.lab_progress (
  kid_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  done smallint not null check (done >= 0),
  total smallint not null check (total between 1 and 500),
  tasks text check (tasks ~ '^[01]+$' and char_length(tasks) = total),
  finished_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (kid_id, lesson_id),
  check (done <= total)
);
create index lab_progress_lesson_idx on public.lab_progress (lesson_id);
comment on table public.lab_progress is
  'The questions a kid finished in the lab of a lesson: the most at once (done), and which ones now (tasks, 1 for a finished one; null for a lab that cannot go on where it stopped). Written by save_lab_progress() only (docs/adr/0199).';
alter table public.lab_progress enable row level security;
revoke all on public.lab_progress from anon, authenticated;
grant all on public.lab_progress to service_role;
create policy strong_session on public.lab_progress as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

alter table public.point_events drop constraint point_events_kind_check;
alter table public.point_events add constraint point_events_kind_check
  check (kind in ('lesson', 'quiz', 'mistake', 'week', 'challenge', 'streak', 'lab'));

create function public.save_lab_progress(p_slug text, p_done integer, p_total integer, p_tasks text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_kid uuid := public.assert_strong_user();
  v_lesson uuid;
  v_was_finished boolean;
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has lab progress' using errcode = '42501';
  end if;
  if p_slug is null or char_length(p_slug) > 80 or p_done is null or p_total is null
    or p_total not between 1 and 500 or p_done not between 0 and p_total
    or (p_tasks is not null and (char_length(p_tasks) <> p_total or p_tasks !~ '^[01]+$'
      or char_length(replace(p_tasks, '0', '')) <> p_done)) then
    raise exception 'not the progress of a lab' using errcode = '22023';
  end if;
  if not public.check_rate_limit('lab-progress:' || v_kid::text, 120, 60) then
    raise exception 'too many calls' using errcode = '54000';
  end if;
  -- The labs of the chapter lab and of recap items: the lesson is published, complete or not.
  select l.id into v_lesson
  from public.lessons l join public.v_lesson_state v on v.lesson_id = l.id
  where l.lab_slug = p_slug and v.published and v.in_use
  order by l.id limit 1;
  if v_lesson is null then
    raise exception 'no such lab' using errcode = 'P0002';
  end if;
  select p.finished_at is not null into v_was_finished
  from public.lab_progress p where p.kid_id = v_kid and p.lesson_id = v_lesson for update;
  insert into public.lab_progress as p (kid_id, lesson_id, done, total, tasks, finished_at)
  values (v_kid, v_lesson, p_done, p_total, p_tasks, case when p_done = p_total then now() end)
  on conflict (kid_id, lesson_id) do update set
    -- A lab that was changed since has other questions: what was done before says nothing of them.
    done = case when p.total = excluded.total then greatest(p.done, excluded.done) else excluded.done end,
    total = excluded.total,
    tasks = excluded.tasks,
    finished_at = coalesce(p.finished_at, excluded.finished_at),
    updated_at = now();
  if p_done = p_total and not coalesce(v_was_finished, false) then
    perform public.award_points(v_kid, 'lab', v_lesson::text, 10);
  end if;
end;
$$;
comment on function public.save_lab_progress(text, integer, integer, text) is
  'Keeps what the signed-in kid finished in a lab, and pays 10 points once when all of it is done (docs/adr/0199).';
revoke all on function public.save_lab_progress(text, integer, integer, text) from public, anon;
grant execute on function public.save_lab_progress(text, integer, integer, text) to authenticated, service_role;

create function public.kid_labs(p_kid uuid)
returns table (lesson_id uuid, lab_slug text, done integer, total integer, tasks text, finished_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select p.lesson_id, l.lab_slug, p.done::integer, p.total::integer, p.tasks, p.finished_at
    from public.lab_progress p join public.lessons l on l.id = p.lesson_id
    where p.kid_id = p_kid and l.lab_slug is not null
    order by p.lesson_id;
end;
$$;
comment on function public.kid_labs(uuid) is
  'The labs a kid has begun and how far they are (docs/adr/0199). For the kid, their parent, their teachers and admins.';
revoke all on function public.kid_labs(uuid) from public, anon;
grant execute on function public.kid_labs(uuid) to authenticated, service_role;
