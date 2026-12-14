-- Review of 14 Dec, night: the panel's reads grow with the school, not with its square.
-- Results and access rules are unchanged; docs/adr/0076-panel-reads-one-pass.md.

-- 1. admin_section_usage() ran three correlated subqueries per section over every progress row
-- of active kids and every graded exam, so its cost was sections times all rows. Each table is
-- now read once and grouped by section; the figures are the same.
create or replace function public.admin_section_usage()
returns table (
  subject_id uuid,
  subject_title text,
  section_id uuid,
  section_title text,
  lessons_live bigint,
  kids_started bigint,
  lessons_completed bigint,
  avg_exam_pct numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with kids as (
    select k.id from public.profiles k where k.role = 'kid' and k.deactivated_at is null
  ),
  live as (
    select su.id as subject_id, su.title as subject_title, su.position as subject_position,
      s.id as section_id, s.title as section_title, s.position as section_position, l.id as lesson_id
    from public.sections s
    join public.subjects su on su.id = s.subject_id and su.published
    left join public.lessons l on l.section_id = s.id and l.status = 'published'
    where s.published
  ),
  shelf as (
    select lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position,
      count(distinct lv.lesson_id) as lessons_live
    from live lv
    group by lv.subject_id, lv.subject_title, lv.subject_position,
      lv.section_id, lv.section_title, lv.section_position
  ),
  progress as (
    select lv.section_id, count(distinct lp.kid_id) as kids_started,
      count(lp.completed_at) as lessons_completed
    from live lv
    join public.lesson_progress lp on lp.lesson_id = lv.lesson_id
    join kids on kids.id = lp.kid_id
    group by lv.section_id
  ),
  best as (
    select a.kid_id, s.lesson_id, max(100.0 * a.score / a.max_score) as pct
    from public.attempts a
    join kids on kids.id = a.kid_id
    join public.assessments s on s.id = a.assessment_id
    where s.kind = 'exam' and s.lesson_id is not null and a.status = 'submitted'
      and a.score is not null and a.max_score > 0
    group by a.kid_id, s.lesson_id
  ),
  exams as (
    select lv.section_id, round(avg(b.pct), 1) as avg_exam_pct
    from live lv
    join best b on b.lesson_id = lv.lesson_id
    group by lv.section_id
  )
  select
    sh.subject_id,
    sh.subject_title,
    sh.section_id,
    sh.section_title,
    sh.lessons_live,
    coalesce(p.kids_started, 0),
    coalesce(p.lessons_completed, 0),
    e.avg_exam_pct
  from shelf sh
  left join progress p on p.section_id = sh.section_id
  left join exams e on e.section_id = sh.section_id
  order by sh.subject_position, sh.subject_title, sh.section_position, sh.section_title;
end;
$$;

-- 2. The class grid read class_lesson_progress() in pages of 1,000 rows, and every page built the
-- whole class again. class_progress_by_kid() answers one row per kid with that kid's rows of
-- v_lesson_progress as a JSON array, so a class is one page up to 1,000 kids and each kid is
-- computed once. Same access rule and the same rows as class_lesson_progress(), which stays for
-- the phone's teacher mode and for a panel that runs before this migration.
create function public.class_progress_by_kid(p_class uuid)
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
    select cm.kid_id, v.lessons
    from public.classes c
    join public.class_members cm on cm.class_id = c.id
    cross join lateral (
      select jsonb_agg(to_jsonb(lp)
        order by lp.section_position, lp.lesson_position, lp.lesson_title, lp.lesson_id) as lessons
      from public.v_lesson_progress lp
      where lp.kid_id = cm.kid_id and lp.subject_id = c.subject_id
    ) v
    where c.id = p_class and v.lessons is not null
    order by cm.kid_id;
end;
$$;

revoke all on function public.class_progress_by_kid(uuid) from public, anon, authenticated;
grant execute on function public.class_progress_by_kid(uuid) to authenticated, service_role;

-- 3. The storage clean-up asks storage_path_in_use() about every object older than a day, every
-- ten minutes. questions.image_path had no index, and lessons were matched on l.id::text, which
-- cannot use the primary key. The lesson id is now compared as a uuid; the pattern (lower-case,
-- as uuid::text writes it) keeps a malformed path from raising and answers it as before: false.
create index questions_image_path_idx on public.questions (image_path) where image_path is not null;

create or replace function public.storage_path_in_use(p_bucket text, p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_bucket
    when 'attachments' then exists (select 1 from public.attachments a where a.storage_path = p_path)
    when 'question-images' then exists (select 1 from public.questions q where q.image_path = p_path)
    when 'captions' then exists (
      select 1 from public.lesson_videos v
      where v.text_tracks @> jsonb_build_array(jsonb_build_object('storage_path', p_path)))
    when 'lesson-images' then exists (
      select 1 from public.lessons l
      where l.id = case
          when split_part(p_path, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then split_part(p_path, '/', 1)::uuid
        end
        and position(('lesson-image:' || split_part(p_path, '/', 2)) in coalesce(l.notes_md, '')) > 0)
    else true
  end
$$;
revoke all on function public.storage_path_in_use(text, text) from public, anon, authenticated;
