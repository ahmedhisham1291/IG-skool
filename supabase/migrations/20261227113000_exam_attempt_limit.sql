-- B-24 (docs/adr/0070, addendum): the maximum number of attempts at an exam was a count that
-- start-attempt made before its insert, so a start, a hand-in and another start timed against each
-- other could open one attempt too many, after the solutions were shown. The database holds it now.
create function public.check_exam_attempt_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer;
begin
  select a.max_attempts into v_max
  from public.assessments a
  where a.id = new.assessment_id and a.kind = 'exam';
  if v_max is null then
    return new;
  end if;
  -- One start at a time per kid: the count below sees what the start before this one stored.
  -- "no key" lets other rows that only refer to the kid be written meanwhile.
  perform 1 from public.profiles p where p.id = new.kid_id for no key update;
  -- Beside an open attempt this one is refused by attempts_one_open_idx, and start-attempt then
  -- gives the open one back. The lock waits for a hand-in under way and keeps the next one out.
  perform 1 from public.attempts t
  where t.kid_id = new.kid_id and t.assessment_id = new.assessment_id and t.status = 'in_progress'
  for share;
  if found then
    return new;
  end if;
  if v_max <= (select count(*) from public.attempts t
    where t.kid_id = new.kid_id and t.assessment_id = new.assessment_id) then
    raise exception 'no attempts left at this exam' using errcode = 'IG005';
  end if;
  return new;
end;
$$;
comment on function public.check_exam_attempt_limit() is
  'Refuses an attempt past assessments.max_attempts of an exam, under the kid''s row lock (adr 0070, addendum). start-attempt answers IG005 as conflict.';
revoke all on function public.check_exam_attempt_limit() from public, anon, authenticated;

create trigger attempts_exam_limit
  before insert on public.attempts
  for each row execute function public.check_exam_attempt_limit();
