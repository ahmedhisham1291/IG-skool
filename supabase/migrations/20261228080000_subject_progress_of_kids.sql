-- 13-P1 (review of 27 December, night): the website's parent pages read v_subject_progress for all
-- the parent's kids at once, with `kid_id in (...)`. PostgreSQL pushes `=` into the view's grouped
-- lessons, not a list, so the planner scanned profiles once per live lesson, and the read grew with
-- every profile of the service. The view also asked chapter_grades() per kid and subject.
--
-- The rule moves, unchanged, into a function that takes the kids as a set, and the view reads it for
-- one kid at a time, so it is still written once. As in lesson_progress_of_kids() (adr 0111), each
-- kid's rows are read by key. Both run as the caller: the policies decide which of the ids named give
-- rows, and an id that is not the caller's to see gives none.
create function public.subject_progress_of_kids(p_kids uuid[])
returns table (
  kid_id uuid, subject_id uuid, subject_slug text, subject_title text, subject_position integer,
  lessons_total bigint, lessons_completed bigint, completed_pct numeric, avg_best_exam_pct numeric,
  last_activity_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  -- The kids first, under the policy of profiles: what follows is asked for those only.
  with kids as materialized (
    select k.id from public.profiles k where k.id = any (p_kids) and k.role = 'kid'
  ),
  shown as materialized (
    select su.id, su.slug, su.title, su.position
    from public.subjects su
    where su.published and exists (
      select 1 from public.lessons l
      join public.sections s on s.id = l.section_id
      where s.subject_id = su.id and s.published and l.status = 'published'
    )
  ),
  counted as materialized (
    select v.kid_id, v.subject_id,
      count(v.lesson_id) as lessons_total,
      count(v.completed_at) as lessons_completed,
      max(v.last_activity_at) as last_activity_at
    from public.lesson_progress_of_kids(array(select k.id from kids k)) v
    where v.completable
    group by v.kid_id, v.subject_id
  ),
  grades as materialized (
    select g.kid_id, su.id as subject_id, g.grade_pct
    from shown su
    cross join lateral public.chapter_grades(array(select k.id from kids k), su.id) g
  )
  select k.id, su.id, su.slug, su.title, su.position,
    coalesce(c.lessons_total, 0),
    coalesce(c.lessons_completed, 0),
    case when coalesce(c.lessons_total, 0) = 0 then 0::numeric
         else round(100.0 * c.lessons_completed / c.lessons_total, 2) end,
    g.grade_pct,
    c.last_activity_at
  from kids k
  cross join shown su
  left join counted c on c.kid_id = k.id and c.subject_id = su.id
  left join grades g on g.kid_id = k.id and g.subject_id = su.id
$$;

comment on function public.subject_progress_of_kids(uuid[]) is
  'The rows of v_subject_progress for these kids, read as one set: the one rule behind that view. RLS of the caller applies; an id the caller may not see gives no row (13-P1).';

revoke all on function public.subject_progress_of_kids(uuid[]) from public, anon;
grant execute on function public.subject_progress_of_kids(uuid[]) to authenticated, service_role;

-- The same columns and rows as before. For several kids ask the function: here it runs once per kid.
create or replace view public.v_subject_progress with (security_invoker = true) as
select k.id as kid_id, s.subject_id, s.subject_slug, s.subject_title, s.subject_position,
  s.lessons_total, s.lessons_completed, s.completed_pct, s.avg_best_exam_pct, s.last_activity_at
from public.profiles k
cross join lateral public.subject_progress_of_kids(array[k.id]) s
where k.role = 'kid';
