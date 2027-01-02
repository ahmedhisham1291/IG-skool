-- The answers of an exam that is still open, as the phone saves them while the kid works (docs/adr/0204).
-- When time runs out with the phone put away, they are what is handed in. Never marked here, never read
-- by a client; gone as soon as the attempt is closed.
create table public.exam_drafts (
  attempt_id uuid primary key references public.attempts (id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'array'),
  saved_at timestamptz not null
);
comment on table public.exam_drafts is
  'The answers of an open exam as last saved by the phone (docs/adr/0204): handed in when the kid does not come back in time. Functions only.';

alter table public.exam_drafts enable row level security;
revoke all on public.exam_drafts from anon, authenticated;
grant all on public.exam_drafts to service_role;
create policy strong_session on public.exam_drafts as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Under the attempt's row lock, so that no draft is written after the attempt is closed.
create function public.save_exam_draft(p_attempt uuid, p_answers jsonb, p_at timestamptz)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform 1 from public.attempts a
  join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
  where a.id = p_attempt and a.status = 'in_progress'
  for update of a;
  if not found then
    return false;
  end if;
  insert into public.exam_drafts as d (attempt_id, answers, saved_at)
  values (p_attempt, p_answers, p_at)
  on conflict (attempt_id) do update set answers = excluded.answers, saved_at = excluded.saved_at;
  return true;
end;
$$;
comment on function public.save_exam_draft(uuid, jsonb, timestamptz) is
  'Keeps the answers of an open exam; false when the attempt is closed or no exam (docs/adr/0204). Service role only.';
revoke all on function public.save_exam_draft(uuid, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.save_exam_draft(uuid, jsonb, timestamptz) to service_role;

create function public.drop_exam_draft()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.exam_drafts d where d.attempt_id = new.id;
  return null;
end;
$$;
revoke all on function public.drop_exam_draft() from public, anon, authenticated;
create trigger attempts_drop_exam_draft after update of status on public.attempts
  for each row when (old.status = 'in_progress' and new.status <> 'in_progress')
  execute function public.drop_exam_draft();
