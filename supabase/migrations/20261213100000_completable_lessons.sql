-- W35: a lesson counts in progress totals only when it can be completed.
--
-- Completion (functions/_shared/attempts.ts, completeIfDone) needs 90% of a ready video watched
-- and the published exam submitted once; a part the lesson does not have is skipped, and a
-- lesson with neither can never complete. The section, subject and summary totals counted such
-- a lesson anyway, so a section with a notes-only lesson never reached 100%. From now on they
-- count only completable lessons. v_lesson_progress still lists every live lesson.

create function public.lesson_completable(p_lesson uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.lesson_videos v
    where v.lesson_id = p_lesson and v.status = 'ready' and coalesce(v.duration_s, 0) > 0
  ) or exists (
    select 1 from public.assessments a
    where a.lesson_id = p_lesson and a.kind = 'exam' and a.published
  );
$$;

comment on function public.lesson_completable(uuid) is
  'True when the lesson has a ready video or a published exam, the parts completion needs (completeIfDone). Security invoker: the caller''s RLS applies.';

revoke all on function public.lesson_completable(uuid) from public, anon;
grant execute on function public.lesson_completable(uuid) to authenticated, service_role;

create or replace view public.v_section_progress
with (security_invoker = true)
as
select
  k.id as kid_id,
  s.id as section_id,
  count(lp.lesson_id) as lessons_total,
  count(lp.completed_at) as lessons_completed,
  case when count(lp.lesson_id) = 0 then 0::numeric
       else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end as completed_pct,
  round(avg(lp.best_exam_pct), 2) as avg_best_exam_pct,
  s.subject_id,
  s.title as section_title,
  s.position as section_position,
  max(lp.last_activity_at) as last_activity_at
from public.profiles k
cross join public.sections s
join public.subjects su on su.id = s.subject_id and su.published
left join public.v_lesson_progress lp
  on lp.kid_id = k.id and lp.section_id = s.id and public.lesson_completable(lp.lesson_id)
where k.role = 'kid' and s.published
group by k.id, s.id, s.subject_id, s.title, s.position;

create or replace view public.v_subject_progress
with (security_invoker = true)
as
select
  k.id as kid_id,
  su.id as subject_id,
  su.slug as subject_slug,
  su.title as subject_title,
  su.position as subject_position,
  count(lp.lesson_id) as lessons_total,
  count(lp.completed_at) as lessons_completed,
  case when count(lp.lesson_id) = 0 then 0::numeric
       else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end as completed_pct,
  round(avg(lp.best_exam_pct), 2) as avg_best_exam_pct,
  max(lp.last_activity_at) as last_activity_at
from public.profiles k
cross join public.subjects su
left join public.v_lesson_progress lp
  on lp.kid_id = k.id and lp.subject_id = su.id and public.lesson_completable(lp.lesson_id)
where k.role = 'kid' and su.published
group by k.id, su.id, su.slug, su.title, su.position;

create or replace function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
returns table (
  kid_id uuid,
  username text,
  display_name text,
  lessons_total integer,
  lessons_completed integer,
  completed_pct numeric,
  avg_best_exam_pct numeric,
  last_activity_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_subject uuid := p_subject;
begin
  if not public.strong_session() then
    raise exception 'a strong session is needed' using errcode = '42501';
  end if;
  if p_class is not null then
    if not (public.teaches_class(p_class) or public.is_admin()) then
      raise exception 'not allowed to read this class' using errcode = '42501';
    end if;
    select coalesce(v_subject, c.subject_id) into v_subject from public.classes c where c.id = p_class;
  end if;
  return query
    select
      k.id,
      k.username,
      k.display_name,
      count(lp.lesson_id)::integer,
      count(lp.completed_at)::integer,
      case when count(lp.lesson_id) = 0 then 0::numeric
           else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end,
      round(avg(lp.best_exam_pct), 2),
      max(lp.last_activity_at)
    from public.profiles k
    left join public.v_lesson_progress lp
      on lp.kid_id = k.id and (v_subject is null or lp.subject_id = v_subject)
      and public.lesson_completable(lp.lesson_id)
    where k.role = 'kid'
      and k.deactivated_at is null
      and public.can_see_kid(k.id)
      and (p_class is null or exists (
        select 1 from public.class_members cm where cm.class_id = p_class and cm.kid_id = k.id
      ))
    group by k.id, k.username, k.display_name
    order by k.display_name, k.username, k.id;
end;
$$;
