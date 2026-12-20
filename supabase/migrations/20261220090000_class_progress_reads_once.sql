-- Review 20 Dec morning (P-9, docs/adr/0111): a teacher's class page read v_lesson_progress once
-- per kid, and every read paid the row-level policies once per row: can_see_kid(kid_id) on every
-- attempt and progress row, and the content policies (lesson_is_live(), year_allows_*()) on every
-- lesson and assessment, again for each kid. A class of 50 took seconds, past the 8-second limit
-- with full years of lessons. Row-level security stays the only gate (docs/adr/0008); what changes
-- is how often it is paid:
-- * attempts and lesson_progress test the caller's kids as a set computed once per statement,
--   visible_kid_ids(), which is can_see_kid() applied to every kid it could allow;
-- * lesson_progress_of_kids() answers the rows of v_lesson_progress for a list of kids, reading the
--   lessons and their assessments once (under the caller's policies) and each kid's attempts
--   through attempts_kid_idx;
-- * class_progress_by_kid() and kids_progress_summary() read through it, and the summary asks
--   lesson_completable() once per lesson instead of once per kid and lesson.
-- Same answers for every caller (pgTAP 221 and the comparison in the pull request).

create function public.visible_kid_ids()
returns uuid[]
language sql
stable
security definer
set search_path = ''
as $$
  -- Every kid can_see_kid() can allow a caller who is not an admin: the caller (a kid), the
  -- caller's children (a parent) and the members of the caller's classes (a teacher); kept only
  -- where can_see_kid() says yes. Nothing for an admin (the policies test is_admin() first) and
  -- nothing for a session that is not strong.
  select coalesce(array_agg(c.id order by c.id), '{}')
  from (
    select (select auth.uid()) as id
    union
    select k.id from public.profiles k where k.parent_id = (select auth.uid())
    union
    select cm.kid_id from public.class_members cm
    join public.classes cl on cl.id = cm.class_id
    where cl.teacher_id = (select auth.uid())
  ) c
  where c.id is not null
    and public.strong_session()
    and not public.is_admin()
    and public.can_see_kid(c.id)
$$;

revoke all on function public.visible_kid_ids() from public, anon;

comment on function public.visible_kid_ids() is
  'The kids can_see_kid() allows the caller, as one set for policies that test it once per statement; empty for admins and for a session that is not strong (adr 0111).';

alter policy "attempts: kid, parent, teacher, admin read" on public.attempts
  using ((select public.is_admin()) or kid_id = any ((select public.visible_kid_ids())::uuid[]));

alter policy "lesson_progress: kid, parent, teacher, admin read" on public.lesson_progress
  using ((select public.is_admin()) or kid_id = any ((select public.visible_kid_ids())::uuid[]));

create function public.lesson_progress_of_kids(p_kids uuid[], p_subject uuid default null)
returns setof public.v_lesson_progress
language sql
stable
set search_path = ''
as $$
  -- The rows of v_lesson_progress for these kids (and this subject), with the same counting rules.
  -- The live lessons of the kids' years and their assessments are read once, under the caller's
  -- policies; each kid's progress and attempts are read by key. A lesson has at most one quiz and
  -- one exam (assessments_lesson_kind_idx), so its attempts are those on the two it shows.
  with live as materialized (
    select su.id as subject_id, su.position as subject_position, s.id as section_id,
      s.position as section_position, l.id as lesson_id, l.title as lesson_title,
      l.position as lesson_position, su.school_year,
      x.exam_max_attempts, x.quiz_id, x.exam_id
    from public.lessons l
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    cross join lateral (
      select max(a.max_attempts) filter (where a.kind = 'exam' and a.published) as exam_max_attempts,
        (array_agg(a.id) filter (where a.kind = 'quiz'))[1] as quiz_id,
        (array_agg(a.id) filter (where a.kind = 'exam'))[1] as exam_id
      from public.assessments a
      where a.lesson_id = l.id
    ) x
    where l.status = 'published' and s.published and su.published
      and (p_subject is null or su.id = p_subject)
      and su.school_year in (
        select k.school_year from public.profiles k where k.id = any (p_kids) and k.role = 'kid'
      )
  )
  select k.id, live.subject_id, live.subject_position, live.section_id, live.section_position,
    live.lesson_id, live.lesson_title, live.lesson_position,
    coalesce(p.watched_pct, 0)::numeric(5,2), coalesce(p.last_position_s, 0),
    t.quiz_attempts_submitted::integer, t.best_quiz_pct, t.exam_attempts_used::integer,
    live.exam_max_attempts, t.best_exam_pct, p.completed_at,
    greatest(p.updated_at, t.last_attempt_at),
    case
      when p.completed_at is not null then 'completed'
      when coalesce(p.watched_s, 0) > 0 or t.tries > 0 then 'in_progress'
      else 'not_started'
    end
  from public.profiles k
  join live on live.school_year = k.school_year
  left join public.lesson_progress p on p.kid_id = k.id and p.lesson_id = live.lesson_id
  cross join lateral (
    select count(*) as tries,
      count(*) filter (where a.assessment_id = live.quiz_id and a.status = 'submitted') as quiz_attempts_submitted,
      max(round(100 * a.score / a.max_score, 2)) filter (
        where a.assessment_id = live.quiz_id and a.status = 'submitted'
          and a.score is not null and a.max_score > 0) as best_quiz_pct,
      count(*) filter (where a.assessment_id = live.exam_id) as exam_attempts_used,
      max(round(100 * a.score / a.max_score, 2)) filter (
        where a.assessment_id = live.exam_id and a.status = 'submitted'
          and a.score is not null and a.max_score > 0) as best_exam_pct,
      max(coalesce(a.submitted_at, a.started_at)) as last_attempt_at
    from public.attempts a
    where a.kid_id = k.id and a.assessment_id in (live.quiz_id, live.exam_id)
  ) t
  where k.id = any (p_kids) and k.role = 'kid'
$$;

revoke all on function public.lesson_progress_of_kids(uuid[], uuid) from public, anon;

comment on function public.lesson_progress_of_kids(uuid[], uuid) is
  'The rows of v_lesson_progress for a list of kids (and a subject), reading the lesson side once; the caller''s policies apply. Kept equal to the view by pgTAP 221 (adr 0111).';

create or replace function public.class_progress_by_kid(p_class uuid)
returns table (kid_id uuid, lessons jsonb)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
begin
  if p_class is null or not (public.strong_session() and (public.teaches_class(p_class) or public.is_admin())) then
    raise exception 'not allowed to read this class' using errcode = '42501';
  end if;
  return query
    select lp.kid_id, jsonb_agg(to_jsonb(lp)
      order by lp.section_position, lp.lesson_position, lp.lesson_title, lp.lesson_id)
    from public.classes c
    cross join lateral public.lesson_progress_of_kids(
      array(select cm.kid_id from public.class_members cm where cm.class_id = c.id), c.subject_id
    ) lp
    where c.id = p_class
    group by lp.kid_id
    order by lp.kid_id;
end;
$$;

create or replace function public.kids_progress_summary(p_class uuid default null, p_subject uuid default null)
returns table (
  kid_id uuid, username text, display_name text, lessons_total integer, lessons_completed integer,
  completed_pct numeric, avg_best_exam_pct numeric, last_activity_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_subject uuid := p_subject;
  v_user uuid := (select auth.uid());
  v_role public.app_role := public.current_app_role();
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
    with candidates as (
      select cm.kid_id as id from public.class_members cm
      where p_class is not null and cm.class_id = p_class
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'kid' and k.id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'parent' and k.parent_id = v_user
      union
      select cm.kid_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where p_class is null and v_role = 'teacher' and c.teacher_id = v_user
      union
      select k.id from public.profiles k
      where p_class is null and v_role = 'admin' and k.role = 'kid'
    ),
    kids as (
      select k.id, k.username, k.display_name
      from candidates cd
      join public.profiles k on k.id = cd.id
      where k.role = 'kid'
        and k.deactivated_at is null
        and public.can_see_kid(k.id)
    ),
    rows as (
      select lp.kid_id, lp.lesson_id, lp.completed_at, lp.best_exam_pct, lp.last_activity_at
      from public.lesson_progress_of_kids(array(select kd.id from kids kd), v_subject) lp
    ),
    lessons as materialized (
      select distinct rw.lesson_id from rows rw
    ),
    completable as materialized (
      select ls.lesson_id from lessons ls where public.lesson_completable(ls.lesson_id)
    ),
    counted as (
      select rw.kid_id,
        count(rw.lesson_id) as n_total,
        count(rw.completed_at) as n_completed,
        avg(rw.best_exam_pct) as avg_exam,
        max(rw.last_activity_at) as last_at
      from rows rw
      join completable cp on cp.lesson_id = rw.lesson_id
      group by rw.kid_id
    )
    select
      kd.id,
      kd.username,
      kd.display_name,
      coalesce(s.n_total, 0)::integer,
      coalesce(s.n_completed, 0)::integer,
      case when coalesce(s.n_total, 0) = 0 then 0::numeric
           else round(100.0 * s.n_completed / s.n_total, 2) end,
      round(s.avg_exam, 2),
      s.last_at
    from kids kd
    left join counted s on s.kid_id = kd.id
    order by kd.display_name, kd.username, kd.id;
end;
$$;
