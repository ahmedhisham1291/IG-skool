-- W66a: the default exam time limit becomes 30 minutes (the owner's decision of 2026-12-14);
-- attempts stay 2.
--
-- Only the default changes. Exams that exist keep their own time_limit_s: set_exam_defaults()
-- fills a limit only when an exam is saved without one, so this migration updates no assessment.
-- The settings trigger records the change in audit_log (with no actor: a migration has none).

insert into public.app_settings (key, value, is_public)
values ('exam.default_time_limit_s', '1800'::jsonb, false)
on conflict (key) do update set value = excluded.value;

-- The fallback for a database without the setting follows the new default.
create or replace function public.set_exam_defaults()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind = 'exam' then
    new.time_limit_s := coalesce(
      new.time_limit_s,
      (select (s.value #>> '{}')::integer from public.app_settings s where s.key = 'exam.default_time_limit_s'),
      1800
    );
    new.max_attempts := coalesce(
      new.max_attempts,
      (select (s.value #>> '{}')::integer from public.app_settings s where s.key = 'exam.default_max_attempts'),
      2
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.set_exam_defaults() from public, anon, authenticated;
