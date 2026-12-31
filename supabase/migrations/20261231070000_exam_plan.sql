-- The school exam a kid prepares for (docs/adr/0174): its date and the book it is about. What to do each
-- day is counted on the phone from the lessons left.
alter table public.study_plans
  add column exam_on date,
  add column exam_book text check (char_length(exam_book) between 1 and 80),
  add constraint study_plans_exam_check check ((exam_on is null) = (exam_book is null));
comment on table public.study_plans is
  'What a kid plans to study: the weekly goal (docs/adr/0163), the parent''s reminder (docs/adr/0164) and the school exam (docs/adr/0174). No row: the defaults. Written by set_weekly_goal(), set_study_reminder() and set_exam_plan().';

create function public.set_exam_plan(p_date date, p_book text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_kid uuid := public.assert_strong_user();
  v_today date := (now() at time zone public.study_zone())::date;
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid plans their own exam' using errcode = '42501';
  end if;
  -- Both or neither; a day of margin for a phone in another time zone.
  if (p_date is null) <> (p_book is null)
    or (p_date is not null and p_date not between v_today - 1 and v_today + 400)
    or (p_book is not null and not exists (
      select 1 from public.sections s where s.book = p_book and s.published)) then
    raise exception 'not an exam plan' using errcode = '22023';
  end if;
  insert into public.study_plans as sp (kid_id, exam_on, exam_book) values (v_kid, p_date, p_book)
  on conflict (kid_id) do update
    set exam_on = excluded.exam_on, exam_book = excluded.exam_book, updated_at = now();
end;
$$;
comment on function public.set_exam_plan(date, text) is
  'A kid sets the date and the book of their school exam; two nulls take it away (docs/adr/0174).';
revoke all on function public.set_exam_plan(date, text) from public, anon;
grant execute on function public.set_exam_plan(date, text) to authenticated, service_role;
