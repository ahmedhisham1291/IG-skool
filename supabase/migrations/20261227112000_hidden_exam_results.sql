-- A-49 (docs/adr/0137, addendum): the result of an exam that is hidden is not announced, not listed in
-- the inbox and not in the weekly report, as its grade already is not. All come back with the chapter.
create function public.assessment_is_live(p_assessment uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((
    select case
      when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
      when a.section_id is not null then public.section_exam_is_live(a.section_id)
      else true
    end
    from public.assessments a
    where a.id = p_assessment
  ), false);
end;
$$;
comment on function public.assessment_is_live(uuid) is
  'Whether the lesson or the chapter of a quiz or an exam is shown to kids and parents (lesson_is_live, section_exam_is_live, adr 0137). Says nothing of whether the assessment itself is published.';

-- A note of an exam result names the attempt, and the notes already written name nothing else.
create function public.hidden_exam_attempt_ids()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  -- visible_kid_ids() is the kid or the parent's kids, and empty for a session that is not strong.
  with sat as materialized (
    select t.id, t.assessment_id
    from public.attempts t
    join public.assessments a on a.id = t.assessment_id and a.kind = 'exam'
    where t.kid_id = any ((select public.visible_kid_ids())::uuid[]) and t.status = 'submitted'
  ),
  -- Asked once per exam: without a CTE of its own the planner asks before the distinct.
  exams as materialized (
    select distinct s.assessment_id as id from sat s
  ),
  hidden as materialized (
    select e.id from exams e where not public.assessment_is_live(e.id)
  )
  select array(select s.id::text from sat s join hidden h on h.id = s.assessment_id)
$$;
comment on function public.hidden_exam_attempt_ids() is
  'The handed-in exam attempts of the caller, or of the caller''s kids, whose lesson or chapter is hidden (assessment_is_live): their result notes are left out of the inbox (adr 0137).';

create or replace function public.my_notifications(
  p_limit integer default 30, p_before timestamptz default null, p_kinds text[] default null
)
returns table (id uuid, kind text, title text, body text, data jsonb, read_at timestamptz, created_at timestamptz)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
  v_hidden text[] := public.hidden_exam_attempt_ids();
begin
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'p_limit must be between 1 and 100' using errcode = '22023';
  end if;
  if cardinality(p_kinds) > 50 then
    raise exception 'at most 50 kinds' using errcode = '22023';
  end if;
  return query
    select n.id, n.kind, n.title, n.body, n.data, n.read_at, n.created_at
    from public.notifications n
    where n.user_id = v_user and (p_before is null or n.created_at < p_before)
      and n.kind = any (public.inbox_kinds(p_kinds))
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn)
      and coalesce(n.data ->> 'attempt_id', '') <> all (v_hidden)
    order by n.created_at desc, n.id desc
    limit p_limit;
end;
$$;

create or replace function public.unread_notification_count(p_kinds text[] default null)
returns integer
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
  v_hidden text[] := public.hidden_exam_attempt_ids();
begin
  if cardinality(p_kinds) > 50 then
    raise exception 'at most 50 kinds' using errcode = '22023';
  end if;
  return (select count(*)::integer from public.notifications n
    where n.user_id = v_user and n.read_at is null and n.kind = any (public.inbox_kinds(p_kinds))
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn)
      and coalesce(n.data ->> 'attempt_id', '') <> all (v_hidden));
end;
$$;

-- Only the exam_result branch changes: the result of a hidden exam is told to nobody, as a hidden
-- lesson is announced to nobody.
create or replace function public.notification_audience(p_kind text, p_entity uuid)
returns table (user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  with kids as (
    select k.id, k.display_name, k.parent_id, false as with_parent
    from public.profiles k
    where p_kind = 'lesson_published'
      and k.role = 'kid' and k.deactivated_at is null
      and public.lesson_completable(p_entity)
      and public.can_access_lesson(k.id, p_entity)
    union all
    select k.id, k.display_name, k.parent_id, a.kid_id is not null
    from public.attachments a
    join public.profiles k on k.role = 'kid' and k.deactivated_at is null
    where p_kind = 'attachment_added' and a.id = p_entity
      and public.can_access_lesson(k.id, a.lesson_id)
      and (
        (a.kid_id is not null and k.id = a.kid_id)
        or (a.kid_id is null and a.class_id is not null and exists (
          select 1 from public.class_members m where m.class_id = a.class_id and m.kid_id = k.id))
        or (a.kid_id is null and a.class_id is null)
      )
    union all
    select k.id, k.display_name, k.parent_id, true
    from public.attempts t
    join public.assessments s on s.id = t.assessment_id and s.kind = 'exam'
    join public.profiles k on k.id = t.kid_id and k.role = 'kid' and k.deactivated_at is null
    where p_kind = 'exam_result' and t.id = p_entity and t.status = 'submitted'
      and public.assessment_is_live(t.assessment_id)
  )
  select kids.id, 'kid', kids.id, kids.display_name from kids
  union all
  select p.id, 'parent', kids.id, kids.display_name
  from kids
  join public.profiles p on p.id = kids.parent_id and p.role = 'parent' and p.deactivated_at is null
  where kids.with_parent
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null
  union all
  select p.id, 'parent', k.id, k.display_name
  from public.profiles k
  join public.profiles p on p.id = k.parent_id and p.role = 'parent' and p.deactivated_at is null
  where k.role = 'kid' and k.deactivated_at is null and (
    (p_kind = 'kid_added' and k.id = p_entity)
    or (p_kind = 'kid_code_made' and k.id::text = (
      select a.entity_id from public.audit_log a
      where a.id = p_entity and a.action = 'device_code.create_for_parent')))
  union all
  select p.id, 'self', null::uuid, null::text
  from public.audit_log a
  join public.profiles p on p.id::text = a.entity_id and p.deactivated_at is null
  where p_kind in ('password_changed', 'number_changed', 'email_changed', 'new_device')
    and a.id = p_entity and a.action = 'account.' || p_kind;
$$;

-- Counts what the child can open: the exams of the week whose chapter is shown.
create or replace function public.weekly_kid_summary(p_kids uuid[], p_since timestamptz, p_until timestamptz)
returns table (
  kid_id uuid, lessons_total integer, lessons_completed integer, avg_grade_pct numeric,
  lessons_completed_week integer, exam_pcts_week numeric[]
)
language sql
stable
set search_path = ''
as $$
  with counted as materialized (
    select lp.kid_id,
      count(*) as total,
      count(lp.completed_at) as completed,
      count(*) filter (where lp.completed_at >= p_since and lp.completed_at < p_until) as week
    from public.lesson_progress_of_kids(p_kids) lp
    where lp.completable
    group by lp.kid_id
  ),
  -- Each exam of the week is asked once: a CTE of its own, or the planner asks before the distinct.
  sat as materialized (
    select distinct t.assessment_id as id
    from public.attempts t
    join public.assessments a on a.id = t.assessment_id and a.kind = 'exam'
    where t.kid_id = any (p_kids) and t.submitted_at >= p_since and t.submitted_at < p_until
  ),
  shown as materialized (
    select s.id from sat s where public.assessment_is_live(s.id)
  )
  select
    k.id,
    coalesce(l.total, 0)::integer,
    coalesce(l.completed, 0)::integer,
    g.grade_pct,
    coalesce(l.week, 0)::integer,
    coalesce(e.pcts, '{}'::numeric[])
  from unnest(p_kids) as k(id)
  left join counted l on l.kid_id = k.id
  left join public.chapter_grades(p_kids) g on g.kid_id = k.id
  left join lateral (
    select array_agg(h.percent order by h.submitted_at) filter (where h.percent is not null) as pcts
    from public.v_attempt_history h
    where h.kid_id = k.id and h.kind = 'exam' and h.counts_for_grade
      and h.submitted_at >= p_since and h.submitted_at < p_until
      and h.assessment_id in (select shown.id from shown)
  ) e on true
$$;

revoke all on function public.assessment_is_live(uuid) from public, anon, authenticated;
grant execute on function public.assessment_is_live(uuid) to service_role;
revoke all on function public.hidden_exam_attempt_ids() from public, anon;
grant execute on function public.hidden_exam_attempt_ids() to authenticated, service_role;
