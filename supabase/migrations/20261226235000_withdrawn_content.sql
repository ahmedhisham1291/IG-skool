-- W320 (docs/adr/0129): content withdrawn by its marker in content/ (`withdrawn` in a pack.json or
-- a unit-test.json). The lesson or unit test is a draft that nobody can publish until a publishing
-- run removes the marker; its rows, questions, video, attempts and progress stay as they are.
-- Only the service role (content-publish) writes the marker.

alter table public.lessons
  add column withdrawn_reason text,
  add column withdrawn_on date,
  add constraint lessons_withdrawn_whole check ((withdrawn_on is null) = (withdrawn_reason is null)),
  add constraint lessons_withdrawn_reason_length check (char_length(withdrawn_reason) between 1 and 300),
  add constraint lessons_withdrawn_is_draft check (withdrawn_on is null or status = 'draft');
alter table public.assessments
  add column withdrawn_reason text,
  add column withdrawn_on date,
  add constraint assessments_withdrawn_whole check ((withdrawn_on is null) = (withdrawn_reason is null)),
  add constraint assessments_withdrawn_reason_length check (char_length(withdrawn_reason) between 1 and 300),
  add constraint assessments_withdrawn_is_hidden check (withdrawn_on is null or not published);
comment on column public.lessons.withdrawn_on is
  'Set while the lesson''s pack.json carries `withdrawn` (adr 0129): the lesson stays a draft. Written only by content-publish.';
comment on column public.assessments.withdrawn_on is
  'Set while the unit''s unit-test.json carries `withdrawn` (adr 0129): the exam stays unpublished. Written only by content-publish.';

-- A signed-in user never writes the marker, nor publishes what it withdrew (IG004, which the panel
-- explains). The checks above hold for every caller.
create function public.guard_withdrawn()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}'::jsonb end;
  v_new jsonb := to_jsonb(new);
begin
  if current_user in ('authenticated', 'anon') then
    if (v_new ->> 'withdrawn_on') is distinct from (v_old ->> 'withdrawn_on')
      or (v_new ->> 'withdrawn_reason') is distinct from (v_old ->> 'withdrawn_reason') then
      raise exception 'only the publishing pipeline withdraws content' using errcode = '42501';
    end if;
    if new.withdrawn_on is not null
      and (v_new ->> 'status' = 'published' or v_new ->> 'published' = 'true') then
      raise exception 'this content is withdrawn in the repository' using errcode = 'IG004';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.guard_withdrawn() from public, anon, authenticated;
create trigger lessons_guard_withdrawn before insert or update on public.lessons
  for each row execute function public.guard_withdrawn();
create trigger assessments_guard_withdrawn before insert or update on public.assessments
  for each row execute function public.guard_withdrawn();

-- Withdraw and take back ------------------------------------------------------------------------------
-- Each answers whether it changed anything, and writes audit_log in the same transaction, so a
-- repeated call neither changes nor logs again. The published hashes are cleared: the marker takes
-- the place of a hide by hand (adr 0057, 0074), so once it is gone the content is published again
-- by the normal rules on every project alike. Locks: the content first, as when publishing.
create function public.withdraw_content_lesson(p_lesson_id uuid, p_reason text, p_on date)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_lesson public.lessons;
  v_key text;
begin
  select l.* into v_lesson from public.lessons l where l.id = p_lesson_id for update;
  select s.source_key into v_key from public.content_sources s
  where s.lesson_id = p_lesson_id for update;
  if v_key is null then
    raise exception 'content source not found' using errcode = 'P0002';
  end if;
  if p_reason is null or p_on is null then
    raise exception 'a withdrawal needs a reason and a date' using errcode = '22023';
  end if;
  if v_lesson.withdrawn_on = p_on and v_lesson.withdrawn_reason = p_reason then
    return false;
  end if;
  update public.lessons set status = 'draft', withdrawn_reason = p_reason, withdrawn_on = p_on
  where id = p_lesson_id;
  update public.content_sources set published_pack_hash = null, published_video_hash = null
  where source_key = v_key;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'content.lesson_withdrawn', 'lesson', p_lesson_id::text, jsonb_build_object(
    'source', v_key, 'reason', p_reason, 'date', p_on, 'was', v_lesson.status));
  return true;
end;
$$;

create function public.restore_content_lesson(p_lesson_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_lesson public.lessons;
begin
  select l.* into v_lesson from public.lessons l where l.id = p_lesson_id for update;
  if v_lesson.withdrawn_on is null then
    return false;
  end if;
  update public.lessons set withdrawn_reason = null, withdrawn_on = null where id = p_lesson_id;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'content.lesson_withdrawal_ended', 'lesson', p_lesson_id::text, jsonb_build_object(
    'reason', v_lesson.withdrawn_reason, 'date', v_lesson.withdrawn_on));
  return true;
end;
$$;

create function public.withdraw_unit_test(p_assessment_id uuid, p_reason text, p_on date)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_test public.assessments;
  v_key text;
begin
  select a.* into v_test from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null for update;
  select u.unit_key into v_key from public.content_unit_tests u
  where u.assessment_id = v_test.id for update;
  if v_key is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  if p_reason is null or p_on is null then
    raise exception 'a withdrawal needs a reason and a date' using errcode = '22023';
  end if;
  if v_test.withdrawn_on = p_on and v_test.withdrawn_reason = p_reason then
    return false;
  end if;
  update public.assessments set published = false, withdrawn_reason = p_reason, withdrawn_on = p_on
  where id = p_assessment_id;
  update public.content_unit_tests set published_test_hash = null where unit_key = v_key;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'content.unit_test_withdrawn', 'assessment', p_assessment_id::text, jsonb_build_object(
    'source', v_key, 'reason', p_reason, 'date', p_on, 'was_published', v_test.published));
  return true;
end;
$$;

create function public.restore_unit_test(p_assessment_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_test public.assessments;
begin
  select a.* into v_test from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null for update;
  if v_test.withdrawn_on is null then
    return false;
  end if;
  update public.assessments set withdrawn_reason = null, withdrawn_on = null where id = p_assessment_id;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'content.unit_test_withdrawal_ended', 'assessment', p_assessment_id::text,
    jsonb_build_object('reason', v_test.withdrawn_reason, 'date', v_test.withdrawn_on));
  return true;
end;
$$;

revoke all on function public.withdraw_content_lesson(uuid, text, date) from public, anon, authenticated;
revoke all on function public.restore_content_lesson(uuid) from public, anon, authenticated;
revoke all on function public.withdraw_unit_test(uuid, text, date) from public, anon, authenticated;
revoke all on function public.restore_unit_test(uuid) from public, anon, authenticated;
grant execute on function public.withdraw_content_lesson(uuid, text, date) to service_role;
grant execute on function public.restore_content_lesson(uuid) to service_role;
grant execute on function public.withdraw_unit_test(uuid, text, date) to service_role;
grant execute on function public.restore_unit_test(uuid) to service_role;

-- publish_content_lesson with one change: a withdrawn lesson is left as it is ('withdrawn').
create or replace function public.publish_content_lesson(p_lesson_id uuid)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_source public.content_sources;
  v_status public.lesson_status;
  v_section uuid;
  v_subject uuid;
begin
  select l.status, l.section_id into v_status, v_section
  from public.lessons l where l.id = p_lesson_id for update;
  select s.* into v_source from public.content_sources s where s.lesson_id = p_lesson_id for update;
  if not found then
    raise exception 'content source not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.lessons l where l.id = p_lesson_id and l.withdrawn_on is not null) then
    return 'withdrawn';
  end if;
  if v_source.pack_hash is null then
    raise exception 'the import of this lesson has not finished' using errcode = '55000';
  end if;

  if v_status = 'draft'
    and v_source.published_pack_hash is not null
    and v_source.published_pack_hash = v_source.pack_hash
    and v_source.published_video_hash is not distinct from v_source.video_hash then
    return 'kept_hidden';
  end if;

  if v_status = 'draft' then
    update public.lessons set status = 'published' where id = p_lesson_id;
    update public.assessments a set published = true
    where a.lesson_id = p_lesson_id and not a.published
      and exists (select 1 from public.assessment_questions aq where aq.assessment_id = a.id);
    select s.subject_id into v_subject from public.sections s where s.id = v_section;
    update public.sections set published = true
    where id = v_section and not published and not ever_published;
    update public.subjects set published = true
    where id = v_subject and not published and not ever_published;
  end if;

  -- W181: its own unit (also after a move into a new one) and the units it is also shown in
  -- follow a published lesson; never a unit staff hid (adr 0074).
  update public.sections s set published = true
  where (s.id = v_section
      or s.id in (select p.section_id from public.lesson_placements p where p.lesson_id = p_lesson_id))
    and not s.published and not s.ever_published
    and exists (select 1 from public.lessons l where l.id = p_lesson_id and l.status = 'published');

  update public.content_sources set
    published_pack_hash = pack_hash,
    published_video_hash = video_hash
  where source_key = v_source.source_key;
  return 'published';
end;
$$;

-- publish_unit_test with two changes: a withdrawn test stays off, and a withdrawn lesson is not
-- waited for (a unit whose every lesson is withdrawn still waits).
create or replace function public.publish_unit_test(p_assessment_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_section uuid;
  v_published boolean;
  v_known public.content_unit_tests;
  v_waiting integer;
begin
  select a.section_id, a.published into v_section, v_published from public.assessments a
  where a.id = p_assessment_id and a.kind = 'exam' and a.lesson_id is null
  for update;
  if v_section is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  select u.* into v_known from public.content_unit_tests u
  where u.assessment_id = p_assessment_id for update;
  if exists (select 1 from public.assessments a where a.id = p_assessment_id and a.withdrawn_on is not null) then
    return 0;
  end if;
  select count(*) filter (where l.status <> 'published') + case when count(*) = 0 then 1 else 0 end
  into v_waiting
  from public.lessons l
  where l.withdrawn_on is null and (l.section_id = v_section
    or l.id in (select p.lesson_id from public.lesson_placements p where p.section_id = v_section));
  if v_waiting = 0 then
    if not v_published and v_known.published_test_hash is not null
      and v_known.published_test_hash = v_known.test_hash then
      return 0;
    end if;
    update public.assessments set published = true where id = p_assessment_id and not published;
    update public.content_unit_tests set published_test_hash = test_hash
    where assessment_id = p_assessment_id and test_hash is not null;
  end if;
  return v_waiting;
end;
$$;

-- The chapter exam is free when every lesson a kid can still open is.
create or replace function public.section_is_free(p_section uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_and(l.is_free), false)
  from public.lessons l
  join public.v_completable_lessons c on c.lesson_id = l.id
  where l.withdrawn_on is null and (l.section_id = p_section
    or exists (select 1 from public.lesson_placements lp where lp.lesson_id = l.id and lp.section_id = p_section))
$$;

-- Notifications: a kid's or parent's list and its count leave out the ones that lead to a
-- withdrawn lesson; the rows stay. The helper answers only ids, and none to a weak session.
create function public.withdrawn_lesson_ids()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select array(select l.id::text from public.lessons l
    where l.withdrawn_on is not null and public.strong_session())
$$;
revoke all on function public.withdrawn_lesson_ids() from public, anon;
grant execute on function public.withdrawn_lesson_ids() to authenticated, service_role;

create or replace function public.my_notifications(p_limit integer default 30, p_before timestamptz default null)
returns table (id uuid, kind text, title text, body text, data jsonb, read_at timestamptz, created_at timestamptz)
language plpgsql
stable
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
begin
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'p_limit must be between 1 and 100' using errcode = '22023';
  end if;
  return query
    select n.id, n.kind, n.title, n.body, n.data, n.read_at, n.created_at
    from public.notifications n
    where n.user_id = v_user and (p_before is null or n.created_at < p_before)
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn)
    order by n.created_at desc, n.id desc
    limit p_limit;
end;
$$;

create or replace function public.unread_notification_count()
returns integer
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
  v_withdrawn text[] := public.withdrawn_lesson_ids();
begin
  return (select count(*)::integer from public.notifications n
    where n.user_id = v_user and n.read_at is null
      and coalesce(n.data ->> 'lesson_id', '') <> all (v_withdrawn));
end;
$$;

-- The panel's counts leave withdrawn lessons and tests out.
create or replace function public.admin_usage_summary()
returns table (kids_total bigint, active_7d bigint, active_30d bigint, lessons_completed bigint, lessons_completed_30d bigint, avg_exam_pct numeric)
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
  activity as (
    select lp.kid_id, lp.updated_at as at from public.lesson_progress lp
    union all
    select a.kid_id, coalesce(a.submitted_at, a.started_at) from public.attempts a
  ),
  best as (
    select b.best_pct as pct
    from public.chapter_exam_bests(array(select kids.id from kids)) b
    join public.sections s on s.id = b.section_id and s.published
    join public.subjects su on su.id = s.subject_id and su.published
  )
  select
    (select count(*) from kids),
    (select count(distinct x.kid_id) from activity x join kids on kids.id = x.kid_id
      where x.at >= now() - interval '7 days'),
    (select count(distinct x.kid_id) from activity x join kids on kids.id = x.kid_id
      where x.at >= now() - interval '30 days'),
    (select count(*) from public.lesson_progress lp join kids on kids.id = lp.kid_id
      join public.lessons l on l.id = lp.lesson_id and l.withdrawn_on is null
      where lp.completed_at is not null),
    (select count(*) from public.lesson_progress lp join kids on kids.id = lp.kid_id
      join public.lessons l on l.id = lp.lesson_id and l.withdrawn_on is null
      where lp.completed_at >= now() - interval '30 days'),
    (select round(avg(b.pct), 1) from best b);
end;
$$;

create or replace function public.admin_question_misses(p_limit integer default 20)
returns table (question_id uuid, stem_md text, type text, where_used text, answers bigint, wrong bigint, wrong_pct numeric)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
  with marked as (
    select aa.question_id, aa.is_correct
    from public.attempt_answers aa
    join public.attempts a on a.id = aa.attempt_id
    join public.profiles k on k.id = a.kid_id and k.role = 'kid' and k.deactivated_at is null
    join public.assessments t on t.id = a.assessment_id and t.withdrawn_on is null
    left join public.lessons tl on tl.id = t.lesson_id
    where aa.is_correct is not null and tl.withdrawn_on is null
  ),
  counts as (
    select m.question_id, count(*) as answers, count(*) filter (where not m.is_correct) as wrong
    from marked m
    group by m.question_id
  ),
  places as (
    -- A lesson's quiz or exam by the lesson's title; a chapter exam by its book and title.
    select aq.question_id,
      case
        when l.id is not null then l.title || ' (' || s.kind || ')'
        else coalesce(c.book || ' › ', '') || c.title || ' (chapter exam)'
      end as place
    from public.assessment_questions aq
    join public.assessments s on s.id = aq.assessment_id
    left join public.lessons l on l.id = s.lesson_id
    left join public.sections c on c.id = s.section_id and s.lesson_id is null and s.kind = 'exam'
    where l.id is not null or c.id is not null
  ),
  used as (
    select p.question_id, string_agg(distinct p.place, ', ' order by p.place) as where_used
    from places p
    group by p.question_id
  )
  select c.question_id, q.stem_md, q.type::text, coalesce(u.where_used, ''), c.answers, c.wrong,
    round(100.0 * c.wrong / c.answers, 1)
  from counts c
  join public.questions q on q.id = c.question_id
  left join used u on u.question_id = c.question_id
  where c.wrong > 0
  order by c.wrong desc, round(100.0 * c.wrong / c.answers, 1) desc, c.question_id
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
end;
$$;
