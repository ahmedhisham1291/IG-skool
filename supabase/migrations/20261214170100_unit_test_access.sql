-- W66c (docs/adr/0067): kids take end-of-unit tests (exams of a section, no lesson).
--
-- 1. section_is_live() and can_access_section(): the section form of lesson_is_live() and
--    can_access_lesson(), for start-attempt (service role).
-- 2. A published section exam is read only while its section and subject are published.
-- 3. v_unit_test_progress and kid_unit_test_progress(): each unit test of a kid's year with the
--    kid's attempts and best result, for the kid, the parent, the kid's teachers and admins.
-- 4. v_attempt_history names the section of a unit test attempt too.

create function public.section_is_live(section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.id = section and s.published and su.published
  )
$$;
revoke all on function public.section_is_live(uuid) from public, anon;
grant execute on function public.section_is_live(uuid) to authenticated, service_role;

create function public.can_access_section("user" uuid, section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_section."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.section_is_live(can_access_section.section)
          and public.year_allows_section(can_access_section."user", can_access_section.section)
          and coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false)
        )
      )
  )
  and exists (select 1 from public.sections s where s.id = can_access_section.section)
$$;
revoke all on function public.can_access_section(uuid, uuid) from public, anon, authenticated;
grant execute on function public.can_access_section(uuid, uuid) to service_role;

drop policy "assessments: published or editor read" on public.assessments;
create policy "assessments: published or editor read" on public.assessments for select to authenticated
  using (
    (select public.is_editor())
    or (
      published
      and case
        when lesson_id is not null then (select public.lesson_is_live(lesson_id))
        when section_id is not null then (select public.section_is_live(section_id))
        else true
      end
    )
  );

create view public.v_unit_test_progress with (security_invoker = true) as
with tests as (
  select a.id as assessment_id, a.title, a.time_limit_s, a.max_attempts,
    s.id as section_id, s.position as section_position, su.id as subject_id,
    su.position as subject_position, su.school_year
  from public.assessments a
  join public.sections s on s.id = a.section_id
  join public.subjects su on su.id = s.subject_id
  where a.kind = 'exam' and a.lesson_id is null and a.published and s.published and su.published
), tries as (
  select t.kid_id, t.assessment_id,
    count(*) as attempts_used,
    max(round(100 * t.score / t.max_score, 2)) filter (
      where t.status = 'submitted' and t.score is not null and t.max_score > 0) as best_pct,
    bool_or(t.status = 'in_progress') as in_progress,
    max(coalesce(t.submitted_at, t.started_at)) as last_attempt_at
  from public.attempts t
  group by t.kid_id, t.assessment_id
)
select k.id as kid_id, tests.subject_id, tests.subject_position, tests.section_id,
  tests.section_position, tests.assessment_id, tests.title, tests.time_limit_s, tests.max_attempts,
  coalesce(tr.attempts_used, 0)::integer as attempts_used, tr.best_pct, tr.last_attempt_at,
  case
    when coalesce(tr.in_progress, false) then 'in_progress'
    when tr.best_pct is not null then 'done'
    when tr.attempts_used is not null then 'tried'
    else 'not_started'
  end as status
from public.profiles k
join tests on tests.school_year = k.school_year
left join tries tr on tr.kid_id = k.id and tr.assessment_id = tests.assessment_id
where k.role = 'kid';
comment on view public.v_unit_test_progress is
  'Each published unit test (a section exam) of a kid''s year with the kid''s attempts used, best percentage and status (W66c). RLS of the caller applies.';

create function public.kid_unit_test_progress(p_kid uuid, p_subject uuid default null)
returns setof public.v_unit_test_progress
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_unit_test_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
    order by v.subject_position, v.section_position, v.section_id;
end;
$$;
revoke all on function public.kid_unit_test_progress(uuid, uuid) from public, anon;
grant execute on function public.kid_unit_test_progress(uuid, uuid) to authenticated;
revoke all on public.v_unit_test_progress from anon;
grant select on public.v_unit_test_progress to authenticated;

create or replace view public.v_attempt_history with (security_invoker = true) as
select a.id as attempt_id, a.kid_id, a.assessment_id, s.kind, s.title as assessment_title,
  s.lesson_id, l.title as lesson_title, coalesce(l.section_id, s.section_id) as section_id,
  sec.subject_id, a.status,
  (row_number() over (partition by a.kid_id, a.assessment_id order by a.started_at, a.id))::integer as attempt_number,
  s.max_attempts, a.started_at, a.deadline_at, a.submitted_at, a.score, a.max_score,
  case when a.score is not null and a.max_score > 0 then round(100 * a.score / a.max_score, 2) end as percent,
  a.status = 'submitted' as counts_for_grade
from public.attempts a
join public.assessments s on s.id = a.assessment_id
left join public.lessons l on l.id = s.lesson_id
left join public.sections sec on sec.id = coalesce(l.section_id, s.section_id);
