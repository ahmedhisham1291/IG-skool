


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE TYPE "public"."app_role" AS ENUM (
    'parent',
    'kid',
    'teacher',
    'editor',
    'admin'
);


ALTER TYPE "public"."app_role" OWNER TO "postgres";


CREATE TYPE "public"."assessment_kind" AS ENUM (
    'quiz',
    'exam'
);


ALTER TYPE "public"."assessment_kind" OWNER TO "postgres";


CREATE TYPE "public"."attachment_kind" AS ENUM (
    'file',
    'link'
);


ALTER TYPE "public"."attachment_kind" OWNER TO "postgres";


CREATE TYPE "public"."attempt_status" AS ENUM (
    'in_progress',
    'submitted',
    'expired'
);


ALTER TYPE "public"."attempt_status" OWNER TO "postgres";


CREATE TYPE "public"."lesson_status" AS ENUM (
    'draft',
    'published'
);


ALTER TYPE "public"."lesson_status" OWNER TO "postgres";


CREATE TYPE "public"."push_platform" AS ENUM (
    'ios',
    'android'
);


ALTER TYPE "public"."push_platform" OWNER TO "postgres";


CREATE TYPE "public"."question_type" AS ENUM (
    'mcq',
    'numeric',
    'exact'
);


ALTER TYPE "public"."question_type" OWNER TO "postgres";


CREATE TYPE "public"."video_status" AS ENUM (
    'uploading',
    'ready',
    'errored'
);


ALTER TYPE "public"."video_status" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_attachment_kids"() RETURNS TABLE("kid_id" "uuid", "display_name" "text", "username" "text")
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.require_admin();
  return query
    select k.id, k.display_name, k.username
    from (select distinct a.kid_id as id from public.attachments a where a.kid_id is not null) x
    join public.profiles k on k.id = x.id
    order by k.display_name, k.username, k.id;
end;
$$;


ALTER FUNCTION "public"."admin_attachment_kids"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_find_kids"("p_query" "text") RETURNS TABLE("kid_id" "uuid", "username" "text", "display_name" "text", "parent_name" "text")
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_query text := lower(btrim(coalesce(p_query, '')));
begin
  if not (public.strong_session() and public.is_admin()) then
    raise exception 'only admins may search for kids' using errcode = '42501';
  end if;
  if char_length(v_query) < 2 or char_length(v_query) > 254 then
    raise exception 'the search needs 2 to 254 characters' using errcode = '22023';
  end if;

  if position('@' in v_query) > 0 then
    return query
      select k.id, k.username, k.display_name, p.display_name
      from auth.users u
      join public.profiles p on p.id = u.id and p.role = 'parent'
      join public.profiles k on k.parent_id = p.id and k.role = 'kid'
      where lower(u.email) = v_query
        and k.deactivated_at is null
      order by k.username
      limit 20;
  else
    return query
      select k.id, k.username, k.display_name, p.display_name
      from public.profiles k
      left join public.profiles p on p.id = k.parent_id
      where k.role = 'kid'
        and k.deactivated_at is null
        and starts_with(lower(k.username), v_query)
      order by k.username
      limit 20;
  end if;
end;
$$;


ALTER FUNCTION "public"."admin_find_kids"("p_query" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."admin_find_kids"("p_query" "text") IS 'Admins: kids by username prefix or by the parent''s exact email, for class membership (W15).';



CREATE OR REPLACE FUNCTION "public"."admin_people"("p_search" "text" DEFAULT NULL::"text", "p_role" "public"."app_role" DEFAULT NULL::"public"."app_role", "p_id" "uuid" DEFAULT NULL::"uuid", "p_parent" "uuid" DEFAULT NULL::"uuid", "p_limit" integer DEFAULT 25, "p_offset" integer DEFAULT 0) RETURNS TABLE("id" "uuid", "role" "public"."app_role", "display_name" "text", "username" "text", "parent_id" "uuid", "parent_name" "text", "deactivated_at" timestamp with time zone, "created_at" timestamp with time zone, "email" "text", "last_sign_in_at" timestamp with time zone, "invite_pending" boolean, "second_steps" "text"[], "kid_count" integer, "total_count" bigint)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_search text := nullif(lower(btrim(left(coalesce(p_search, ''), 100))), '');
begin
  perform public.require_admin();
  return query
  select
    p.id,
    p.role,
    p.display_name,
    p.username,
    p.parent_id,
    parent.display_name,
    p.deactivated_at,
    p.created_at,
    case when p.role = 'kid' then null else u.email::text end,
    u.last_sign_in_at,
    (u.invited_at is not null and u.last_sign_in_at is null),
    array_remove(array[
      case when exists (
        select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null
      ) then 'phone' end,
      case when exists (
        select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null
      ) then 'totp' end
    ], null),
    (select count(*)::integer from public.profiles k where k.parent_id = p.id),
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.profiles parent on parent.id = p.parent_id
  where (p_id is null or p.id = p_id)
    and (p_parent is null or p.parent_id = p_parent)
    and (p_role is null or p.role = p_role)
    and (
      v_search is null
      or strpos(lower(coalesce(p.display_name, '')), v_search) > 0
      or strpos(lower(coalesce(p.username, '')), v_search) > 0
      or (p.role <> 'kid' and strpos(lower(coalesce(u.email::text, '')), v_search) > 0)
    )
  order by lower(coalesce(p.display_name, p.username, '')), p.id
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;


ALTER FUNCTION "public"."admin_people"("p_search" "text", "p_role" "public"."app_role", "p_id" "uuid", "p_parent" "uuid", "p_limit" integer, "p_offset" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_question_misses"("p_limit" integer DEFAULT 20) RETURNS TABLE("question_id" "uuid", "stem_md" "text", "type" "text", "where_used" "text", "answers" bigint, "wrong" bigint, "wrong_pct" numeric)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."admin_question_misses"("p_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_section_usage"() RETURNS TABLE("subject_id" "uuid", "subject_title" "text", "section_id" "uuid", "section_title" "text", "lessons_live" bigint, "kids_started" bigint, "lessons_completed" bigint, "avg_exam_pct" numeric)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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
    left join public.lessons l on l.section_id = s.id and l.status = 'published' and l.kind = 'lesson'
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
    select lv.section_id,
      count(distinct lp.kid_id) filter (where lp.watched_s > 0 or lp.completed_at is not null)
        as kids_started,
      count(lp.completed_at) as lessons_completed
    from live lv
    join public.lesson_progress lp on lp.lesson_id = lv.lesson_id
    join kids on kids.id = lp.kid_id
    group by lv.section_id
  ),
  exams as (
    select b.section_id, round(avg(b.best_pct), 1) as avg_exam_pct
    from public.chapter_exam_bests(array(select kids.id from kids)) b
    group by b.section_id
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


ALTER FUNCTION "public"."admin_section_usage"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_set_deactivated"("p_user" "uuid", "p_deactivated" boolean) RETURNS timestamp with time zone
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_role public.app_role;
  v_at timestamptz;
begin
  perform public.require_admin();
  if not public.check_rate_limit('admin_set_deactivated:' || auth.uid()::text, 60, 3600) then
    raise exception 'rate limited' using errcode = 'PT429';
  end if;
  if p_user is null or p_deactivated is null then
    raise exception 'user and state are required' using errcode = '22023';
  end if;
  if p_user = auth.uid() then
    raise exception 'an admin cannot deactivate their own account' using errcode = '22023';
  end if;

  update public.profiles p
  set deactivated_at = case when p_deactivated then coalesce(p.deactivated_at, now()) else null end
  where p.id = p_user
  returning p.role, p.deactivated_at into v_role, v_at;
  if not found then
    raise exception 'no such user' using errcode = 'P0002';
  end if;

  if p_deactivated then
    perform public.revoke_sessions(p_user, null);
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    case when p_deactivated then 'user.deactivate' else 'user.reactivate' end,
    'profiles',
    p_user::text,
    jsonb_build_object('role', v_role)
  );
  return v_at;
end;
$$;


ALTER FUNCTION "public"."admin_set_deactivated"("p_user" "uuid", "p_deactivated" boolean) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_set_lessons_free"("p_free" boolean, "p_lesson" "uuid" DEFAULT NULL::"uuid", "p_section" "uuid" DEFAULT NULL::"uuid") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_count integer;
begin
  perform public.require_admin();
  if not public.check_rate_limit('admin_set_lessons_free:' || auth.uid()::text, 300, 3600) then
    raise exception 'rate limited' using errcode = 'PT429';
  end if;
  if p_free is null or (p_lesson is null) = (p_section is null) then
    raise exception 'one lesson or one chapter, and free or not' using errcode = '22023';
  end if;
  if not exists (select 1 from public.lessons l where l.id = p_lesson)
     and not exists (select 1 from public.sections s where s.id = p_section) then
    raise exception 'no such lesson or chapter' using errcode = 'P0002';
  end if;
  update public.lessons l set is_free = p_free
  where (l.id = p_lesson or l.section_id = p_section) and l.is_free <> p_free;
  get diagnostics v_count = row_count;
  if p_section is not null then
    insert into public.audit_log (actor_id, action, entity, entity_id, data)
    values (auth.uid(), 'content.set_free', 'sections', p_section::text,
      jsonb_build_object('free', p_free, 'lessons', v_count));
  end if;
  return v_count;
end;
$$;


ALTER FUNCTION "public"."admin_set_lessons_free"("p_free" boolean, "p_lesson" "uuid", "p_section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_usage_summary"() RETURNS TABLE("kids_total" bigint, "active_7d" bigint, "active_30d" bigint, "lessons_completed" bigint, "lessons_completed_30d" bigint, "avg_exam_pct" numeric)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."admin_usage_summary"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assert_can_see_kid"("p_kid" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  if p_kid is null or not (public.strong_session() and public.can_see_kid(p_kid)) then
    raise exception 'not allowed to read this kid''s progress' using errcode = '42501';
  end if;
end;
$$;


ALTER FUNCTION "public"."assert_can_see_kid"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assert_parent_of"("p_kid" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_strong_user();
  if p_kid is null or not public.is_parent_of(p_kid) then
    raise exception 'only the parent of this kid' using errcode = '42501';
  end if;
end;
$$;


ALTER FUNCTION "public"."assert_parent_of"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assert_strong_user"() RETURNS "uuid"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or not public.strong_session() then
    raise exception 'a signed-in, strong session is needed' using errcode = '42501';
  end if;
  return v_user;
end;
$$;


ALTER FUNCTION "public"."assert_strong_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assessment_is_live"("p_assessment" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return coalesce((
    select case
      when a.lesson_id is not null then public.lesson_is_live(a.lesson_id)
      when a.section_id is not null then public.section_exam_is_live(a.section_id)
      else true
    end
    from public.assessments a
    where a.id = p_assessment and a.published
  ), false);
end;
$$;


ALTER FUNCTION "public"."assessment_is_live"("p_assessment" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."assessment_is_live"("p_assessment" "uuid") IS 'Whether a quiz or an exam is shown to kids and parents: it is published, and its lesson or its chapter is live (lesson_is_live, section_exam_is_live, adr 0137). Results of one that is not are not told, listed or reported.';



CREATE OR REPLACE FUNCTION "public"."attachment_may_add"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select case u.role
      when 'admin' then true
      when 'editor' then p_class is null and p_kid is null
      when 'teacher' then public.lesson_is_live(p_lesson) and (
        (p_class is not null and p_kid is null and exists (
          select 1 from public.classes c where c.id = p_class and c.teacher_id = p_user))
        or (p_kid is not null and p_class is null and exists (
          select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
          where cm.kid_id = p_kid and c.teacher_id = p_user))
      )
      else false
    end
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
  and num_nonnulls(p_class, p_kid) <= 1
  and exists (select 1 from public.lessons l where l.id = p_lesson)
  and (p_class is null or exists (select 1 from public.classes c where c.id = p_class))
  and (p_kid is null or exists (
    select 1 from public.profiles k where k.id = p_kid and k.role = 'kid' and k.deactivated_at is null))
$$;


ALTER FUNCTION "public"."attachment_may_add"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."attachment_may_read"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select case
      when u.role = 'admin' or p_created_by = p_user then true
      when u.role = 'editor' then p_class is null and p_kid is null
      when u.role = 'teacher' then
        case
          when p_class is not null then exists (
            select 1 from public.classes c where c.id = p_class and c.teacher_id = p_user)
          when p_kid is not null then exists (
            select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
            where cm.kid_id = p_kid and c.teacher_id = p_user)
          else public.lesson_is_live(p_lesson)
        end
      when u.role = 'kid' then public.lesson_is_live(p_lesson)
        and public.year_allows_lesson(p_user, p_lesson)
        and (
          (p_class is null and p_kid is null)
          or p_kid = p_user
          or (p_class is not null and exists (
            select 1 from public.class_members cm where cm.class_id = p_class and cm.kid_id = p_user))
        )
      when u.role = 'parent' then public.lesson_is_live(p_lesson) and (
        (p_class is null and p_kid is null)
        or (p_kid is not null and exists (
          select 1 from public.profiles k where k.id = p_kid and k.role = 'kid' and k.parent_id = p_user))
        or (p_class is not null and exists (
          select 1 from public.class_members cm join public.profiles k on k.id = cm.kid_id
          where cm.class_id = p_class and k.role = 'kid' and k.parent_id = p_user))
      )
      else false
    end
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
$$;


ALTER FUNCTION "public"."attachment_may_read"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."attachment_may_remove"("p_user" "uuid", "p_created_by" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select u.role = 'admin' or (p_created_by = p_user and u.role in ('teacher', 'editor'))
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
$$;


ALTER FUNCTION "public"."attachment_may_remove"("p_user" "uuid", "p_created_by" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."attachments_daily_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if new.created_by is null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('attachments:' || new.created_by::text));
  if (select count(*) from public.attachments a
      where a.created_by = new.created_by and a.created_at > now() - interval '1 day') >= 50 then
    raise exception 'daily attachment limit reached' using errcode = 'PT429';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."attachments_daily_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."audit_class_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
begin
  if tg_table_name = 'classes' then
    if tg_op = 'UPDATE'
      and (v_new ->> 'name') is not distinct from (v_old ->> 'name')
      and (v_new ->> 'teacher_id') is not distinct from (v_old ->> 'teacher_id') then
      return null;
    end if;
    insert into public.audit_log (actor_id, action, entity, entity_id, data)
    values (
      auth.uid(),
      'class.' || lower(tg_op),
      'classes',
      v_row ->> 'id',
      jsonb_strip_nulls(jsonb_build_object(
        'name', v_row ->> 'name',
        'teacher_id', v_row ->> 'teacher_id',
        'old_teacher_id', case when tg_op = 'UPDATE' then v_old ->> 'teacher_id' end
      ))
    );
  else
    insert into public.audit_log (actor_id, action, entity, entity_id, data)
    values (
      auth.uid(),
      case tg_op when 'INSERT' then 'class.member_add' when 'DELETE' then 'class.member_remove'
        else 'class.member_update' end,
      'class_members',
      v_row ->> 'class_id',
      jsonb_strip_nulls(jsonb_build_object(
        'kid_id', v_row ->> 'kid_id',
        'old_kid_id', case when tg_op = 'UPDATE' then v_old ->> 'kid_id' end,
        'old_class_id', case when tg_op = 'UPDATE' then v_old ->> 'class_id' end
      ))
    );
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."audit_class_change"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."audit_class_change"() IS 'Writes each change of classes and class_members to audit_log (W15).';



CREATE OR REPLACE FUNCTION "public"."audit_content_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
  v_changed jsonb := '{}'::jsonb;
  v_key text;
begin
  if tg_op = 'UPDATE' then
    for v_key in select jsonb_object_keys(v_new) loop
      continue when v_key in ('updated_at', 'created_at', 'published_at');
      continue when (v_new -> v_key) is not distinct from (v_old -> v_key);
      v_changed := v_changed || jsonb_build_object(
        v_key,
        case
          when v_key in ('summary', 'notes_md') then jsonb_build_object('length', char_length(v_new ->> v_key))
          else jsonb_build_object('old', v_old -> v_key, 'new', v_new -> v_key)
        end
      );
    end loop;
    -- Nothing an editor changed (only timestamps): no entry.
    if v_changed = '{}'::jsonb then
      return null;
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'content.' || lower(tg_op),
    tg_table_name,
    v_row ->> 'id',
    jsonb_strip_nulls(jsonb_build_object(
      'title', v_row ->> 'title',
      'changed', case when tg_op = 'UPDATE' then v_changed end
    ))
  );
  return null;
end;
$$;


ALTER FUNCTION "public"."audit_content_change"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."audit_content_change"() IS 'Writes each change of subjects, sections and lessons to audit_log (W06).';



CREATE OR REPLACE FUNCTION "public"."audit_plan_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  if tg_op <> 'INSERT' then
    v_old := jsonb_build_object(
      'code', old.code, 'title', old.title, 'store_product_id', old.store_product_id,
      'price_cents', old.price_cents, 'currency', old.currency,
      'billing_interval', old.billing_interval, 'active', old.active, 'level', old.level,
      'provider', old.provider);
  end if;
  if tg_op <> 'DELETE' then
    v_new := jsonb_build_object(
      'code', new.code, 'title', new.title, 'store_product_id', new.store_product_id,
      'price_cents', new.price_cents, 'currency', new.currency,
      'billing_interval', new.billing_interval, 'active', new.active, 'level', new.level,
      'provider', new.provider);
  end if;
  if tg_op = 'UPDATE' and v_new = v_old then
    return null;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(), 'plans.' || lower(tg_op), 'plans', coalesce(new.id, old.id)::text,
    jsonb_strip_nulls(jsonb_build_object(
      'code', coalesce(new.code, old.code),
      'old', v_old,
      'new', v_new
    ))
  );
  return null;
end;
$$;


ALTER FUNCTION "public"."audit_plan_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."audit_question_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
  v_changed text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(key order by key) into v_changed
    from jsonb_object_keys(v_new) as key
    where key not in ('updated_at', 'created_at')
      and (v_new -> key) is distinct from (v_old -> key);
    if v_changed is null then
      return null;
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'content.' || lower(tg_op),
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'question_id'),
    jsonb_strip_nulls(jsonb_build_object(
      'type', v_row ->> 'type',
      'assessment_id', v_row ->> 'assessment_id',
      'question_id', case when tg_table_name = 'assessment_questions' then v_row ->> 'question_id' end,
      'changed', to_jsonb(v_changed)
    ))
  );
  return null;
end;
$$;


ALTER FUNCTION "public"."audit_question_change"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."audit_question_change"() IS 'Writes each change of questions, question_keys and assessment_questions to audit_log, without values (W10).';



CREATE OR REPLACE FUNCTION "public"."audit_settings_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_key text := coalesce(new.key, old.key);
  v_old jsonb := case when tg_op = 'INSERT' then null else old.value end;
  v_new jsonb := case when tg_op = 'DELETE' then null else new.value end;
begin
  if tg_op = 'UPDATE' and v_old = v_new and old.is_public = new.is_public then
    return null;
  end if;
  if v_key = 'consent.guardian' then
    v_old := case when v_old is null then null
      else jsonb_build_object('version', v_old -> 'version', 'length', char_length(v_old ->> 'text')) end;
    v_new := case when v_new is null then null
      else jsonb_build_object('version', v_new -> 'version', 'length', char_length(v_new ->> 'text')) end;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(),
    'settings.' || lower(tg_op),
    'app_settings',
    v_key,
    jsonb_strip_nulls(jsonb_build_object('old', v_old, 'new', v_new))
  );
  return null;
end;
$$;


ALTER FUNCTION "public"."audit_settings_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."auth_lock_check"("p_kind" "text", "p_subject" "uuid", "p_valid" boolean, "p_max" integer, "p_lock_s" integer) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_fail_key text := 'auth-fail:' || p_kind || ':' || p_subject::text;
  v_lock_key text := 'auth-lock:' || p_kind || ':' || p_subject::text;
  v_failures integer;
begin
  perform pg_advisory_xact_lock(hashtext(v_fail_key));
  -- A lock row's window_start is the moment the lock began.
  delete from public.rate_limits r
  where r.key = v_lock_key and r.window_start <= now() - make_interval(secs => p_lock_s);
  if exists (select 1 from public.rate_limits r where r.key = v_lock_key) then
    return false;
  end if;

  -- A failure row's window_start is the moment of the failure.
  delete from public.rate_limits r
  where r.key = v_fail_key and r.window_start <= now() - make_interval(secs => p_lock_s);
  if p_valid then
    delete from public.rate_limits r where r.key = v_fail_key;
    return true;
  end if;

  insert into public.rate_limits as r (key, window_start, count)
  values (v_fail_key, now(), 1)
  on conflict (key, window_start) do update set count = r.count + 1;
  select coalesce(sum(r.count), 0) into v_failures from public.rate_limits r where r.key = v_fail_key;

  if v_failures >= p_max then
    delete from public.rate_limits r where r.key = v_fail_key;
    insert into public.rate_limits (key, window_start, count) values (v_lock_key, now(), 1)
    on conflict (key, window_start) do nothing;
  end if;
  -- This try was wrong: Auth answers as for any wrong password or code.
  return true;
end;
$$;


ALTER FUNCTION "public"."auth_lock_check"("p_kind" "text", "p_subject" "uuid", "p_valid" boolean, "p_max" integer, "p_lock_s" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."auth_lock_check"("p_kind" "text", "p_subject" "uuid", "p_valid" boolean, "p_max" integer, "p_lock_s" integer) IS 'Counts a failed sign-in step and locks for p_lock_s seconds once p_max failures fall inside any p_lock_s seconds. False while locked.';



CREATE OR REPLACE FUNCTION "public"."award_points"("p_kid" "uuid", "p_kind" "text", "p_ref" "text", "p_points" integer) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_today integer;
  v_gift uuid;
begin
  select coalesce(sum(e.points), 0) into v_today from public.point_events e
  where e.kid_id = p_kid and e.kind <> 'streak'
    and e.earned_at >= (date_trunc('day', now() at time zone public.study_zone()) at time zone public.study_zone());
  insert into public.point_events (kid_id, kind, ref, points)
  values (p_kid, p_kind, p_ref,
    case when p_kind = 'streak' then p_points else greatest(0, least(p_points, 200 - v_today)) end)
  on conflict (kid_id, kind, ref) do nothing;
  if not found then return; end if;
  update public.gifts g set reached_at = now()
  where g.kid_id = p_kid and g.given_at is null and g.reached_at is null and g.points <= public.points_left(p_kid)
  returning g.id into v_gift;
  if v_gift is not null then
    perform public.raise_notification_event('gift_reached', v_gift);
  end if;
end;
$$;


ALTER FUNCTION "public"."award_points"("p_kid" "uuid", "p_kind" "text", "p_ref" "text", "p_points" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."award_points"("p_kid" "uuid", "p_kind" "text", "p_ref" "text", "p_points" integer) IS 'Gives a kid points once for a thing, at most 200 a day besides streak rewards (docs/adr/0171, 0179). Called by triggers.';



CREATE OR REPLACE FUNCTION "public"."can_access_lesson"("user" "uuid", "lesson" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.lesson_open_to(can_access_lesson."user", can_access_lesson.lesson,
    public.lesson_is_live(can_access_lesson.lesson))
$$;


ALTER FUNCTION "public"."can_access_lesson"("user" "uuid", "lesson" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_access_section"("user" "uuid", "section" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.section_open_to(can_access_section."user", can_access_section.section,
    public.section_exam_is_live(can_access_section.section))
$$;


ALTER FUNCTION "public"."can_access_section"("user" "uuid", "section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_add_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.attachment_may_add((select auth.uid()), p_lesson, p_class, p_kid)
$$;


ALTER FUNCTION "public"."can_add_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_finish_attempt"("user" "uuid", "attempt" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select case
      when a.lesson_id is not null then
        public.lesson_open_to(t.kid_id, a.lesson_id, public.lesson_is_published(a.lesson_id))
      when a.section_id is not null then
        public.section_open_to(t.kid_id, a.section_id, public.section_is_published(a.section_id))
      else false
    end
    from public.attempts t
    join public.assessments a on a.id = t.assessment_id and a.published
    where t.id = can_finish_attempt.attempt and t.kid_id = can_finish_attempt."user"
  ), false)
$$;


ALTER FUNCTION "public"."can_finish_attempt"("user" "uuid", "attempt" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."can_finish_attempt"("user" "uuid", "attempt" "uuid") IS 'Whether the kid may go on with this attempt of theirs: can_access_lesson/section without the completeness of the lesson (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."can_read_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.attachment_may_read((select auth.uid()), p_lesson, p_class, p_kid, p_created_by)
$$;


ALTER FUNCTION "public"."can_read_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_remove_attachment"("p_created_by" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.attachment_may_remove((select auth.uid()), p_created_by)
$$;


ALTER FUNCTION "public"."can_remove_attachment"("p_created_by" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_see_attempt"("attempt" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (select 1 from public.attempts a where a.id = attempt and public.can_see_kid(a.kid_id))
$$;


ALTER FUNCTION "public"."can_see_attempt"("attempt" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."can_see_kid"("kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select (kid = (select auth.uid()) and coalesce(public.current_app_role() = 'kid', false))
    or public.is_parent_of(kid)
    or public.teaches_kid(kid)
    or public.is_admin()
$$;


ALTER FUNCTION "public"."can_see_kid"("kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."chapter_exam_best_pct"("p_kid" "uuid", "p_section" "uuid") RETURNS numeric
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select b.best_pct from public.chapter_exam_bests(array[p_kid]) b where b.section_id = p_section
$$;


ALTER FUNCTION "public"."chapter_exam_best_pct"("p_kid" "uuid", "p_section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) RETURNS TABLE("kid_id" "uuid", "section_id" "uuid", "best_pct" numeric)
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  -- The one rule of the chapter grade: the best submitted attempt of a published section exam
  -- (not a lesson's, not a training exam's), per kid and section, as v_unit_test_progress.best_pct.
  -- Runs as the caller, so the policies decide. As in lesson_progress_of_kids() (adr 0111), each
  -- kid's attempts are read by key (attempts_kid_idx), so a parent's or a class's read never touches
  -- another family's attempts, whatever the statistics say. Then the exams these kids handed in are
  -- read once, by id: whether a chapter's exam is live (adr 0137) is asked for those only, not for
  -- the whole catalogue.
  with handed_in as materialized (
    select k.id as kid_id, b.assessment_id, b.best_pct
    from (select distinct u.id from unnest(p_kids) as u(id)) k
    cross join lateral (
      select t.assessment_id, max(round(100 * t.score / t.max_score, 2)) as best_pct
      from public.attempts t
      where t.kid_id = k.id
        and t.status = 'submitted' and t.score is not null and t.max_score > 0
      group by t.assessment_id
    ) b
  ),
  exams as materialized (
    select a.id, a.section_id
    from public.assessments a
    join public.sections s on s.id = a.section_id and not s.exams_only
    where a.id = any (array(select distinct h.assessment_id from handed_in h))
      and a.lesson_id is null and a.kind = 'exam' and a.published
      and (not (select public.complete_lessons_only()) or public.section_exam_is_live(a.section_id))
  )
  select h.kid_id, e.section_id, max(h.best_pct)
  from handed_in h
  join exams e on e.id = h.assessment_id
  group by h.kid_id, e.section_id
$$;


ALTER FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) IS 'Each listed kid''s best submitted percentage on each published chapter exam (a section exam), the exams read once and each kid''s attempts by key; the caller''s policies apply (adr 0112).';



CREATE OR REPLACE FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS TABLE("kid_id" "uuid", "grade_pct" numeric)
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  with bests as materialized (
    select b.kid_id, b.section_id, b.best_pct from public.chapter_exam_bests(p_kids) b
  ),
  graded as materialized (
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id and su.published
    where s.id = any (array(select distinct b.section_id from bests b))
      and s.published and (p_subject is null or s.subject_id = p_subject)
  )
  select b.kid_id, round(avg(b.best_pct), 2)
  from bests b
  join graded g on g.id = b.section_id
  group by b.kid_id
$$;


ALTER FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid") IS 'Each listed kid''s grade: the average of their best chapter exam percentages over the published sections of published subjects (of one subject when given); no row before a chapter exam is handed in (adr 0112).';



CREATE OR REPLACE FUNCTION "public"."chapter_labs"() RETURNS TABLE("section_id" "uuid", "lab_position" integer, "title" "text", "lab_slug" "text")
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is null or not public.strong_session() then
    return;
  end if;
  return query
    with shown as (
      select l.section_id as unit, l.position as place, l.id
      from public.lessons l
      union all
      select p.section_id, p.position, p.lesson_id
      from public.lesson_placements p
    )
    select s.unit, min(s.place), l.title, l.lab_slug
    from shown s
    join public.lessons l on l.id = s.id
    join public.v_lesson_state v on v.lesson_id = l.id
    where v.published and v.in_use and v.has_lab and v.kind = 'lesson'
      and s.unit = any ((select public.live_section_ids())::uuid[])
    group by s.unit, l.id, l.title, l.lab_slug
    order by s.unit, min(s.place), l.title;
end;
$$;


ALTER FUNCTION "public"."chapter_labs"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."chapter_labs"() IS 'Every lab of each chapter the caller sees, in lesson order, with its lesson''s title and no lesson id: also labs of published lessons that are not complete yet. Drafts, withdrawn lessons and recap items are not in it (docs/adr/0157).';



CREATE OR REPLACE FUNCTION "public"."check_app_setting"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v jsonb := new.value;
begin
  if new.key = 'free_period' or new.key like 'feature.%' then
    if jsonb_typeof(v) <> 'boolean' then
      raise exception 'setting % must be true or false', new.key using errcode = '23514';
    end if;
  elsif new.key = 'exam.default_time_limit_s' then
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 60 and 14400
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'exam.default_time_limit_s must be whole seconds from 60 to 14400' using errcode = '23514';
    end if;
  elsif new.key = 'exam.default_max_attempts' then
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 1 and 10
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'exam.default_max_attempts must be a whole number from 1 to 10' using errcode = '23514';
    end if;
  elsif new.key = 'family.max_kids' then
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 1 and 10
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'family.max_kids must be a whole number from 1 to 10' using errcode = '23514';
    end if;
  elsif new.key = 'consent.guardian' then
    if jsonb_typeof(v) <> 'object'
       or jsonb_typeof(v -> 'version') is distinct from 'string'
       or jsonb_typeof(v -> 'text') is distinct from 'string'
       or char_length(btrim(v ->> 'version')) not between 1 and 40
       or char_length(btrim(v ->> 'text')) not between 1 and 20000
       or (select count(*) from jsonb_object_keys(v)) <> 2 then
      raise exception 'consent.guardian must be {version, text}' using errcode = '23514';
    end if;
    -- Parents accept a version: changed words need a new version, and the text stays public.
    if tg_op = 'UPDATE' and (old.value ->> 'text') is distinct from (v ->> 'text')
       and (old.value ->> 'version') = (v ->> 'version') then
      raise exception 'a changed consent text needs a new version' using errcode = '23514';
    end if;
    new.is_public := true;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_app_setting"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_class_roles"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if tg_table_name = 'classes' then
    if tg_op = 'UPDATE' and new.teacher_id is not null
      and new.teacher_id is distinct from old.teacher_id and not public.teachers_on() then
      raise exception 'teachers are switched off' using errcode = '42501';
    end if;
    if new.teacher_id is not null and not exists (
      select 1 from public.profiles p where p.id = new.teacher_id and p.role = 'teacher'
    ) then
      raise exception 'a class is taught by a teacher' using errcode = '23514';
    end if;
  elsif not exists (
    select 1 from public.profiles p where p.id = new.kid_id and p.role = 'kid'
  ) then
    raise exception 'class members are kids' using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_class_roles"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_exam_attempt_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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
    raise exception 'no attempts left at this exam' using errcode = 'IG006';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_exam_attempt_limit"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."check_exam_attempt_limit"() IS 'Refuses an attempt past assessments.max_attempts of an exam, under the kid''s row lock (adr 0070, addendum). start-attempt answers IG006 as conflict.';



CREATE OR REPLACE FUNCTION "public"."check_exam_key_revealed"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_exam uuid;
begin
  -- Each branch names only the fields of its own table: plpgsql resolves them at run time.
  if tg_table_name = 'assessments' then
    v_exam := new.id;
  else
    v_exam := new.assessment_id;
  end if;
  if not exists (
    select 1 from public.assessments a where a.id = v_exam and a.kind = 'exam' and a.published
  ) then
    return null;
  end if;
  if tg_table_name = 'assessments' then
    if (tg_op = 'INSERT' or not old.published or old.kind <> 'exam')
       and public.exam_key_revealed(v_exam) then
      raise exception 'a question of this exam may already have been shown with its answer'
        using errcode = 'IG001';
    end if;
  elsif exists (
    select 1 from public.assessment_questions aq
    where aq.assessment_id = v_exam and aq.question_id = new.question_id
  ) and public.exam_key_revealed(v_exam, new.question_id) then
    raise exception 'this question may already have been shown with its answer'
      using errcode = 'IG001';
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."check_exam_key_revealed"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_family_kid_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_max integer := public.family_max_kids();
  v_parent_role public.app_role;
begin
  if new.role <> 'kid' or new.parent_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.parent_id is not distinct from old.parent_id
     and new.role = old.role then
    return new;
  end if;
  select p.role into v_parent_role from public.profiles p where p.id = new.parent_id for update;
  if not coalesce(public.may_have_kids(v_parent_role), false) then
    raise exception 'a kid''s parent must be a parent or an admin' using errcode = '23514';
  end if;
  if v_parent_role = 'admin' then
    -- Auth makes a kid in two statements, so a new kid arrives here as an update of a profile that
    -- is not a kid's yet. One that is a kid's already belongs to somebody and is never moved here.
    if tg_op = 'UPDATE' and old.role = 'kid' then
      raise exception 'a kid is not moved under an admin' using errcode = '23514';
    end if;
    return new;
  end if;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_family_kid_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_lesson_placement"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_home uuid;
  v_home_subject uuid;
  v_subject uuid;
begin
  select l.section_id into v_home from public.lessons l where l.id = new.lesson_id;
  select s.subject_id into v_home_subject from public.sections s where s.id = v_home;
  select s.subject_id into v_subject from public.sections s where s.id = new.section_id;
  if new.section_id = v_home then
    raise exception 'a lesson is not placed in its own unit' using errcode = '23514';
  end if;
  if v_subject is distinct from v_home_subject then
    raise exception 'a lesson is placed only in a unit of its own subject' using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_lesson_placement"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_lesson_recap_cover"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not exists (select 1 from public.lessons where id = new.recap_id and kind = 'recap') then
    raise exception 'a recap cover starts at a recap item' using errcode = '23514';
  end if;
  if not exists (select 1 from public.lessons where id = new.lesson_id and kind = 'lesson') then
    raise exception 'a recap covers one-topic lessons only' using errcode = '23514';
  end if;
  if (select s.subject_id from public.lessons l join public.sections s on s.id = l.section_id where l.id = new.recap_id)
     is distinct from
     (select s.subject_id from public.lessons l join public.sections s on s.id = l.section_id where l.id = new.lesson_id) then
    raise exception 'a recap covers lessons of its own subject' using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_lesson_recap_cover"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_question_kind"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_kind public.assessment_kind;
begin
  if tg_table_name = 'assessment_questions' then
    select a.kind into v_kind from public.assessments a where a.id = new.assessment_id;
    if exists (
      select 1 from public.assessment_questions aq
      join public.assessments a on a.id = aq.assessment_id
      where aq.question_id = new.question_id and aq.assessment_id <> new.assessment_id
        and a.kind <> v_kind
    ) then
      raise exception 'a question is in quizzes or in exams, never both' using errcode = '23514';
    end if;
  elsif new.kind is distinct from old.kind and exists (
    select 1 from public.assessment_questions mine
    join public.assessment_questions other on other.question_id = mine.question_id
      and other.assessment_id <> mine.assessment_id
    join public.assessments a on a.id = other.assessment_id
    where mine.assessment_id = new.id and a.kind <> new.kind
  ) then
    raise exception 'a question is in quizzes or in exams, never both' using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."check_question_kind"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."check_rate_limit"("key" "text", "max" integer, "window_s" integer) RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  delete from public.rate_limits r
  where r.key = check_rate_limit.key
    and r.window_start < to_timestamp(floor(extract(epoch from now()) / check_rate_limit.window_s) * check_rate_limit.window_s);

  insert into public.rate_limits as r (key, window_start, count)
  values (
    check_rate_limit.key,
    to_timestamp(floor(extract(epoch from now()) / check_rate_limit.window_s) * check_rate_limit.window_s),
    1
  )
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count <= check_rate_limit.max;
$$;


ALTER FUNCTION "public"."check_rate_limit"("key" "text", "max" integer, "window_s" integer) OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."notification_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "kind" "text" NOT NULL,
    "entity_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "claimed_at" timestamp with time zone,
    "tries" integer DEFAULT 0 NOT NULL,
    "processed_at" timestamp with time zone,
    "last_error" "text",
    CONSTRAINT "notification_events_kind_check" CHECK (("kind" = ANY (ARRAY['lesson_published'::"text", 'attachment_added'::"text", 'exam_result'::"text", 'kid_signed_in'::"text", 'kid_added'::"text", 'kid_code_made'::"text", 'password_changed'::"text", 'number_changed'::"text", 'email_changed'::"text", 'new_device'::"text", 'gift_reached'::"text"]))),
    CONSTRAINT "notification_events_last_error_check" CHECK (("char_length"("last_error") <= 300))
);


ALTER TABLE "public"."notification_events" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."claim_notification_events"("p_limit" integer DEFAULT 50) RETURNS SETOF "public"."notification_events"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  update public.notification_events e
  set claimed_at = now(), tries = e.tries + 1
  where e.id in (
    select x.id from public.notification_events x
    where x.processed_at is null and x.tries < 5
      and (x.claimed_at is null or x.claimed_at < now() - interval '5 minutes')
    order by x.created_at
    limit least(greatest(coalesce(p_limit, 50), 1), 500)
    for update skip locked
  )
  returning e.*;
$$;


ALTER FUNCTION "public"."claim_notification_events"("p_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."claim_parent_session"("p_parent" "uuid", "p_session" "uuid", "p_device" "text", "p_platform" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_created timestamptz;
  v_old public.parent_sessions;
  v_known text;
  v_audit uuid;
begin
  if p_platform is null or p_platform not in ('app', 'web') then
    raise exception 'unknown platform' using errcode = '22023';
  end if;
  perform 1 from public.profiles p
  where p.id = p_parent and p.role = 'parent' and p.deactivated_at is null
  for no key update;
  if not found or not public.parent_session_proven(p_parent, p_session) then
    return false;
  end if;
  select s.created_at into v_created from auth.sessions s
  where s.id = p_session and s.user_id = p_parent and (s.not_after is null or s.not_after > now());
  if not found then
    return false;
  end if;
  select * into v_old from public.parent_sessions ps where ps.parent_id = p_parent;
  if v_old.session_id = p_session then
    return true;
  end if;
  if exists (
    select 1 from auth.sessions s
    where s.id = v_old.session_id and s.user_id = p_parent and (s.created_at, s.id) > (v_created, p_session)
  ) then
    perform public.end_session(p_parent, p_session);
    return false;
  end if;

  v_known := case p_platform when 'app' then v_old.app_device else v_old.web_device end;
  insert into public.parent_sessions as ps
    (parent_id, device_id, session_id, platform, started_at, app_device, web_device)
  values (p_parent, p_device, p_session, p_platform, now(),
    case p_platform when 'app' then p_device end, case p_platform when 'web' then p_device end)
  on conflict (parent_id) do update set
    device_id = excluded.device_id, session_id = excluded.session_id,
    platform = excluded.platform, started_at = excluded.started_at,
    app_device = coalesce(excluded.app_device, ps.app_device),
    web_device = coalesce(excluded.web_device, ps.web_device);

  -- A newer sign-in that has not claimed yet is left alone: it takes over when it does.
  delete from public.verified_sessions v using auth.sessions s
  where s.id = v.session_id and s.user_id = p_parent and (s.created_at, s.id) < (v_created, p_session);
  delete from auth.sessions s
  where s.user_id = p_parent and (s.created_at, s.id) < (v_created, p_session);
  -- The older phone gets no more pushes about the children; the app registers again after sign-in.
  delete from public.push_tokens t where t.user_id = p_parent;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_parent, 'account.new_device', 'profiles', p_parent::text,
    jsonb_build_object('platform', p_platform, 'known', v_known is not distinct from p_device))
  returning id into v_audit;
  -- The very first sign-in of an account is no news.
  if v_old.parent_id is not null and v_known is distinct from p_device then
    perform public.raise_notification_event('new_device', v_audit);
  end if;
  return true;
end;
$$;


ALTER FUNCTION "public"."claim_parent_session"("p_parent" "uuid", "p_session" "uuid", "p_device" "text", "p_platform" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."claim_parent_session"("p_parent" "uuid", "p_session" "uuid", "p_device" "text", "p_platform" "text") IS 'parent-session: the parent''s one live session, app and website together; older ones end at once (docs/adr/0132).';



CREATE OR REPLACE FUNCTION "public"."complete_lessons_only"() RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return coalesce(
    (select s.value <> 'false'::jsonb from public.app_settings s where s.key = 'feature.complete_lessons_only'),
    true);
end;
$$;


ALTER FUNCTION "public"."complete_lessons_only"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."complete_lessons_only"() IS 'Whether kids and parents see complete lessons only (adr 0137): app_settings feature.complete_lessons_only, on when missing.';



CREATE OR REPLACE FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return exists (
    select 1 from public.lessons l
    where l.id = p_lesson and l.status = 'published' and l.withdrawn_on is null
  )
  and public.lesson_missing_parts(p_lesson) = '{}';
end;
$$;


ALTER FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") IS 'Published, not withdrawn and with nothing missing (lesson_missing_parts, adr 0137).';



CREATE OR REPLACE FUNCTION "public"."lesson_mistakes_ok"("p" "jsonb") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) <= 4
    and not exists (
      select 1 from jsonb_array_elements(p) m
      where jsonb_typeof(m) <> 'object'
        or (select count(*) from jsonb_object_keys(m)) <> 3
        or jsonb_typeof(m -> 'wrong_md') is distinct from 'string'
        or jsonb_typeof(m -> 'why_md') is distinct from 'string'
        or jsonb_typeof(m -> 'right_md') is distinct from 'string'
        or length(m ->> 'wrong_md') not between 1 and 2000
        or length(m ->> 'why_md') not between 1 and 2000
        or length(m ->> 'right_md') not between 1 and 2000
    )
$$;


ALTER FUNCTION "public"."lesson_mistakes_ok"("p" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."live_lesson_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select l.lesson_id from public.v_lesson_state l
    where l.published
      and (not (select public.complete_lessons_only())
        or l.lesson_id = any ((select public.complete_lesson_ids())::uuid[]))
  );
end;
$$;


ALTER FUNCTION "public"."live_lesson_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."live_lesson_ids"() IS 'Every lesson lesson_is_live() says yes to (adr 0137), for the read policies: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';



CREATE TABLE IF NOT EXISTS "public"."assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "kind" "public"."assessment_kind" NOT NULL,
    "lesson_id" "uuid",
    "section_id" "uuid",
    "title" "text" NOT NULL,
    "time_limit_s" integer,
    "max_attempts" integer,
    "published" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "withdrawn_reason" "text",
    "withdrawn_on" "date",
    CONSTRAINT "assessments_exam_limits" CHECK ((("kind" = 'quiz'::"public"."assessment_kind") OR (("time_limit_s" IS NOT NULL) AND ("max_attempts" IS NOT NULL)))),
    CONSTRAINT "assessments_max_attempts_check" CHECK (("max_attempts" > 0)),
    CONSTRAINT "assessments_one_parent" CHECK (("num_nonnulls"("lesson_id", "section_id") <= 1)),
    CONSTRAINT "assessments_quiz_unlimited" CHECK ((("kind" = 'exam'::"public"."assessment_kind") OR ("max_attempts" IS NULL))),
    CONSTRAINT "assessments_time_limit_s_check" CHECK (("time_limit_s" > 0)),
    CONSTRAINT "assessments_title_check" CHECK ((("char_length"("title") >= 1) AND ("char_length"("title") <= 160))),
    CONSTRAINT "assessments_withdrawn_is_hidden" CHECK ((("withdrawn_on" IS NULL) OR (NOT "published"))),
    CONSTRAINT "assessments_withdrawn_reason_length" CHECK ((("char_length"("withdrawn_reason") >= 1) AND ("char_length"("withdrawn_reason") <= 300))),
    CONSTRAINT "assessments_withdrawn_whole" CHECK ((("withdrawn_on" IS NULL) = ("withdrawn_reason" IS NULL)))
);


ALTER TABLE "public"."assessments" OWNER TO "postgres";


COMMENT ON COLUMN "public"."assessments"."max_attempts" IS 'Exams only; quizzes have unlimited tries (null).';



COMMENT ON COLUMN "public"."assessments"."withdrawn_on" IS 'Set while the unit''s unit-test.json carries `withdrawn` (adr 0129): the exam stays unpublished. Written only by content-publish.';



CREATE TABLE IF NOT EXISTS "public"."attempts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "kid_id" "uuid" NOT NULL,
    "status" "public"."attempt_status" DEFAULT 'in_progress'::"public"."attempt_status" NOT NULL,
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deadline_at" timestamp with time zone,
    "submitted_at" timestamp with time zone,
    "score" numeric(8,2),
    "max_score" numeric(8,2),
    "question_ids" "uuid"[],
    CONSTRAINT "attempts_max_score_check" CHECK (("max_score" >= (0)::numeric)),
    CONSTRAINT "attempts_score_check" CHECK (("score" >= (0)::numeric)),
    CONSTRAINT "attempts_score_le_max" CHECK ((("score" IS NULL) OR ("max_score" IS NULL) OR ("score" <= "max_score")))
);


ALTER TABLE "public"."attempts" OWNER TO "postgres";


COMMENT ON COLUMN "public"."attempts"."question_ids" IS 'The questions drawn for the attempt by start-attempt, in the order shown (adr 0047, adr 0115); null for attempts started before adr 0047.';



CREATE TABLE IF NOT EXISTS "public"."lesson_progress" (
    "kid_id" "uuid" NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "watched_s" integer DEFAULT 0 NOT NULL,
    "watched_pct" numeric(5,2) DEFAULT 0 NOT NULL,
    "last_position_s" integer DEFAULT 0 NOT NULL,
    "completed_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "watched_ranges" "int4multirange" DEFAULT '{}'::"int4multirange" NOT NULL,
    CONSTRAINT "lesson_progress_last_position_s_check" CHECK (("last_position_s" >= 0)),
    CONSTRAINT "lesson_progress_watched_pct_check" CHECK ((("watched_pct" >= (0)::numeric) AND ("watched_pct" <= (100)::numeric))),
    CONSTRAINT "lesson_progress_watched_s_check" CHECK (("watched_s" >= 0))
);


ALTER TABLE "public"."lesson_progress" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."lesson_videos" (
    "lesson_id" "uuid" NOT NULL,
    "mux_upload_id" "text",
    "mux_asset_id" "text",
    "mux_playback_id" "text",
    "duration_s" numeric(10,3),
    "status" "public"."video_status" DEFAULT 'uploading'::"public"."video_status" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "error_message" "text",
    "next_upload_id" "text",
    "next_asset_id" "text",
    "next_status" "public"."video_status",
    "next_error_message" "text",
    "text_tracks" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "tracks_version" integer DEFAULT 0 NOT NULL,
    "upload_started_at" timestamp with time zone,
    CONSTRAINT "lesson_videos_duration_s_check" CHECK (("duration_s" >= (0)::numeric)),
    CONSTRAINT "lesson_videos_error_message_check" CHECK (("char_length"("error_message") <= 500)),
    CONSTRAINT "lesson_videos_next_consistent" CHECK ((("next_upload_id" IS NULL) = ("next_status" IS NULL))),
    CONSTRAINT "lesson_videos_next_error_message_check" CHECK (("char_length"("next_error_message") <= 500)),
    CONSTRAINT "lesson_videos_next_status_check" CHECK (("next_status" IS DISTINCT FROM 'ready'::"public"."video_status")),
    CONSTRAINT "lesson_videos_text_tracks_check" CHECK (("jsonb_typeof"("text_tracks") = 'array'::"text")),
    CONSTRAINT "lesson_videos_tracks_version_check" CHECK (("tracks_version" >= 0))
);


ALTER TABLE "public"."lesson_videos" OWNER TO "postgres";


COMMENT ON COLUMN "public"."lesson_videos"."next_upload_id" IS 'Mux upload that will replace the current video once its asset is ready.';



COMMENT ON COLUMN "public"."lesson_videos"."text_tracks" IS 'Caption tracks of the current Mux asset, kept in step by mux-upload-url and mux-webhook.';



COMMENT ON COLUMN "public"."lesson_videos"."tracks_version" IS 'Bumped on every write of text_tracks; writers compare and set on it (adr 0045).';



COMMENT ON COLUMN "public"."lesson_videos"."upload_started_at" IS 'When the newest upload link of the row was made; storage-cleanup asks Mux about an upload still without an asset after the link''s life.';



CREATE TABLE IF NOT EXISTS "public"."lessons" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "section_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "summary" "text" DEFAULT ''::"text" NOT NULL,
    "notes_md" "text" DEFAULT ''::"text" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "status" "public"."lesson_status" DEFAULT 'draft'::"public"."lesson_status" NOT NULL,
    "published_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "lab_slug" "text",
    "kind" "text" DEFAULT 'lesson'::"text" NOT NULL,
    "mistakes" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "is_free" boolean DEFAULT false NOT NULL,
    "withdrawn_reason" "text",
    "withdrawn_on" "date",
    CONSTRAINT "lessons_kind_check" CHECK (("kind" = ANY (ARRAY['lesson'::"text", 'recap'::"text"]))),
    CONSTRAINT "lessons_lab_slug_format" CHECK ((("char_length"("lab_slug") <= 80) AND ("lab_slug" ~ '^y(7|8|9|10|11|12)-[a-z0-9]+(-[a-z0-9]+)*$'::"text"))),
    CONSTRAINT "lessons_mistakes_check" CHECK ("public"."lesson_mistakes_ok"("mistakes")),
    CONSTRAINT "lessons_recap_title_check" CHECK ((("kind" <> 'recap'::"text") OR ("title" ~~ 'Recap: %'::"text"))),
    CONSTRAINT "lessons_title_check" CHECK ((("char_length"("title") >= 1) AND ("char_length"("title") <= 160))),
    CONSTRAINT "lessons_withdrawn_is_draft" CHECK ((("withdrawn_on" IS NULL) OR ("status" = 'draft'::"public"."lesson_status"))),
    CONSTRAINT "lessons_withdrawn_reason_length" CHECK ((("char_length"("withdrawn_reason") >= 1) AND ("char_length"("withdrawn_reason") <= 300))),
    CONSTRAINT "lessons_withdrawn_whole" CHECK ((("withdrawn_on" IS NULL) = ("withdrawn_reason" IS NULL)))
);


ALTER TABLE "public"."lessons" OWNER TO "postgres";


COMMENT ON COLUMN "public"."lessons"."lab_slug" IS 'The lab bundled with the apps for this lesson, such as y8-1-3-square-cube-roots (W41).';



COMMENT ON COLUMN "public"."lessons"."kind" IS 'lesson: a one-topic lesson; recap: an older video covering several lessons, never counted (W192, adr 0112).';



COMMENT ON COLUMN "public"."lessons"."mistakes" IS 'Common mistakes of the lesson: at most 4 of { wrong_md, why_md, right_md } (W192, adr 0112).';



COMMENT ON COLUMN "public"."lessons"."is_free" IS 'Open to every kid without Pro once free_period is off (adr 0127). Set by an admin only.';



COMMENT ON COLUMN "public"."lessons"."withdrawn_on" IS 'Set while the lesson''s pack.json carries `withdrawn` (adr 0129): the lesson stays a draft. Written only by content-publish.';



CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "role" "public"."app_role" DEFAULT 'parent'::"public"."app_role" NOT NULL,
    "display_name" "text",
    "username" "text",
    "parent_id" "uuid",
    "deactivated_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "school_year" smallint,
    CONSTRAINT "profiles_display_name_check" CHECK (("char_length"("display_name") <= 80)),
    CONSTRAINT "profiles_kid_has_parent" CHECK ((("role" = 'kid'::"public"."app_role") = ("parent_id" IS NOT NULL))),
    CONSTRAINT "profiles_kid_has_school_year" CHECK ((("role" = 'kid'::"public"."app_role") = ("school_year" IS NOT NULL))),
    CONSTRAINT "profiles_kid_has_username" CHECK ((("role" <> 'kid'::"public"."app_role") OR ("username" IS NOT NULL))),
    CONSTRAINT "profiles_school_year_range" CHECK ((("school_year" >= 7) AND ("school_year" <= 12))),
    CONSTRAINT "profiles_username_check" CHECK (("username" ~ '^[a-z0-9][a-z0-9_.]{2,29}$'::"text"))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


COMMENT ON TABLE "public"."profiles" IS 'One row per auth user. A kid holds a username and a first name (display_name) only.';



CREATE TABLE IF NOT EXISTS "public"."sections" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "subject_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "published" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "ever_published" boolean DEFAULT false NOT NULL,
    "book" "text",
    "exams_only" boolean DEFAULT false NOT NULL,
    CONSTRAINT "sections_book_length" CHECK ((("book" IS NULL) OR (("char_length"("book") >= 1) AND ("char_length"("book") <= 60)))),
    CONSTRAINT "sections_title_check" CHECK ((("char_length"("title") >= 1) AND ("char_length"("title") <= 120)))
);


ALTER TABLE "public"."sections" OWNER TO "postgres";


COMMENT ON COLUMN "public"."sections"."ever_published" IS 'True once the section has been published. The publishing pipeline publishes only a section that never was (adr 0074).';



COMMENT ON COLUMN "public"."sections"."book" IS 'The book the unit follows (`Level 8`), shown as a heading over its units; null: no heading (W181).';



COMMENT ON COLUMN "public"."sections"."exams_only" IS 'The unit holds an exam and no lessons (docs/adr/0183): it is shown, and its exam open, as soon as the exam is published. Its result is in no chapter grade.';



CREATE TABLE IF NOT EXISTS "public"."subjects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text" NOT NULL,
    "title" "text" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "published" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "school_year" smallint DEFAULT 7 NOT NULL,
    "ever_published" boolean DEFAULT false NOT NULL,
    CONSTRAINT "subjects_school_year_range" CHECK ((("school_year" >= 7) AND ("school_year" <= 12))),
    CONSTRAINT "subjects_slug_check" CHECK (("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::"text")),
    CONSTRAINT "subjects_title_check" CHECK ((("char_length"("title") >= 1) AND ("char_length"("title") <= 120)))
);


ALTER TABLE "public"."subjects" OWNER TO "postgres";


COMMENT ON COLUMN "public"."subjects"."ever_published" IS 'True once the subject has been published. The publishing pipeline publishes only a subject that never was (adr 0074).';



CREATE OR REPLACE VIEW "public"."v_completable_lessons" WITH ("security_invoker"='true') AS
 SELECT "id" AS "lesson_id"
   FROM "public"."lessons" "l"
  WHERE (("kind" = 'lesson'::"text") AND ((EXISTS ( SELECT 1
           FROM "public"."lesson_videos" "v"
          WHERE (("v"."lesson_id" = "l"."id") AND ("v"."status" = 'ready'::"public"."video_status") AND (COALESCE("v"."duration_s", (0)::numeric) > (0)::numeric)))) OR (EXISTS ( SELECT 1
           FROM "public"."assessments" "a"
          WHERE (("a"."lesson_id" = "l"."id") AND ("a"."kind" = 'quiz'::"public"."assessment_kind") AND "a"."published")))) AND ((NOT ( SELECT "public"."complete_lessons_only"() AS "complete_lessons_only")) OR ("id" = ANY (( SELECT "public"."live_lesson_ids"() AS "live_lesson_ids")::"uuid"[])) OR "public"."lesson_is_complete"("id")));


ALTER VIEW "public"."v_completable_lessons" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_completable_lessons" IS 'The one rule of a completable lesson (adr 0112, 0117): the ids of the one-topic lessons with a ready video or a published quiz, the parts completion needs (completeIfDone); while complete_lessons_only(), of the complete lessons only (adr 0137). Security invoker: the caller''s RLS applies. lesson_completable() and the progress views read it.';



CREATE OR REPLACE VIEW "public"."v_lesson_progress" WITH ("security_invoker"='true') AS
 WITH "live" AS (
         SELECT "su"."id" AS "subject_id",
            "su"."position" AS "subject_position",
            "s"."id" AS "section_id",
            "s"."position" AS "section_position",
            "l"."id" AS "lesson_id",
            "l"."title" AS "lesson_title",
            "l"."position" AS "lesson_position",
            "su"."school_year",
            "l"."kind",
            "x"."exam_max_attempts",
            "x"."quiz_id",
            "x"."exam_id",
            ("c"."lesson_id" IS NOT NULL) AS "completable"
           FROM (((("public"."lessons" "l"
             JOIN "public"."sections" "s" ON (("s"."id" = "l"."section_id")))
             JOIN "public"."subjects" "su" ON (("su"."id" = "s"."subject_id")))
             CROSS JOIN LATERAL ( SELECT "max"("a"."max_attempts") FILTER (WHERE (("a"."kind" = 'exam'::"public"."assessment_kind") AND "a"."published")) AS "exam_max_attempts",
                    ("array_agg"("a"."id") FILTER (WHERE ("a"."kind" = 'quiz'::"public"."assessment_kind")))[1] AS "quiz_id",
                    ("array_agg"("a"."id") FILTER (WHERE ("a"."kind" = 'exam'::"public"."assessment_kind")))[1] AS "exam_id"
                   FROM "public"."assessments" "a"
                  WHERE ("a"."lesson_id" = "l"."id")) "x")
             LEFT JOIN "public"."v_completable_lessons" "c" ON (("c"."lesson_id" = "l"."id")))
          WHERE (("l"."status" = 'published'::"public"."lesson_status") AND "s"."published" AND "su"."published")
        )
 SELECT "k"."id" AS "kid_id",
    "live"."subject_id",
    "live"."subject_position",
    "live"."section_id",
    "live"."section_position",
    "live"."lesson_id",
    "live"."lesson_title",
    "live"."lesson_position",
    (COALESCE("p"."watched_pct", (0)::numeric))::numeric(5,2) AS "watched_pct",
    COALESCE("p"."last_position_s", 0) AS "last_position_s",
    ("t"."quiz_attempts_submitted")::integer AS "quiz_attempts_submitted",
    "t"."best_quiz_pct",
    ("t"."exam_attempts_used")::integer AS "exam_attempts_used",
    "live"."exam_max_attempts",
    "t"."best_exam_pct",
    "p"."completed_at",
    GREATEST("p"."updated_at", "t"."last_attempt_at") AS "last_activity_at",
        CASE
            WHEN ("p"."completed_at" IS NOT NULL) THEN 'completed'::"text"
            WHEN ((COALESCE("p"."watched_s", 0) > 0) OR ("t"."tries" > 0)) THEN 'in_progress'::"text"
            ELSE 'not_started'::"text"
        END AS "status",
    "live"."kind",
    "live"."completable"
   FROM ((("public"."profiles" "k"
     CROSS JOIN "live")
     LEFT JOIN "public"."lesson_progress" "p" ON ((("p"."kid_id" = "k"."id") AND ("p"."lesson_id" = "live"."lesson_id"))))
     CROSS JOIN LATERAL ( SELECT "count"(*) AS "tries",
            "count"(*) FILTER (WHERE (("a"."assessment_id" = "live"."quiz_id") AND ("a"."status" = 'submitted'::"public"."attempt_status"))) AS "quiz_attempts_submitted",
            "max"("round"((((100)::numeric * "a"."score") / "a"."max_score"), 2)) FILTER (WHERE (("a"."assessment_id" = "live"."quiz_id") AND ("a"."status" = 'submitted'::"public"."attempt_status") AND ("a"."score" IS NOT NULL) AND ("a"."max_score" > (0)::numeric))) AS "best_quiz_pct",
            "count"(*) FILTER (WHERE ("a"."assessment_id" = "live"."exam_id")) AS "exam_attempts_used",
            "max"("round"((((100)::numeric * "a"."score") / "a"."max_score"), 2)) FILTER (WHERE (("a"."assessment_id" = "live"."exam_id") AND ("a"."status" = 'submitted'::"public"."attempt_status") AND ("a"."score" IS NOT NULL) AND ("a"."max_score" > (0)::numeric))) AS "best_exam_pct",
            "max"(COALESCE("a"."submitted_at", "a"."started_at")) AS "last_attempt_at"
           FROM "public"."attempts" "a"
          WHERE (("a"."kid_id" = "k"."id") AND ("a"."assessment_id" = ANY (ARRAY["live"."quiz_id", "live"."exam_id"])))) "t")
  WHERE ("k"."role" = 'kid'::"public"."app_role");


ALTER VIEW "public"."v_lesson_progress" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_lesson_progress" IS 'Per kid and live lesson of any year (W191): video progress, best submitted quiz and exam percentages, exam attempts used, completion, the lesson''s kind (a recap item is never counted, adr 0112) and whether it is completable (v_completable_lessons; a coming-soon lesson is not, adr 0117). A lesson has one quiz and one exam at most (assessments_lesson_kind_idx). RLS of the caller applies.';



CREATE OR REPLACE FUNCTION "public"."class_lesson_progress"("p_class" "uuid") RETURNS SETOF "public"."v_lesson_progress"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  if p_class is null or not (public.strong_session() and (public.teaches_class(p_class) or public.is_admin())) then
    raise exception 'not allowed to read this class' using errcode = '42501';
  end if;
  return query
    select lp.*
    from public.classes c
    cross join lateral public.lesson_progress_of_kids(
      array(select cm.kid_id from public.class_members cm where cm.class_id = c.id), c.subject_id
    ) lp
    where c.id = p_class
    order by lp.kid_id, lp.section_position, lp.lesson_position, lp.lesson_title, lp.lesson_id;
end;
$$;


ALTER FUNCTION "public"."class_lesson_progress"("p_class" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."class_progress_by_kid"("p_class" "uuid") RETURNS TABLE("kid_id" "uuid", "lessons" "jsonb")
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."class_progress_by_kid"("p_class" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."clear_password_lock"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  delete from public.rate_limits r
  where r.key in ('auth-lock:password:' || new.id::text, 'auth-fail:password:' || new.id::text);
  delete from public.password_resets r where r.user_id = new.id;
  if coalesce(new.encrypted_password, '') <> '' and (
    coalesce(old.encrypted_password, '') <> ''
    or exists (
      select 1 from public.whatsapp_steps w where w.user_id = new.id and w.verified_at is not null
    )
    or exists (
      select 1 from public.totp_steps t where t.user_id = new.id and t.confirmed_at is not null
    )
    or exists (select 1 from public.parent_sessions ps where ps.parent_id = new.id)
  ) then
    begin
      perform public.note_account_change(new.id, 'password_changed');
    exception when others then
      raise warning 'note_account_change failed: %', sqlstate;
    end;
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."clear_password_lock"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."clear_password_lock"() IS 'A new password lifts the password lock (adr 0050) and is told to its owner (docs/adr/0131).';



CREATE OR REPLACE FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") RETURNS SETOF "public"."v_lesson_progress"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  if public.is_editor() or not public.complete_lessons_only() then
    return;
  end if;
  return query
    select p_kid, su.id, su.position, s.id, s.position, l.id, l.title, l.position,
      0::numeric(5,2), 0, 0, null::numeric, 0, null::integer, null::numeric,
      null::timestamptz, null::timestamptz, 'not_started'::text, l.kind, false
    from public.v_lesson_state v
    join public.lessons l on l.id = v.lesson_id
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    where v.published and v.in_use and v.kind = 'lesson'
      and not (v.lesson_id = any ((select public.complete_lesson_ids())::uuid[]));
end;
$$;


ALTER FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") IS 'The published lessons that wait for a part, for the lists of a kid and their parent (adr 0182): title and place only. The lesson itself stays closed (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") RETURNS TABLE("lesson_id" "uuid", "section_id" "uuid", "position" integer)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return query
    select p.lesson_id, p.section_id, p.position
    from public.lesson_placements p
    join public.sections s on s.id = p.section_id and s.published
    join public.subjects su on su.id = s.subject_id and su.published
    where p.lesson_id in (select c.lesson_id from public.coming_soon_lessons(p_kid) c);
end;
$$;


ALTER FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") IS 'The other chapters of the lessons of coming_soon_lessons() (adr 0182), under the same guard.';



CREATE OR REPLACE FUNCTION "public"."completable"("l" "public"."lessons") RETURNS boolean
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select public.lesson_completable(l.id)
$$;


ALTER FUNCTION "public"."completable"("l" "public"."lessons") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."completable"("l" "public"."lessons") IS 'Computed field lessons.completable: whether the lesson has something to complete (lesson_completable). False for a coming-soon lesson and a recap item (W204, adr 0117).';



CREATE OR REPLACE FUNCTION "public"."complete_kid_sign_in"("p_code" "uuid", "p_kid" "uuid", "p_device" "text", "p_session" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not exists (
    select 1
    from public.device_codes d
    join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
    join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
    where d.id = p_code and d.kid_id = p_kid and d.used_at is not null
  ) then
    return false;
  end if;
  insert into public.kid_sessions as s (kid_id, device_id, session_id, started_at)
  values (p_kid, p_device, p_session, now())
  on conflict (kid_id) do update
    set device_id = excluded.device_id, session_id = excluded.session_id, started_at = excluded.started_at;
  perform public.raise_notification_event('kid_signed_in', p_code);
  return true;
end;
$$;


ALTER FUNCTION "public"."complete_kid_sign_in"("p_code" "uuid", "p_kid" "uuid", "p_device" "text", "p_session" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."complete_lesson_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return array(
    select l.lesson_id from public.v_lesson_state l
    where l.in_use and (l.has_video or l.kind <> 'recap') and l.has_notes and l.has_quiz and l.has_lab
  );
end;
$$;


ALTER FUNCTION "public"."complete_lesson_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."complete_lesson_ids"() IS 'Every lesson lesson_is_complete() says yes to (adr 0137). For the other set functions: it also names lessons of unpublished units, so no client may call it.';



CREATE OR REPLACE FUNCTION "public"."confirm_second_step"("p_user" "uuid", "p_method" "text", "p_first_only" boolean, "p_last_step" bigint, "p_pending" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  if p_pending is null then
    return false;
  end if;
  if p_first_only and (
    exists (select 1 from public.whatsapp_steps w where w.user_id = p_user and w.verified_at is not null)
    or exists (select 1 from public.totp_steps t where t.user_id = p_user and t.confirmed_at is not null)
  ) then
    return false;
  end if;
  if p_method = 'whatsapp' then
    update public.whatsapp_steps w
    set phone_e164 = w.pending_phone_e164, verified_at = now(),
        pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
    where w.user_id = p_user and w.pending_phone_e164 = p_pending and w.pending_expires_at > now();
  elsif p_method = 'totp' then
    update public.totp_steps t
    set secret_enc = t.pending_secret_enc, confirmed_at = now(), last_step = p_last_step,
        pending_secret_enc = null, pending_expires_at = null, updated_at = now()
    where t.user_id = p_user and t.pending_secret_enc = p_pending and t.pending_expires_at > now();
  else
    raise exception 'unknown method' using errcode = '22023';
  end if;
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;


ALTER FUNCTION "public"."confirm_second_step"("p_user" "uuid", "p_method" "text", "p_first_only" boolean, "p_last_step" bigint, "p_pending" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."consent_sha256"("p_text" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select encode(sha256(convert_to(p_text, 'UTF8')), 'hex')
$$;


ALTER FUNCTION "public"."consent_sha256"("p_text" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."content_open_for"("user" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_role public.app_role;
begin
  if coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false) then
    return true;
  end if;
  select p.role into v_role from public.profiles p
  where p.id = content_open_for."user" and p.deactivated_at is null;
  return case v_role
    when 'editor' then true
    when 'admin' then true
    when 'teacher' then true
    when 'kid' then public.kid_has_access(content_open_for."user")
    when 'parent' then exists (
      select 1 from public.profiles k
      where k.parent_id = content_open_for."user" and k.role = 'kid' and k.deactivated_at is null
        and public.kid_has_access(k.id))
    else false
  end;
end;
$$;


ALTER FUNCTION "public"."content_open_for"("user" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."content_open_for"("user" "uuid") IS 'The payment part of lesson and unit access (adr 0085): true for everyone while free_period is true.';



CREATE OR REPLACE FUNCTION "public"."current_app_role"() RETURNS "public"."app_role"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid()) and p.deactivated_at is null
$$;


ALTER FUNCTION "public"."current_app_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."daily_pool"("p_kid" "uuid") RETURNS TABLE("question_id" "uuid", "lesson_id" "uuid", "attempt_id" "uuid", "marks" integer, "seen_at" timestamp with time zone)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with latest as (
    select distinct on (aa.question_id)
      aa.question_id, s.lesson_id, aa.attempt_id, aq.marks, aa.answered_at, aa.is_correct
    from public.attempts a
    join public.assessments s on s.id = a.assessment_id and s.kind = 'quiz' and s.published and s.lesson_id is not null
    join public.lesson_progress lp on lp.kid_id = a.kid_id and lp.lesson_id = s.lesson_id and lp.completed_at is not null
    join public.attempt_answers aa on aa.attempt_id = a.id
    join public.assessment_questions aq on aq.assessment_id = s.id and aq.question_id = aa.question_id
    where a.kid_id = p_kid and a.status = 'submitted'
    order by aa.question_id, aa.answered_at desc, aa.attempt_id
  ), open_lessons as materialized (
    select m.lesson_id from (select distinct lesson_id from latest) m
    join public.lessons l on l.id = m.lesson_id
    where public.lesson_is_live(m.lesson_id) and (l.is_free or public.content_open_for(p_kid))
  )
  select l.question_id, l.lesson_id, l.attempt_id, l.marks,
    greatest(l.answered_at, (select max(d.day)::timestamptz from public.daily_questions d
      where d.kid_id = p_kid and d.question_id = l.question_id))
  from latest l join open_lessons o on o.lesson_id = l.lesson_id
  where l.is_correct
$$;


ALTER FUNCTION "public"."daily_pool"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."discard_lesson_import"("p_lesson_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_created timestamptz;
begin
  select l.created_at into v_created
  from public.lessons l
  where l.id = p_lesson_id
    and l.status = 'draft'
    and l.created_at > now() - interval '10 minutes';
  if not found or auth.uid() is null then
    raise exception 'no fresh import to discard' using errcode = 'P0002';
  end if;

  delete from public.assessments a where a.lesson_id = p_lesson_id;
  delete from public.questions q
  where q.created_at = v_created
    and q.created_by = auth.uid()
    and not exists (select 1 from public.assessment_questions aq where aq.question_id = q.id);
  delete from public.lessons l where l.id = p_lesson_id;
end;
$$;


ALTER FUNCTION "public"."discard_lesson_import"("p_lesson_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."dispatch_notifications_if_due"() RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if exists (
       select 1 from public.notification_events e
       where e.processed_at is null and e.tries < 5
         and (e.claimed_at is null or e.claimed_at < now() - interval '5 minutes'))
     or exists (select 1 from public.push_tickets t where t.created_at < now() - interval '15 minutes')
  then
    return public.invoke_scheduled_function('send-notification');
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."dispatch_notifications_if_due"() OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."daily_questions" (
    "kid_id" "uuid" NOT NULL,
    "day" "date" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "position" smallint NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "attempt_id" "uuid" NOT NULL,
    "marks" integer NOT NULL,
    "is_correct" boolean,
    "answered_at" timestamp with time zone,
    CONSTRAINT "daily_questions_check" CHECK ((("is_correct" IS NULL) = ("answered_at" IS NULL))),
    CONSTRAINT "daily_questions_position_check" CHECK ((("position" >= 1) AND ("position" <= 5)))
);


ALTER TABLE "public"."daily_questions" OWNER TO "postgres";


COMMENT ON TABLE "public"."daily_questions" IS 'The five questions of a kid''s daily challenge and how they were answered (docs/adr/0172). Functions only.';



CREATE OR REPLACE FUNCTION "public"."draw_daily_questions"("p_kid" "uuid") RETURNS SETOF "public"."daily_questions"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_today date := (now() at time zone public.study_zone())::date;
begin
  -- Two phones, or two taps, draw the same five.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('daily:' || p_kid::text, 0));
  if not exists (select 1 from public.daily_questions d where d.kid_id = p_kid and d.day = v_today) then
    insert into public.daily_questions (kid_id, day, question_id, position, lesson_id, attempt_id, marks)
    with ranked as (
      select p.*, row_number() over (partition by p.lesson_id order by p.seen_at, p.question_id) as turn
      from public.daily_pool(p_kid) p
    ), five as (
      select r.*, row_number() over (order by r.turn, r.seen_at, r.question_id) as place from ranked r
    )
    select p_kid, v_today, f.question_id, f.place, f.lesson_id, f.attempt_id, f.marks from five f
    where f.place <= 5 and (select count(*) from five) >= 5;
  end if;
  return query select d.* from public.daily_questions d
    where d.kid_id = p_kid and d.day = v_today order by d.position;
end;
$$;


ALTER FUNCTION "public"."draw_daily_questions"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."draw_daily_questions"("p_kid" "uuid") IS 'The daily challenge of a kid for today, drawn once (docs/adr/0172). Service role only.';



CREATE OR REPLACE FUNCTION "public"."draw_placement"("p_kid" "uuid", "p_book" "text") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_drawn integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('placement:' || p_kid::text, 0));
  delete from public.placement_questions q where q.kid_id = p_kid;
  insert into public.placement_questions (kid_id, section_id, question_id, lesson_id, position, marks)
  with open_lessons as materialized (
    select l.id, l.section_id, s.position from public.sections s
    join public.lessons l on l.section_id = s.id and l.kind = 'lesson'
    where s.book = p_book and s.published
      and public.lesson_is_live(l.id) and (l.is_free or public.content_open_for(p_kid))
  ), one_each as (
    select distinct on (o.section_id) o.section_id, o.position, o.id as lesson_id, q.id as question_id, aq.marks
    from open_lessons o
    join public.assessments a on a.lesson_id = o.id and a.kind = 'quiz' and a.published
    join public.assessment_questions aq on aq.assessment_id = a.id
    join public.questions q on q.id = aq.question_id and q.image_path is null
    order by o.section_id, random()
  )
  select p_kid, e.section_id, e.question_id, e.lesson_id, row_number() over (order by e.position, e.section_id), e.marks
  from one_each e;
  get diagnostics v_drawn = row_count;
  return v_drawn;
end;
$$;


ALTER FUNCTION "public"."draw_placement"("p_kid" "uuid", "p_book" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."draw_placement"("p_kid" "uuid", "p_book" "text") IS 'Draws a kid''s placement test, one question of each chapter of the book (docs/adr/0176). Service role only.';



CREATE OR REPLACE FUNCTION "public"."drop_exam_draft"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  delete from public.exam_drafts d where d.attempt_id = new.id;
  return null;
end;
$$;


ALTER FUNCTION "public"."drop_exam_draft"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."email_code_locked_for"("p_address" "text") RETURNS integer
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select ceil(extract(epoch from c.locked_until - now()))::integer
    from public.email_codes c
    where c.address_hash = p_address and c.locked_until > now()
  ), 0)
$$;


ALTER FUNCTION "public"."email_code_locked_for"("p_address" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."end_reset_ticket"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if tg_op = 'DELETE' or new.phone_e164 is distinct from old.phone_e164 then
    delete from public.password_resets r where r.user_id = old.user_id;
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."end_reset_ticket"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."end_reset_ticket"() IS 'A verified number that ends takes the reset ticket sent to it along (docs/adr/0131).';



CREATE OR REPLACE FUNCTION "public"."end_session"("p_user" "uuid", "p_session" "uuid") RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  delete from public.verified_sessions v where v.session_id = p_session and v.user_id = p_user;
  delete from auth.sessions s where s.id = p_session and s.user_id = p_user;
$$;


ALTER FUNCTION "public"."end_session"("p_user" "uuid", "p_session" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."end_sign_up_name"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  update public.profiles p
    set display_name = left(new.raw_app_meta_data ->> 'display_name', 80)
    where p.id = new.id and p.role <> 'kid';
  update auth.users u
    set raw_user_meta_data = u.raw_user_meta_data - array['display_name', 'full_name', 'name']
    where u.id = new.id and u.raw_user_meta_data ?| array['display_name', 'full_name', 'name'];
  return null;
end;
$$;


ALTER FUNCTION "public"."end_sign_up_name"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."end_sign_up_name"() IS 'A name given before the address was confirmed is nobody''s: it ends with the confirmation (docs/adr/0132).';



CREATE OR REPLACE FUNCTION "public"."end_sign_up_password"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  new.encrypted_password := '';
  return new;
end;
$$;


ALTER FUNCTION "public"."end_sign_up_password"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."end_sign_up_password"() IS 'A password set before the address was confirmed is nobody''s: it ends with the confirmation (docs/adr/0132).';



CREATE OR REPLACE FUNCTION "public"."exam_key_revealed"("p_exam" "uuid", "p_question" "uuid" DEFAULT NULL::"uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1
    from public.assessment_questions mine
    where mine.assessment_id = p_exam
      and (p_question is null or mine.question_id = p_question)
      and (
        exists (
          select 1
          from public.assessment_questions other
          join public.assessments a on a.id = other.assessment_id and a.kind = 'exam'
          join public.attempts t on t.assessment_id = a.id and t.status in ('submitted', 'expired')
          where other.question_id = mine.question_id and other.assessment_id <> p_exam
        )
        or exists (
          select 1
          from public.attempt_answers aa
          join public.attempts t on t.id = aa.attempt_id and t.assessment_id <> p_exam
          join public.assessments a on a.id = t.assessment_id
          where aa.question_id = mine.question_id
            and (a.kind = 'quiz' or t.status in ('submitted', 'expired'))
        )
      )
  );
$$;


ALTER FUNCTION "public"."exam_key_revealed"("p_exam" "uuid", "p_question" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."exam_only_section_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.exams_only and s.published and su.published
      and exists (
        select 1 from public.assessments a
        where a.section_id = s.id and a.lesson_id is null and a.kind = 'exam' and a.published
      )
  );
end;
$$;


ALTER FUNCTION "public"."exam_only_section_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."exam_only_section_ids"() IS 'Every published unit that holds a published exam and no lessons (docs/adr/0183). Empty for a weak session.';



CREATE OR REPLACE FUNCTION "public"."family_billing_state"("p_parent" "uuid") RETURNS "jsonb"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select jsonb_build_object(
    'free_period', coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false),
    'max_kids', public.family_max_kids(),
    'trials_used', coalesce((select f.trials_used from public.family_billing f where f.parent_id = p_parent), 0),
    'subscription', (
      select jsonb_build_object(
        'level', pl.level, 'billing_interval', pl.billing_interval, 'provider', s.provider,
        'status', s.status, 'current_period_end', s.current_period_end,
        'grace_ends_at', s.grace_ends_at, 'pending_level', pp.level, 'auto_renew', s.auto_renew)
      from public.subscriptions s
      join public.plans pl on pl.id = s.plan_id
      left join public.plans pp on pp.id = s.pending_plan_id
      where s.parent_id = p_parent and s.status in ('active', 'in_grace', 'billing_retry')
      limit 1
    ),
    'kids', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', k.id, 'first_name', k.display_name, 'created_at', k.created_at,
        'free_until', (select max(e.ends_at) from public.entitlements e where e.user_id = k.id and e.kind = 'trial'),
        'access', coalesce((
          select e.kind from public.entitlements e
          where e.user_id = k.id and e.subject_id is null and e.starts_at <= now()
            and (e.ends_at is null or e.ends_at > now())
          order by case e.kind when 'grant' then 0 when 'pro' then 1 else 2 end
          limit 1), 'none'),
        'access_ends_at', (
          select case when bool_or(e.ends_at is null) then null else max(e.ends_at) end
          from public.entitlements e
          where e.user_id = k.id and e.subject_id is null and e.starts_at <= now()
            and (e.ends_at is null or e.ends_at > now()))
      ) order by k.created_at, k.id)
      from public.profiles k
      where k.parent_id = p_parent and k.role = 'kid'
    ), '[]'::jsonb)
  )
  where exists (select 1 from public.profiles p where p.id = p_parent and p.role = 'parent')
$$;


ALTER FUNCTION "public"."family_billing_state"("p_parent" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."family_billing_state"("p_parent" "uuid") IS 'A family''s billing facts for billing-state and create-kid (adr 0085). Null for a non-parent. Service role only.';



CREATE OR REPLACE FUNCTION "public"."family_max_kids"() RETURNS integer
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(
    (select (s.value #>> '{}')::integer from public.app_settings s
     where s.key = 'family.max_kids' and jsonb_typeof(s.value) = 'number'),
    10)
$$;


ALTER FUNCTION "public"."family_max_kids"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."find_kid_code"("p_hash" "text") RETURNS TABLE("code_id" "uuid", "kid_id" "uuid", "kid_first_name" "text", "parent_id" "uuid")
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select d.id, k.id, k.display_name, p.id
  from public.device_codes d
  join public.profiles k on k.id = d.kid_id and k.role = 'kid' and k.deactivated_at is null
  join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
  join public.profiles c on c.id = d.created_by and c.deactivated_at is null
    and (c.id = p.id or c.role = 'admin')
  where d.code_hash = p_hash and d.used_at is null and d.expires_at > now()
  limit 1;
$$;


ALTER FUNCTION "public"."find_kid_code"("p_hash" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."find_parent_by_phone"("p_phone" "text") RETURNS "uuid"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select p.id
  from public.whatsapp_steps w
  join public.profiles p on p.id = w.user_id
  where w.phone_e164 = p_phone and w.verified_at is not null
    and p.role = 'parent' and p.deactivated_at is null
$$;


ALTER FUNCTION "public"."find_parent_by_phone"("p_phone" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."finish_new_kid"("p_kid" "uuid", "p_details" "jsonb") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_by uuid := (p_details ->> 'by')::uuid;
  v_year integer := (p_details ->> 'school_year')::integer;
  v_version text := p_details ->> 'consent_text_version';
  v_parent uuid;
begin
  if v_by is null or v_year is null or v_version is null then
    raise exception 'a new kid needs who adds it, a school year and a consent' using errcode = '22023';
  end if;
  perform public.record_new_kid(p_kid, v_by, v_year, v_version);
  -- An admin's own kids have no paid places (adr 0130).
  select p.id into v_parent from public.profiles k
  join public.profiles p on p.id = k.parent_id and p.role = 'parent'
  where k.id = p_kid;
  if found then
    perform public.recompute_family_access(v_parent);
  end if;
  -- app_metadata is copied into the kid's access tokens, and the parent is not told which admin
  -- recorded a consent: the details do not stay.
  update auth.users u set raw_app_meta_data = u.raw_app_meta_data - 'new_kid' where u.id = p_kid;
end;
$$;


ALTER FUNCTION "public"."finish_new_kid"("p_kid" "uuid", "p_details" "jsonb") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."finish_new_kid"("p_kid" "uuid", "p_details" "jsonb") IS 'The triggers on auth.users: stores the consent and the rest of a new kid in the transaction that makes it (adr 0130).';



CREATE OR REPLACE FUNCTION "public"."fresh_question_assessments"() RETURNS TABLE("assessment_id" "uuid")
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with slots as (
    select aq.assessment_id, aq.slot, count(*) as size
    from public.assessment_questions aq
    group by aq.assessment_id, aq.slot
  ),
  fresh as (
    select s.assessment_id, min(s.size) as least
    from slots s
    group by s.assessment_id
    having bool_and(s.slot is not null and s.size >= 2)
  )
  select a.id
  from public.assessments a
  join fresh f on f.assessment_id = a.id
  where public.strong_session()
    and a.published
    and f.least >= coalesce(a.max_attempts, 2)
    and case
      when a.lesson_id is not null then a.lesson_id = any ((select public.live_lesson_ids())::uuid[])
      when a.section_id is not null then a.section_id = any ((select public.live_exam_section_ids())::uuid[])
      else true
    end
  order by a.id
$$;


ALTER FUNCTION "public"."fresh_question_assessments"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."fresh_question_assessments"() IS 'Ids of the published assessments of live content, for a strong session, where every question sits in a slot of two or more, and of an exam one for each allowed attempt, so each try draws new questions (D-25, adr 0115, 0193).';



CREATE OR REPLACE FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean DEFAULT false) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_parent_of(p_kid);
  update public.gifts g set given_at = now()
  where g.kid_id = p_kid and g.given_at is null and g.reached_at is not null
    and (g.streak_days is not null) = coalesce(p_streak, false);
  if not found then
    raise exception 'no gift is reached' using errcode = '22023';
  end if;
end;
$$;


ALTER FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean) IS 'A parent says that a reached gift was given; one for points spends its points (docs/adr/0171, 0181).';



CREATE OR REPLACE FUNCTION "public"."grant_free_week"("p_parent" "uuid", "p_kid" "uuid", "p_memory" "text"[] DEFAULT '{}'::"text"[]) RETURNS timestamp with time zone
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not exists (
    select 1 from public.profiles k
    join public.profiles p on p.id = k.parent_id and p.role = 'parent'
    where k.id = p_kid and k.role = 'kid' and k.parent_id = p_parent
  ) then
    raise exception 'not a kid of this parent' using errcode = '22023';
  end if;
  perform public.recompute_family_access(p_parent);
  return null;
end;
$$;


ALTER FUNCTION "public"."grant_free_week"("p_parent" "uuid", "p_kid" "uuid", "p_memory" "text"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."grant_free_week"("p_parent" "uuid", "p_kid" "uuid", "p_memory" "text"[]) IS 'Cancelled (adr 0127): gives nothing, only settles the family''s paid places. Service role only.';



CREATE OR REPLACE FUNCTION "public"."guard_call"("p_user" "uuid", "p_session" "uuid", "p_roles" "public"."app_role"[], "p_allow_weak" boolean, "p_key" "text", "p_limits" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_profile public.profiles;
  v_strength text;
  v_limit jsonb;
begin
  if jsonb_typeof(p_limits) is distinct from 'array' or jsonb_array_length(p_limits) > 5 then
    raise exception 'p_limits must be an array of at most 5 windows' using errcode = '22023';
  end if;
  select * into v_profile from public.profiles p where p.id = p_user;
  if not found or v_profile.deactivated_at is not null then
    return jsonb_build_object('outcome', 'unauthenticated');
  end if;
  v_strength := public.session_strength(p_user, p_session);
  if v_strength is null then
    return jsonb_build_object('outcome', 'unauthenticated');
  end if;
  if not (v_profile.role = any (p_roles)) then
    return jsonb_build_object('outcome', 'forbidden');
  end if;
  if v_strength <> 'strong' and not p_allow_weak then
    return jsonb_build_object('outcome', 'weak_session');
  end if;
  for v_limit in select e from jsonb_array_elements(p_limits) as e loop
    if not public.check_rate_limit(
      p_key || ':' || (v_limit ->> 'window_s'),
      (v_limit ->> 'max')::integer,
      (v_limit ->> 'window_s')::integer
    ) then
      return jsonb_build_object('outcome', 'rate_limited');
    end if;
  end loop;
  return jsonb_build_object(
    'outcome', 'ok',
    'strong', v_strength = 'strong',
    'role', v_profile.role,
    'display_name', v_profile.display_name,
    'username', v_profile.username
  );
end;
$$;


ALTER FUNCTION "public"."guard_call"("p_user" "uuid", "p_session" "uuid", "p_roles" "public"."app_role"[], "p_allow_weak" boolean, "p_key" "text", "p_limits" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."guard_kid_auth_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_random constant text := '^kid-[0-9a-f]{32}@kids\.igskool\.invalid$';
  v_domain constant text := '@kids\.igskool\.invalid$';
  v_new_in boolean := coalesce(new.email, '') ~* v_domain;
begin
  if v_new_in and new.email !~ v_random then
    raise exception 'an internal kid address is random' using errcode = '42501';
  end if;
  if coalesce(new.email_change, '') ~* v_domain then
    raise exception 'no address moves into the kid domain' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.email is distinct from old.email
     and (v_new_in or coalesce(old.email, '') ~* v_domain)
     and not (coalesce(old.email, '') ~* v_domain and old.email !~ v_random and v_new_in) then
    raise exception 'no address moves into or out of the kid domain' using errcode = '42501';
  end if;

  if coalesce(new.raw_app_meta_data ->> 'role', '') <> 'kid'
     and not exists (select 1 from public.profiles p where p.id = new.id and p.role = 'kid') then
    return new;
  end if;
  new.encrypted_password := '';
  if tg_op = 'UPDATE' and (
    (new.email is distinct from old.email and not (old.email !~ v_random and new.email ~ v_random))
    or coalesce(new.email_change, '') <> ''
    or new.phone is distinct from old.phone
    or coalesce(new.phone_change, '') <> ''
  ) then
    raise exception 'a kid account keeps its internal address' using errcode = '42501';
  end if;
  return new;
end;
$_$;


ALTER FUNCTION "public"."guard_kid_auth_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."guard_withdrawn"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."guard_withdrawn"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
  user_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, role, display_name, username, parent_id)
  values (
    new.id,
    coalesce((meta ->> 'role')::public.app_role, 'parent'),
    left(coalesce(meta ->> 'display_name', user_meta ->> 'display_name', user_meta ->> 'full_name', user_meta ->> 'name'), 80),
    meta ->> 'username',
    (meta ->> 'parent_id')::uuid
  );
  if meta ? 'new_kid' then
    perform public.finish_new_kid(new.id, meta -> 'new_kid');
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_user_app_metadata"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
begin
  if (meta ->> 'role') is null or (coalesce(old.raw_app_meta_data, '{}'::jsonb) ->> 'role') is not null then
    return new;
  end if;
  update public.profiles p
  set role = (meta ->> 'role')::public.app_role,
      username = coalesce(meta ->> 'username', p.username),
      parent_id = coalesce((meta ->> 'parent_id')::uuid, p.parent_id),
      display_name = coalesce(left(meta ->> 'display_name', 80), p.display_name)
  where p.id = new.id;
  if meta ? 'new_kid' then
    perform public.finish_new_kid(new.id, meta -> 'new_kid');
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."handle_user_app_metadata"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."hidden_exam_attempt_ids"() RETURNS "text"[]
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."hidden_exam_attempt_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."hidden_exam_attempt_ids"() IS 'The handed-in exam attempts of the caller, or of the caller''s kids, whose exam is not shown (assessment_is_live): unpublished, withdrawn, or of a hidden lesson or chapter. Their result notes are left out of the inbox (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."hook_password_verification_attempt"("event" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if public.auth_lock_check(
    'password',
    (event ->> 'user_id')::uuid,
    coalesce((event ->> 'valid')::boolean, false),
    10,
    900
  ) then
    return jsonb_build_object('decision', 'continue');
  end if;
  -- The exact words of Auth's wrong-password answer: a lock looks like any failed sign-in.
  return jsonb_build_object(
    'decision', 'reject',
    'message', 'Invalid login credentials',
    'should_logout_user', false
  );
end;
$$;


ALTER FUNCTION "public"."hook_password_verification_attempt"("event" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."housekeeping_if_due"() RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  delete from public.rate_limits r where r.window_start < now() - interval '2 days';
  if exists (select 1 from public.storage_deletions)
     or exists (
       select 1 from storage.objects o
       where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
         and o.created_at < now() - interval '1 day'
         and not public.storage_path_in_use(o.bucket_id, o.name))
     or public.video_upload_waits()
  then
    return public.invoke_scheduled_function('storage-cleanup');
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."housekeeping_if_due"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."import_content_lesson"("p_source_key" "text", "p_section_id" "uuid", "p_pack" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_made jsonb;
begin
  v_made := public.import_lesson_pack_with_refs(p_section_id, p_pack);
  insert into public.content_sources (source_key, lesson_id, question_refs)
  values (p_source_key, (v_made ->> 'lesson_id')::uuid, v_made -> 'refs');
  return v_made;
end;
$$;


ALTER FUNCTION "public"."import_content_lesson"("p_source_key" "text", "p_section_id" "uuid", "p_pack" "jsonb") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."import_content_lesson"("p_source_key" "text", "p_section_id" "uuid", "p_pack" "jsonb") IS 'A content/ folder''s first import (A-42): import_lesson_pack_with_refs and the folder''s content_sources row in one transaction, so a lesson the pipeline made is never without its row. pack_hash stays null until content-publish has finished the import. A folder that already has a row is refused (23505).';



CREATE OR REPLACE FUNCTION "public"."import_lesson_pack"("p_section_id" "uuid", "p_pack" "jsonb") RETURNS "uuid"
    LANGUAGE "sql"
    SET "search_path" TO ''
    AS $$
  select (public.import_lesson_pack_with_refs(p_section_id, p_pack) ->> 'lesson_id')::uuid;
$$;


ALTER FUNCTION "public"."import_lesson_pack"("p_section_id" "uuid", "p_pack" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."import_lesson_pack_with_refs"("p_section_id" "uuid", "p_pack" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_lesson uuid;
  v_refs jsonb;
begin
  insert into public.lessons (section_id, title, summary, notes_md, lab_slug, position, status, kind, mistakes)
  values (
    p_section_id,
    p_pack -> 'lesson' ->> 'title',
    coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    p_pack -> 'lesson' ->> 'lab_slug',
    coalesce((select max(l.position) + 1 from public.lessons l where l.section_id = p_section_id), 0),
    'draft',
    coalesce(p_pack -> 'lesson' ->> 'kind', 'lesson'),
    coalesce(p_pack -> 'lesson' -> 'mistakes', '[]'::jsonb)
  )
  returning id into v_lesson;

  v_refs := public.save_pack_questions(p_pack, '{}'::jsonb);
  perform public.save_pack_assessments(v_lesson, p_pack, v_refs);
  return jsonb_build_object('lesson_id', v_lesson, 'refs', v_refs);
end;
$$;


ALTER FUNCTION "public"."import_lesson_pack_with_refs"("p_section_id" "uuid", "p_pack" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."in_class"("class" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.class_members cm
    where cm.class_id = class
      and ((cm.kid_id = (select auth.uid()) and public.current_app_role() = 'kid') or public.is_parent_of(cm.kid_id))
  )
$$;


ALTER FUNCTION "public"."in_class"("class" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."inbox_kinds"("p_kinds" "text"[]) RETURNS "text"[]
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$ select coalesce(p_kinds, array['lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in']) $$;


ALTER FUNCTION "public"."inbox_kinds"("p_kinds" "text"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."invite_target"("p_email" "text") RETURNS TABLE("user_id" "uuid", "role" "text", "confirmed" boolean, "invited" boolean)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select u.id, p.role::text, u.email_confirmed_at is not null, u.invited_at is not null
  from auth.users u
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(p_email)) and btrim(p_email) <> ''
  limit 1;
$$;


ALTER FUNCTION "public"."invite_target"("p_email" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."invoke_scheduled_function"("p_name" "text", "p_body" "jsonb" DEFAULT '{}'::"jsonb") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_url text;
  v_secret text;
begin
  if p_name not in ('send-notification', 'weekly-report', 'storage-cleanup') then
    raise exception 'not a scheduled function' using errcode = '22023';
  end if;
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'project_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'cron_secret';
  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return null;
  end if;
  return net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/' || p_name,
    body := coalesce(p_body, '{}'::jsonb),
    headers := jsonb_build_object('content-type', 'application/json', 'authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 150000
  );
end;
$$;


ALTER FUNCTION "public"."invoke_scheduled_function"("p_name" "text", "p_body" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_admin"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(public.current_app_role() = 'admin', false)
$$;


ALTER FUNCTION "public"."is_admin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_editor"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(public.current_app_role() in ('editor', 'admin'), false)
$$;


ALTER FUNCTION "public"."is_editor"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_parent_of"("kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(public.current_app_role() = 'parent', false)
    and exists (
      select 1 from public.profiles k
      where k.id = kid and k.role = 'kid' and k.parent_id = (select auth.uid())
    )
$$;


ALTER FUNCTION "public"."is_parent_of"("kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."issue_device_code"("p_kid" "uuid", "p_parent" "uuid", "p_hash" "text") RETURNS timestamp with time zone
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_expires timestamptz := now() + interval '10 minutes';
begin
  perform 1 from public.profiles p where p.id = p_kid for no key update;
  delete from public.device_codes d where d.kid_id = p_kid and d.used_at is null;
  delete from public.device_codes d where d.expires_at < now() - interval '1 day';
  begin
    insert into public.device_codes (kid_id, created_by, code_hash, expires_at)
    values (p_kid, p_parent, p_hash, v_expires);
  exception when unique_violation then
    return null;
  end;
  return v_expires;
end;
$$;


ALTER FUNCTION "public"."issue_device_code"("p_kid" "uuid", "p_parent" "uuid", "p_hash" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."issue_kid_code"("p_kid" "uuid", "p_by" "uuid", "p_hash" "text") RETURNS timestamp with time zone
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_parent uuid;
  v_expires timestamptz;
  v_audit uuid;
begin
  select k.parent_id into v_parent from public.profiles k where k.id = p_kid and k.role = 'kid';
  if v_parent is null or (v_parent <> p_by and not exists (
    select 1 from public.profiles a where a.id = p_by and a.role = 'admin' and a.deactivated_at is null)) then
    raise exception 'not a kid this account may make a code for' using errcode = '42501';
  end if;
  begin
    v_expires := public.issue_device_code(p_kid, p_by, p_hash);
    if v_expires is null then
      raise exception 'code taken' using errcode = '23505';
    end if;
  exception when unique_violation then
    return null;
  end;
  insert into public.audit_log (actor_id, action, entity, entity_id)
  values (p_by, case when v_parent = p_by then 'device_code.create' else 'device_code.create_for_parent' end,
    'profiles', p_kid::text)
  returning id into v_audit;
  if v_parent <> p_by then
    perform public.raise_notification_event('kid_code_made', v_audit);
  end if;
  return v_expires;
end;
$$;


ALTER FUNCTION "public"."issue_kid_code"("p_kid" "uuid", "p_by" "uuid", "p_hash" "text") OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_attempt_history" WITH ("security_invoker"='true') AS
 SELECT "a"."id" AS "attempt_id",
    "a"."kid_id",
    "a"."assessment_id",
    "s"."kind",
    "s"."title" AS "assessment_title",
    "s"."lesson_id",
    "l"."title" AS "lesson_title",
    COALESCE("l"."section_id", "s"."section_id") AS "section_id",
    "sec"."subject_id",
    "a"."status",
    ("row_number"() OVER (PARTITION BY "a"."kid_id", "a"."assessment_id" ORDER BY "a"."started_at", "a"."id"))::integer AS "attempt_number",
    "s"."max_attempts",
    "a"."started_at",
    "a"."deadline_at",
    "a"."submitted_at",
    "a"."score",
    "a"."max_score",
        CASE
            WHEN (("a"."score" IS NOT NULL) AND ("a"."max_score" > (0)::numeric)) THEN "round"((((100)::numeric * "a"."score") / "a"."max_score"), 2)
            ELSE NULL::numeric
        END AS "percent",
    ("a"."status" = 'submitted'::"public"."attempt_status") AS "counts_for_grade"
   FROM ((("public"."attempts" "a"
     JOIN "public"."assessments" "s" ON (("s"."id" = "a"."assessment_id")))
     LEFT JOIN "public"."lessons" "l" ON (("l"."id" = "s"."lesson_id")))
     LEFT JOIN "public"."sections" "sec" ON (("sec"."id" = COALESCE("l"."section_id", "s"."section_id"))));


ALTER VIEW "public"."v_attempt_history" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_attempt_history" IS 'Every attempt with its assessment, number, score and percentage. counts_for_grade is false for open and expired attempts. RLS of the caller applies.';



CREATE OR REPLACE FUNCTION "public"."kid_attempt_history"("p_kid" "uuid", "p_lesson" "uuid" DEFAULT NULL::"uuid", "p_limit" integer DEFAULT 50, "p_before" timestamp with time zone DEFAULT NULL::timestamp with time zone) RETURNS SETOF "public"."v_attempt_history"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  if p_limit is null or p_limit < 1 or p_limit > 200 then
    raise exception 'p_limit must be between 1 and 200' using errcode = '22023';
  end if;
  return query
    select v.* from public.v_attempt_history v
    where v.kid_id = p_kid
      and (p_lesson is null or v.lesson_id = p_lesson)
      and (p_before is null or v.started_at < p_before)
    order by v.started_at desc, v.attempt_id
    limit p_limit;
end;
$$;


ALTER FUNCTION "public"."kid_attempt_history"("p_kid" "uuid", "p_lesson" "uuid", "p_limit" integer, "p_before" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_consent"("p_kid" "uuid") RETURNS TABLE("version" "text", "words" "text", "accepted_at" timestamp with time zone, "recorded_by_admin" boolean)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (public.strong_session() and (public.is_parent_of(p_kid) or public.is_admin())) then
    raise exception 'not your child' using errcode = '42501';
  end if;
  return query
  select c.text_version, t.text, c.accepted_at, c.method = 'admin'
  from public.consents c
  join public.consent_texts t on t.version = c.text_version
  where c.kid_id = p_kid
  order by c.accepted_at desc, c.id
  limit 1;
end;
$$;


ALTER FUNCTION "public"."kid_consent"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_has_access"("kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.entitlements e
    where e.user_id = kid_has_access.kid
      and e.subject_id is null
      and e.starts_at <= now()
      and (e.ends_at is null or e.ends_at > now())
  )
$$;


ALTER FUNCTION "public"."kid_has_access"("kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_has_access"("kid" "uuid") IS 'True while the kid has a current entitlement (trial, pro or grant). Read only when free_period is false.';



CREATE OR REPLACE FUNCTION "public"."kid_labs"("p_kid" "uuid") RETURNS TABLE("lesson_id" "uuid", "lab_slug" "text", "done" integer, "total" integer, "tasks" "text", "finished_at" timestamp with time zone)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select p.lesson_id, l.lab_slug, p.done::integer, p.total::integer, p.tasks, p.finished_at
    from public.lab_progress p join public.lessons l on l.id = p.lesson_id
    where p.kid_id = p_kid and l.lab_slug is not null
    order by p.lesson_id;
end;
$$;


ALTER FUNCTION "public"."kid_labs"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_labs"("p_kid" "uuid") IS 'The labs a kid has begun and how far they are (docs/adr/0199). For the kid, their parent, their teachers and admins.';



CREATE OR REPLACE FUNCTION "public"."kid_lesson_placements"("p_kid" "uuid") RETURNS TABLE("lesson_id" "uuid", "section_id" "uuid", "position" integer)
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  -- A placement is listed when its lesson has a row of kid_lesson_progress(): one the caller may
  -- read, or one that is coming soon.
  return query
    select x.lesson_id, x.section_id, x.position
    from (
      select p.lesson_id, p.section_id, p.position
      from public.lesson_placements p
      where exists (select 1 from public.profiles k where k.id = p_kid and k.role = 'kid')
        and exists (
          select 1
          from public.lessons l
          join public.sections hs on hs.id = l.section_id
          join public.subjects su on su.id = hs.subject_id
          where l.id = p.lesson_id and l.status = 'published' and hs.published and su.published
        )
      union all
      select c.lesson_id, c.section_id, c.position from public.coming_soon_placements(p_kid) c
    ) x
    join public.sections s on s.id = x.section_id and s.published
    order by s.position, x.position, x.lesson_id;
end;
$$;


ALTER FUNCTION "public"."kid_lesson_placements"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_lesson_progress"("p_kid" "uuid", "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS SETOF "public"."v_lesson_progress"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select x.* from (
      select v.* from public.v_lesson_progress v where v.kid_id = p_kid
      union all
      select c.* from public.coming_soon_lessons(p_kid) c
    ) x
    where p_subject is null or x.subject_id = p_subject
    order by x.subject_position, x.section_position, x.lesson_position, x.lesson_title, x.lesson_id;
end;
$$;


ALTER FUNCTION "public"."kid_lesson_progress"("p_kid" "uuid", "p_subject" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") RETURNS TABLE("section_id" "uuid", "section_title" "text", "section_position" integer, "book" "text", "mistakes" integer)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select s.id, s.title, s.position, s.book, count(*)::integer
    from public.open_mistakes(p_kid) m
    join public.lessons l on l.id = m.lesson_id
    join public.sections s on s.id = l.section_id
    join public.subjects b on b.id = s.subject_id
    group by s.id, s.title, s.position, s.book, b.school_year, b.position
    order by b.school_year, b.position, s.position, s.id;
end;
$$;


ALTER FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") IS 'Open mistakes of a kid by chapter, in the order of the books (docs/adr/0195). For the kid, their parent, their teachers and admins.';



CREATE OR REPLACE FUNCTION "public"."kid_mistakes"("p_kid" "uuid") RETURNS TABLE("lesson_id" "uuid", "lesson_title" "text", "mistakes" integer)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select l.id, l.title, count(*)::integer
    from public.open_mistakes(p_kid) m
    join public.lessons l on l.id = m.lesson_id
    group by l.id, l.title
    order by count(*) desc, l.title, l.id;
end;
$$;


ALTER FUNCTION "public"."kid_mistakes"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_mistakes"("p_kid" "uuid") IS 'Open mistakes of a kid by lesson, most first (docs/adr/0160). For the kid, their parent, their teachers and admins.';



CREATE OR REPLACE FUNCTION "public"."kid_outline"("p_kid" "uuid") RETURNS "jsonb"
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select jsonb_build_object(
    'subjects', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.subject_title, t.subject_id), '[]')
      from public.kid_subject_progress(p_kid) t),
    'sections', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_position, t.section_title, t.section_id), '[]')
      from public.kid_section_progress(p_kid) t),
    'lessons', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.section_position,
        t.lesson_position, t.lesson_title, t.lesson_id), '[]')
      from public.kid_lesson_progress(p_kid) t),
    'placements', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_id, t.position, t.lesson_id), '[]')
      from public.kid_lesson_placements(p_kid) t),
    'unit_tests', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.subject_position, t.section_position,
        t.section_id, t.assessment_id), '[]')
      from public.kid_unit_test_progress(p_kid) t),
    'labs', (
      select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'lab_slug', l.lab_slug) order by l.id), '[]')
      from public.lessons l where l.lab_slug is not null),
    'chapter_labs', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.section_id, t.lab_position, t.title), '[]')
      from public.chapter_labs() t),
    'covers', (
      select coalesce(jsonb_agg(jsonb_build_object('recap_id', c.recap_id, 'lesson_id', c.lesson_id)
        order by c.recap_id, c.lesson_id), '[]')
      from public.lesson_recap_covers c),
    'free_lessons', (
      select coalesce(jsonb_agg(l.id order by l.id), '[]') from public.lessons l where l.is_free),
    'free_period', (select s.value from public.app_settings s where s.key = 'free_period'),
    'school_year', (select p.school_year from public.profiles p where p.id = p_kid)
  )
$$;


ALTER FUNCTION "public"."kid_outline"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_outline"("p_kid" "uuid") IS 'What the phone''s lesson list of one kid is made of, in one answer: the rows of the kid_* progress functions, lab names, the labs of each chapter, recap covers, free lessons, the free_period setting and the school year of the kid. RLS of the caller applies; the chapter labs follow their own rule (docs/adr/0153, 0157, 0203).';



CREATE OR REPLACE FUNCTION "public"."kid_rewards"("p_kid" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if p_kid is null or not public.strong_session()
    or not (public.is_parent_of(p_kid) or public.is_admin()
      or (p_kid = auth.uid() and public.current_app_role() = 'kid')) then
    raise exception 'not allowed to read this kid''s points' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'points', public.points_left(p_kid),
    'gift', (select jsonb_build_object('title', g.title, 'points', g.points, 'reached_at', g.reached_at)
      from public.gifts g where g.kid_id = p_kid and g.given_at is null and g.streak_days is null),
    'given', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'points', x.points, 'given_at', x.given_at) order by x.given_at desc)
      from (select * from public.gifts g where g.kid_id = p_kid and g.given_at is not null and g.streak_days is null order by g.given_at desc limit 20) x), '[]'),
    -- Apart from the two above, which phones with an older app read as gifts for points.
    'streak_gift', (select jsonb_build_object('title', g.title, 'days', g.streak_days, 'reached_at', g.reached_at)
      from public.gifts g where g.kid_id = p_kid and g.given_at is null and g.streak_days is not null),
    'given_streak', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'days', x.streak_days, 'given_at', x.given_at) order by x.given_at desc)
      from (select * from public.gifts g where g.kid_id = p_kid and g.given_at is not null and g.streak_days is not null order by g.given_at desc limit 20) x), '[]'));
end;
$$;


ALTER FUNCTION "public"."kid_rewards"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_rewards"("p_kid" "uuid") IS 'The points a kid can still spend, the promised gifts and the last given ones (docs/adr/0171, 0181). For the kid, the parent and admins.';



CREATE TABLE IF NOT EXISTS "public"."lesson_placements" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "section_id" "uuid" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "lesson_placements_position_check" CHECK ((("position" >= 0) AND ("position" <= 100000)))
);


ALTER TABLE "public"."lesson_placements" OWNER TO "postgres";


COMMENT ON TABLE "public"."lesson_placements" IS 'A lesson shown in a second unit of its own subject, besides its home unit (lessons.section_id). Never a copy: progress, attempts and grades stay on the one lesson (W181).';



CREATE OR REPLACE VIEW "public"."v_section_progress" WITH ("security_invoker"='true') AS
 SELECT "k"."id" AS "kid_id",
    "s"."id" AS "section_id",
    COALESCE("lp"."lessons_total", (0)::bigint) AS "lessons_total",
    COALESCE("lp"."lessons_completed", (0)::bigint) AS "lessons_completed",
        CASE
            WHEN (COALESCE("lp"."lessons_total", (0)::bigint) = 0) THEN (0)::numeric
            ELSE "round"(((100.0 * ("lp"."lessons_completed")::numeric) / ("lp"."lessons_total")::numeric), 2)
        END AS "completed_pct",
    "eb"."best_pct" AS "avg_best_exam_pct",
    "s"."subject_id",
    "s"."title" AS "section_title",
    "s"."position" AS "section_position",
    "lp"."last_activity_at",
    "s"."book"
   FROM (((("public"."profiles" "k"
     CROSS JOIN "public"."sections" "s")
     JOIN "public"."subjects" "su" ON ((("su"."id" = "s"."subject_id") AND "su"."published")))
     LEFT JOIN ( SELECT "v"."kid_id",
            "u"."unit_id",
            "count"("v"."lesson_id") AS "lessons_total",
            "count"("v"."completed_at") AS "lessons_completed",
            "round"("avg"("v"."best_exam_pct"), 2) AS "avg_best_exam_pct",
            "max"("v"."last_activity_at") AS "last_activity_at"
           FROM ("public"."v_lesson_progress" "v"
             CROSS JOIN LATERAL ( SELECT "v"."section_id" AS "unit_id"
                UNION
                 SELECT "pl"."section_id" AS "unit_id"
                   FROM "public"."lesson_placements" "pl"
                  WHERE ("pl"."lesson_id" = "v"."lesson_id")) "u")
          WHERE "v"."completable"
          GROUP BY "v"."kid_id", "u"."unit_id") "lp" ON ((("lp"."kid_id" = "k"."id") AND ("lp"."unit_id" = "s"."id"))))
     LEFT JOIN ( SELECT "bk"."id" AS "kid_id",
            "b"."section_id",
            "b"."best_pct"
           FROM ("public"."profiles" "bk"
             CROSS JOIN LATERAL "public"."chapter_exam_bests"(ARRAY["bk"."id"]) "b"("kid_id", "section_id", "best_pct"))
          WHERE ("bk"."role" = 'kid'::"public"."app_role")) "eb" ON ((("eb"."kid_id" = "k"."id") AND ("eb"."section_id" = "s"."id"))))
  WHERE (("k"."role" = 'kid'::"public"."app_role") AND "s"."published");


ALTER VIEW "public"."v_section_progress" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_section_progress"("p_kid" "uuid", "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS SETOF "public"."v_section_progress"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_section_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
      and (
        exists (
          select 1 from public.lessons l
          where l.section_id = v.section_id and public.lesson_is_live(l.id)
        )
        or exists (
          select 1 from public.lesson_placements pl
          where pl.section_id = v.section_id and public.lesson_is_live(pl.lesson_id)
        )
        or v.section_id = any ((select public.listed_section_ids())::uuid[])
        or v.section_id = any ((select public.exam_only_section_ids())::uuid[])
      )
    order by v.section_position, v.section_title, v.section_id;
end;
$$;


ALTER FUNCTION "public"."kid_section_progress"("p_kid" "uuid", "p_subject" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") RETURNS TABLE("day" "date")
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  if p_zone is null or length(p_zone) > 64 then
    raise exception 'not a time zone' using errcode = '22023';
  end if;
  -- An unknown name ends here with the same code, whatever the kid studied.
  perform now() at time zone p_zone;
  return query select d.day from public.study_days_of(p_kid, p_zone) d order by d.day;
end;
$$;


ALTER FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") IS 'The days of the last 400 on which a kid studied (docs/adr/0170). For the kid, their parent, their teachers and admins.';



CREATE OR REPLACE FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) RETURNS TABLE("kid_id" "uuid", "subject_id" "uuid", "subject_slug" "text", "subject_title" "text", "subject_position" integer, "lessons_total" bigint, "lessons_completed" bigint, "completed_pct" numeric, "avg_best_exam_pct" numeric, "last_activity_at" timestamp with time zone)
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) IS 'The rows of v_subject_progress for these kids, read as one set: the one rule behind that view. RLS of the caller applies; an id the caller may not see gives no row (13-P1).';



CREATE OR REPLACE VIEW "public"."v_subject_progress" WITH ("security_invoker"='true') AS
 SELECT "k"."id" AS "kid_id",
    "s"."subject_id",
    "s"."subject_slug",
    "s"."subject_title",
    "s"."subject_position",
    "s"."lessons_total",
    "s"."lessons_completed",
    "s"."completed_pct",
    "s"."avg_best_exam_pct",
    "s"."last_activity_at"
   FROM ("public"."profiles" "k"
     CROSS JOIN LATERAL "public"."subject_progress_of_kids"(ARRAY["k"."id"]) "s"("kid_id", "subject_id", "subject_slug", "subject_title", "subject_position", "lessons_total", "lessons_completed", "completed_pct", "avg_best_exam_pct", "last_activity_at"))
  WHERE ("k"."role" = 'kid'::"public"."app_role");


ALTER VIEW "public"."v_subject_progress" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_subject_progress" IS 'Per kid and published subject of any year that has a live lesson (W191): completable lessons, completed lessons, and the average of the kid''s best chapter exam percentages (W192). RLS of the caller applies.';



CREATE OR REPLACE FUNCTION "public"."kid_subject_progress"("p_kid" "uuid") RETURNS SETOF "public"."v_subject_progress"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_subject_progress v
    where v.kid_id = p_kid
    order by v.subject_position, v.subject_title, v.subject_id;
end;
$$;


ALTER FUNCTION "public"."kid_subject_progress"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kid_time_spent"("p_kid" "uuid") RETURNS TABLE("video_s" bigint, "exam_s" bigint, "exams" integer)
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select
      coalesce((select sum(lp.watched_s) from public.lesson_progress lp where lp.kid_id = p_kid), 0)::bigint,
      coalesce((
        select sum(greatest(0, extract(epoch from (
          least(coalesce(a.submitted_at, a.deadline_at), coalesce(a.deadline_at, a.submitted_at)) - a.started_at
        ))))
        from public.attempts a
        join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
        where a.kid_id = p_kid and a.status in ('submitted', 'expired')
      ), 0)::bigint,
      (select count(*) from public.attempts a
         join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
       where a.kid_id = p_kid and a.status in ('submitted', 'expired'))::integer;
end;
$$;


ALTER FUNCTION "public"."kid_time_spent"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_unit_test_progress" WITH ("security_invoker"='true') AS
 WITH "tests" AS (
         SELECT "a"."id" AS "assessment_id",
            "a"."title",
            "a"."time_limit_s",
            "a"."max_attempts",
            "s"."id" AS "section_id",
            "s"."position" AS "section_position",
            "su"."id" AS "subject_id",
            "su"."position" AS "subject_position",
            "su"."school_year"
           FROM (("public"."assessments" "a"
             JOIN "public"."sections" "s" ON (("s"."id" = "a"."section_id")))
             JOIN "public"."subjects" "su" ON (("su"."id" = "s"."subject_id")))
          WHERE (("a"."kind" = 'exam'::"public"."assessment_kind") AND ("a"."lesson_id" IS NULL) AND "a"."published" AND "s"."published" AND "su"."published")
        ), "tries" AS (
         SELECT "t"."kid_id",
            "t"."assessment_id",
            "count"(*) AS "attempts_used",
            "max"("round"((((100)::numeric * "t"."score") / "t"."max_score"), 2)) FILTER (WHERE (("t"."status" = 'submitted'::"public"."attempt_status") AND ("t"."score" IS NOT NULL) AND ("t"."max_score" > (0)::numeric))) AS "best_pct",
            "bool_or"(("t"."status" = 'in_progress'::"public"."attempt_status")) AS "in_progress",
            "max"(COALESCE("t"."submitted_at", "t"."started_at")) AS "last_attempt_at"
           FROM "public"."attempts" "t"
          GROUP BY "t"."kid_id", "t"."assessment_id"
        )
 SELECT "k"."id" AS "kid_id",
    "tests"."subject_id",
    "tests"."subject_position",
    "tests"."section_id",
    "tests"."section_position",
    "tests"."assessment_id",
    "tests"."title",
    "tests"."time_limit_s",
    "tests"."max_attempts",
    (COALESCE("tr"."attempts_used", (0)::bigint))::integer AS "attempts_used",
    "tr"."best_pct",
    "tr"."last_attempt_at",
        CASE
            WHEN COALESCE("tr"."in_progress", false) THEN 'in_progress'::"text"
            WHEN ("tr"."best_pct" IS NOT NULL) THEN 'done'::"text"
            WHEN ("tr"."attempts_used" IS NOT NULL) THEN 'tried'::"text"
            ELSE 'not_started'::"text"
        END AS "status",
    "lc"."lessons_done",
    "lc"."lessons_total",
    ("lc"."lessons_done" < "lc"."lessons_total") AS "locked"
   FROM ((("public"."profiles" "k"
     CROSS JOIN "tests")
     LEFT JOIN "tries" "tr" ON ((("tr"."kid_id" = "k"."id") AND ("tr"."assessment_id" = "tests"."assessment_id"))))
     CROSS JOIN LATERAL ( SELECT ("count"(*))::integer AS "lessons_total",
            ("count"(*) FILTER (WHERE ("p"."completed_at" IS NOT NULL)))::integer AS "lessons_done"
           FROM (((((( SELECT "l_1"."id" AS "lesson_id"
                   FROM "public"."lessons" "l_1"
                  WHERE ("l_1"."section_id" = "tests"."section_id")
                UNION
                 SELECT "pl"."lesson_id"
                   FROM "public"."lesson_placements" "pl"
                  WHERE ("pl"."section_id" = "tests"."section_id")) "u"
             JOIN "public"."lessons" "l" ON (("l"."id" = "u"."lesson_id")))
             JOIN "public"."sections" "hs" ON (("hs"."id" = "l"."section_id")))
             JOIN "public"."subjects" "hsu" ON (("hsu"."id" = "hs"."subject_id")))
             JOIN "public"."v_completable_lessons" "c" ON (("c"."lesson_id" = "l"."id")))
             LEFT JOIN "public"."lesson_progress" "p" ON ((("p"."lesson_id" = "l"."id") AND ("p"."kid_id" = "k"."id"))))
          WHERE (("l"."status" = 'published'::"public"."lesson_status") AND "hs"."published" AND "hsu"."published")) "lc")
  WHERE ("k"."role" = 'kid'::"public"."app_role");


ALTER VIEW "public"."v_unit_test_progress" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_unit_test_progress" IS 'Each published unit test (a section exam) of any year (W191) with the kid''s attempts used, best percentage, status (W66c), and the lessons shown in the unit done (its own and the ones placed in it, W181); locked until all are done (W81), counting only live lessons (published, in a published home unit and subject) that can be completed (lesson_completable). RLS of the caller applies.';



CREATE OR REPLACE FUNCTION "public"."kid_unit_test_progress"("p_kid" "uuid", "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS SETOF "public"."v_unit_test_progress"
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_can_see_kid(p_kid);
  return query
    select v.* from public.v_unit_test_progress v
    where v.kid_id = p_kid and (p_subject is null or v.subject_id = p_subject)
    order by v.subject_position, v.section_position, v.section_id;
end;
$$;


ALTER FUNCTION "public"."kid_unit_test_progress"("p_kid" "uuid", "p_subject" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kids_progress_summary"("p_class" "uuid" DEFAULT NULL::"uuid", "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS TABLE("kid_id" "uuid", "username" "text", "display_name" "text", "lessons_total" integer, "lessons_completed" integer, "completed_pct" numeric, "avg_best_exam_pct" numeric, "last_activity_at" timestamp with time zone)
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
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
    counted as (
      select lp.kid_id,
        count(lp.lesson_id) as n_total,
        count(lp.completed_at) as n_completed,
        max(lp.last_activity_at) as last_at
      from public.lesson_progress_of_kids(array(select kd.id from kids kd), v_subject) lp
      where lp.completable
      group by lp.kid_id
    ),
    grades as (
      select g.kid_id, g.grade_pct
      from public.chapter_grades(array(select kd.id from kids kd), v_subject) g
    )
    select
      kd.id,
      kd.username,
      kd.display_name,
      coalesce(s.n_total, 0)::integer,
      coalesce(s.n_completed, 0)::integer,
      case when coalesce(s.n_total, 0) = 0 then 0::numeric
           else round(100.0 * s.n_completed / s.n_total, 2) end,
      gr.grade_pct,
      s.last_at
    from kids kd
    left join counted s on s.kid_id = kd.id
    left join grades gr on gr.kid_id = kd.id
    order by kd.display_name, kd.username, kd.id;
end;
$$;


ALTER FUNCTION "public"."kids_progress_summary"("p_class" "uuid", "p_subject" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."kids_who_can_open"("p_lesson" "uuid") RETURNS SETOF "uuid"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select k.id
  from public.profiles k
  where k.role = 'kid' and k.deactivated_at is null
    and (select public.lesson_is_live(p_lesson))
    and ((select public.content_open_for(null)
        or exists (select 1 from public.lessons l where l.id = p_lesson and l.is_free))
      or public.kid_has_access(k.id))
$$;


ALTER FUNCTION "public"."kids_who_can_open"("p_lesson" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."kids_who_can_open"("p_lesson" "uuid") IS 'Every active kid can_access_lesson() says yes to for this lesson, the lesson''s part of the rule asked once. For notification_audience(): it names other families'' kids, so no client may call it.';



CREATE OR REPLACE FUNCTION "public"."lesson_completable"("p_lesson" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
begin
  return exists (select 1 from public.v_completable_lessons c where c.lesson_id = p_lesson);
end;
$$;


ALTER FUNCTION "public"."lesson_completable"("p_lesson" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lesson_completable"("p_lesson" "uuid") IS 'True when the lesson has a ready video or a published quiz, the parts completion needs (completeIfDone); the rule is v_completable_lessons. Security invoker: the caller''s RLS applies.';



CREATE OR REPLACE FUNCTION "public"."lesson_free_by_admin"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'only an admin chooses the free lessons' using errcode = '42501';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."lesson_free_by_admin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."lesson_is_live"("lesson" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return public.lesson_is_published(lesson)
    and (not public.complete_lessons_only() or public.lesson_is_complete(lesson));
end;
$$;


ALTER FUNCTION "public"."lesson_is_live"("lesson" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lesson_is_live"("lesson" "uuid") IS 'Whether kids and parents may see the lesson: published in a published unit and subject, and complete while complete_lessons_only() (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."lesson_is_published"("p_lesson" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return exists (select 1 from public.v_lesson_state l where l.lesson_id = p_lesson and l.published);
end;
$$;


ALTER FUNCTION "public"."lesson_is_published"("p_lesson" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."lesson_missing_parts"("p_lesson" "uuid") RETURNS "text"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return (
    select array_remove(array[
      case when not l.has_video and l.kind = 'recap' then 'video' end,
      case when not l.has_notes then 'notes' end,
      case when not l.has_quiz then 'quiz' end,
      case when not l.has_lab then 'lab' end
    ], null)
    from public.v_lesson_state l
    where l.lesson_id = p_lesson
  );
end;
$$;


ALTER FUNCTION "public"."lesson_missing_parts"("p_lesson" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lesson_missing_parts"("p_lesson" "uuid") IS 'The one rule of a complete lesson (adr 0137, 0202): which of notes, quiz and lab it still needs. A recap item (lessons.kind) needs a video and no quiz. Null for an unknown lesson.';



CREATE OR REPLACE FUNCTION "public"."lesson_open_to"("user" "uuid", "lesson" "uuid", "shown" boolean) RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.profiles p
    where p.id = lesson_open_to."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          lesson_open_to.shown
          and public.year_allows_lesson(lesson_open_to."user", lesson_open_to.lesson)
          and (public.content_open_for(lesson_open_to."user")
            or exists (select 1 from public.lessons f where f.id = lesson_open_to.lesson and f.is_free))
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = lesson_open_to.lesson)
$$;


ALTER FUNCTION "public"."lesson_open_to"("user" "uuid", "lesson" "uuid", "shown" boolean) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid" DEFAULT NULL::"uuid") RETURNS SETOF "public"."v_lesson_progress"
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  -- The rows of v_lesson_progress for these kids (and this subject), with the same counting rules.
  -- The live lessons and their assessments are read once, under the caller's
  -- policies; each kid's progress and attempts are read by key. A lesson has at most one quiz and
  -- one exam (assessments_lesson_kind_idx), so its attempts are those on the two it shows.
  with live as materialized (
    select su.id as subject_id, su.position as subject_position, s.id as section_id,
      s.position as section_position, l.id as lesson_id, l.title as lesson_title,
      l.position as lesson_position, su.school_year, l.kind,
      x.exam_max_attempts, x.quiz_id, x.exam_id,
      c.lesson_id is not null as completable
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
    left join public.v_completable_lessons c on c.lesson_id = l.id
    where l.status = 'published' and s.published and su.published
      and (p_subject is null or su.id = p_subject)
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
    end,
    live.kind,
    live.completable
  from public.profiles k
  cross join live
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


ALTER FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid") IS 'The rows of v_lesson_progress for a list of kids (and a subject), reading the lesson side once; the caller''s policies apply. Kept equal to the view by pgTAP 221 (adr 0111).';



CREATE OR REPLACE FUNCTION "public"."lessons_of_questions"("p_questions" "uuid"[]) RETURNS TABLE("question_id" "uuid", "lesson_id" "uuid", "title" "text")
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select q.question_id, l.id, l.title
  from public.question_lessons q
  join public.lessons l on l.id = q.lesson_id
  where q.question_id = any (p_questions) and public.lesson_is_live(l.id)
$$;


ALTER FUNCTION "public"."lessons_of_questions"("p_questions" "uuid"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."lessons_of_questions"("p_questions" "uuid"[]) IS 'The lesson that teaches each question, only where kids can see it now (docs/adr/0183).';



CREATE OR REPLACE FUNCTION "public"."listed_section_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.published and su.published
      and s.id in (
        select shown.section_id
        from (
          select l.section_id, l.id as lesson_id from public.lessons l
          union all
          select lp.section_id, lp.lesson_id from public.lesson_placements lp
        ) shown
        join public.v_lesson_state v on v.lesson_id = shown.lesson_id
        where v.published and v.in_use and v.kind = 'lesson'
      )
  );
end;
$$;


ALTER FUNCTION "public"."listed_section_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."listed_section_ids"() IS 'Every published unit with a published one-topic lesson in use, finished or not: it is shown (adr 0182). Nothing for a signed-in caller whose session is not strong.';



CREATE OR REPLACE FUNCTION "public"."live_exam_section_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.published and su.published
      and (not (select public.complete_lessons_only()) or s.exams_only or s.id in (
        select shown.section_id
        from (
          select l.section_id, l.id as lesson_id from public.lessons l
          union all
          select lp.section_id, lp.lesson_id from public.lesson_placements lp
        ) shown
        join public.v_lesson_state l on l.lesson_id = shown.lesson_id
        where l.published and l.kind <> 'recap'
        group by shown.section_id
        having bool_and(l.lesson_id = any ((select public.complete_lesson_ids())::uuid[]))
      ))
  );
end;
$$;


ALTER FUNCTION "public"."live_exam_section_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."live_exam_section_ids"() IS 'Every unit section_exam_is_live() says yes to (adr 0137), for the read policy of assessments: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';



CREATE OR REPLACE FUNCTION "public"."live_section_ids"() RETURNS "uuid"[]
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if (select auth.uid()) is not null and not public.strong_session() then
    return '{}';
  end if;
  return array(
    select s.id
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.published and su.published
      and (not (select public.complete_lessons_only()) or s.id in (
        select l.section_id from public.lessons l
        where l.id = any ((select public.live_lesson_ids())::uuid[])
        union all
        select lp.section_id from public.lesson_placements lp
        where lp.lesson_id = any ((select public.live_lesson_ids())::uuid[])
        union all
        select unnest((select public.listed_section_ids())::uuid[])
        union all
        select unnest((select public.exam_only_section_ids())::uuid[])
      ))
  );
end;
$$;


ALTER FUNCTION "public"."live_section_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."live_section_ids"() IS 'Every unit section_is_live() says yes to (adr 0137), for the read policy of sections: worked out once per statement. Nothing for a signed-in caller whose session is not strong.';



CREATE OR REPLACE FUNCTION "public"."mark_notifications_read"("p_ids" "uuid"[] DEFAULT NULL::"uuid"[]) RETURNS integer
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_user uuid := public.assert_strong_user();
  v_count integer;
begin
  if p_ids is not null and cardinality(p_ids) > 200 then
    raise exception 'at most 200 ids' using errcode = '22023';
  end if;
  update public.notifications n
  set read_at = now()
  where n.user_id = v_user and n.read_at is null and (p_ids is null or n.id = any (p_ids));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;


ALTER FUNCTION "public"."mark_notifications_read"("p_ids" "uuid"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."may_have_kids"("p_role" "public"."app_role") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$ select p_role in ('parent', 'admin') $$;


ALTER FUNCTION "public"."may_have_kids"("p_role" "public"."app_role") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."missing_parts"("l" "public"."lessons") RETURNS "text"[]
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select case when public.strong_session() and public.is_editor() and public.complete_lessons_only()
    then public.lesson_missing_parts(l.id) end
$$;


ALTER FUNCTION "public"."missing_parts"("l" "public"."lessons") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."missing_parts"("l" "public"."lessons") IS 'Computed field lessons.missing_parts for editors and admins: what hides the lesson from kids (lesson_missing_parts); null for everyone else and while complete_lessons_only() is off.';



CREATE OR REPLACE FUNCTION "public"."my_access"() RETURNS TABLE("role" "public"."app_role", "strong" boolean, "has_second_step" boolean, "second_step_required" boolean, "replaced" boolean)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select p.role,
    public.strong_session(),
    exists (select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null)
      or exists (select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null),
    p.role <> 'parent' or public.parent_second_step(),
    public.my_session_replaced()
  from public.profiles p
  where p.id = (select auth.uid()) and p.deactivated_at is null
$$;


ALTER FUNCTION "public"."my_access"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."my_daily_challenge"() RETURNS "jsonb"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_kid uuid := public.assert_strong_user();
  v_today date := (now() at time zone public.study_zone())::date;
  v_total integer;
  v_answered integer;
  v_right integer;
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has a challenge' using errcode = '42501';
  end if;
  select count(*), count(d.is_correct), count(*) filter (where d.is_correct)
    into v_total, v_answered, v_right
  from public.daily_questions d where d.kid_id = v_kid and d.day = v_today;
  if v_total = 0 then
    select least(5, count(*)) into v_total from public.daily_pool(v_kid);
    if v_total < 5 then v_total := 0; end if;
  end if;
  return jsonb_build_object('total', v_total, 'answered', v_answered, 'right', v_right);
end;
$$;


ALTER FUNCTION "public"."my_daily_challenge"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."my_daily_challenge"() IS 'Today''s challenge of the signed-in kid: how many questions, answered and right; no question yet, 0 (docs/adr/0172).';



CREATE OR REPLACE FUNCTION "public"."my_notification_prefs"() RETURNS TABLE("push" boolean, "weekly_email" boolean)
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
begin
  return query
    select coalesce(np.push, true), coalesce(np.weekly_email, true)
    from (select 1) one
    left join public.notification_prefs np on np.user_id = v_user;
end;
$$;


ALTER FUNCTION "public"."my_notification_prefs"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."my_notifications"("p_limit" integer DEFAULT 30, "p_before" timestamp with time zone DEFAULT NULL::timestamp with time zone, "p_kinds" "text"[] DEFAULT NULL::"text"[]) RETURNS TABLE("id" "uuid", "kind" "text", "title" "text", "body" "text", "data" "jsonb", "read_at" timestamp with time zone, "created_at" timestamp with time zone)
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."my_notifications"("p_limit" integer, "p_before" timestamp with time zone, "p_kinds" "text"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."my_open_assessment_ids"() RETURNS "uuid"[]
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select array(
    select t.assessment_id
    from public.attempts t
    where t.kid_id = (select auth.uid()) and t.status = 'in_progress'
      and public.strong_session()
      and public.can_finish_attempt(t.kid_id, t.id)
  )
$$;


ALTER FUNCTION "public"."my_open_assessment_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."my_open_assessment_ids"() IS 'The quizzes and exams of the caller''s own open attempts that they may finish (can_finish_attempt, adr 0137). Asked once per statement by the policy of assessments; empty for everyone but the kid.';



CREATE OR REPLACE FUNCTION "public"."my_placement"() RETURNS TABLE("section_id" "uuid", "section_title" "text", "section_position" integer, "book" "text", "is_correct" boolean)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_kid uuid := public.assert_strong_user();
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has a placement test' using errcode = '42501';
  end if;
  return query
    select s.id, s.title, s.position, s.book, q.is_correct
    from public.placement_questions q join public.sections s on s.id = q.section_id
    where q.kid_id = v_kid order by q.position;
end;
$$;


ALTER FUNCTION "public"."my_placement"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."my_placement"() IS 'The chapters of the signed-in kid''s placement test, right, wrong or not answered yet (docs/adr/0176).';



CREATE OR REPLACE FUNCTION "public"."my_session_replaced"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.parent_sessions ps
    join auth.sessions live on live.id = ps.session_id
    where ps.parent_id = (select auth.uid())
      and ps.session_id::text <> coalesce(auth.jwt() ->> 'session_id', '')
      and not exists (
        select 1 from auth.sessions s where s.id::text = coalesce(auth.jwt() ->> 'session_id', '')
      )
  )
$$;


ALTER FUNCTION "public"."my_session_replaced"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."note_account_change"("p_user" "uuid", "p_kind" "text", "p_data" "jsonb" DEFAULT '{}'::"jsonb") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_audit uuid;
begin
  if p_kind not in ('password_changed', 'number_changed', 'email_changed') then
    raise exception 'unknown change' using errcode = '22023';
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_user, 'account.' || p_kind, 'profiles', p_user::text, p_data)
  returning id into v_audit;
  if p_kind = 'password_changed' or exists (
    select 1 from public.app_settings s
    where s.key = 'feature.whatsapp_codes' and s.value = 'true'::jsonb
  ) then
    perform public.raise_notification_event(p_kind, v_audit);
  end if;
end;
$$;


ALTER FUNCTION "public"."note_account_change"("p_user" "uuid", "p_kind" "text", "p_data" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."notification_audience"("p_kind" "text", "p_entity" "uuid") RETURNS TABLE("user_id" "uuid", "recipient" "text", "kid_id" "uuid", "kid_first_name" "text")
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with targets as (
    -- Every kid who can open the lesson: a new lesson, or a file on the whole lesson.
    select o.id, false as with_parent
    from (
      select p_entity as lesson_id
      where p_kind = 'lesson_published' and public.lesson_completable(p_entity)
      union all
      select a.lesson_id from public.attachments a
      where p_kind = 'attachment_added' and a.id = p_entity and a.kid_id is null and a.class_id is null
    ) whole
    cross join lateral public.kids_who_can_open(whole.lesson_id) as o(id)
    union all
    -- A file for one kid, whose parent hears of it too, or for the kids of one class.
    select named.id, named.with_parent
    from public.attachments a
    cross join lateral (
      select a.kid_id as id, true as with_parent where a.kid_id is not null
      union all
      select m.kid_id, false from public.class_members m where a.kid_id is null and m.class_id = a.class_id
    ) named
    where p_kind = 'attachment_added' and a.id = p_entity
      and public.can_access_lesson(named.id, a.lesson_id)
    union all
    select t.kid_id, true
    from public.attempts t
    join public.assessments s on s.id = t.assessment_id and s.kind = 'exam'
    where p_kind = 'exam_result' and t.id = p_entity and t.status = 'submitted'
      and public.assessment_is_live(t.assessment_id)
  ),
  kids as (
    select k.id, k.display_name, k.parent_id, targets.with_parent
    from targets
    join public.profiles k on k.id = targets.id and k.role = 'kid' and k.deactivated_at is null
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
    or (p_kind = 'gift_reached' and k.id = (select g.kid_id from public.gifts g where g.id = p_entity))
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


ALTER FUNCTION "public"."notification_audience"("p_kind" "text", "p_entity" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."notification_audience_list"("p_kind" "text", "p_entity" "uuid") RETURNS "jsonb"
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(jsonb_agg(to_jsonb(a) order by a.user_id, a.recipient, a.kid_id), '[]'::jsonb)
  from public.notification_audience(p_kind, p_entity) a
$$;


ALTER FUNCTION "public"."notification_audience_list"("p_kind" "text", "p_entity" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."notification_audience_list"("p_kind" "text", "p_entity" "uuid") IS 'notification_audience() as one JSON array in a fixed order, for send-notification: whole or an error, never cut at max_rows (docs/adr/0079, addendum).';



CREATE OR REPLACE FUNCTION "public"."notify_attachment_added"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.raise_notification_event('attachment_added', new.id);
  return null;
end;
$$;


ALTER FUNCTION "public"."notify_attachment_added"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."notify_exam_result"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if new.status = 'submitted'
     and (tg_op = 'INSERT' or old.status is distinct from 'submitted')
     and exists (select 1 from public.assessments s where s.id = new.assessment_id and s.kind = 'exam')
  then
    perform public.raise_notification_event('exam_result', new.id);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."notify_exam_result"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."notify_lesson_published"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    perform public.raise_notification_event('lesson_published', new.id);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."notify_lesson_published"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."open_mistakes"("p_kid" "uuid") RETURNS TABLE("question_id" "uuid", "lesson_id" "uuid", "attempt_id" "uuid", "marks" integer, "missed_at" timestamp with time zone, "practised_at" timestamp with time zone, "in_exam" boolean, "lesson_open" boolean)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with quiz_latest as (
    select distinct on (aa.question_id)
      aa.question_id, s.lesson_id, aa.attempt_id, aq.marks, aa.answered_at, aa.is_correct
    from public.attempts a
    join public.assessments s
      on s.id = a.assessment_id and s.kind = 'quiz' and s.published and s.lesson_id is not null
    join public.attempt_answers aa on aa.attempt_id = a.id
    join public.assessment_questions aq
      on aq.assessment_id = s.id and aq.question_id = aa.question_id
    where a.kid_id = p_kid
    order by aa.question_id, aa.answered_at desc, aa.attempt_id
  ), exam_open as materialized (
    -- The exams of chapters and the training exams that this kid may open now: the rule of
    -- can_access_section(), which answers a signed-in caller about themselves only.
    select e.id from (
      select distinct s.id, s.section_id
      from public.attempts a
      join public.assessments s on s.id = a.assessment_id
      where a.kid_id = p_kid and a.status <> 'in_progress' and s.kind = 'exam' and s.published
        and s.lesson_id is null and s.section_id is not null
    ) e
    where public.section_exam_is_live(e.section_id)
      and (public.section_is_free(e.section_id) or public.content_open_for(p_kid))
  ), exam_latest as (
    -- Every question of an exam the kid handed in, also one left empty. Of an exam handed in late, or
    -- never, only what was answered: one closed from the saved answers (docs/adr/0204) is handed in as
    -- of its very deadline.
    select distinct on (q.id)
      q.id as question_id, ql.lesson_id, a.id as attempt_id, aq.marks,
      coalesce(aa.answered_at, a.submitted_at) as answered_at, coalesce(aa.is_correct, false) as is_correct
    from public.attempts a
    join exam_open e on e.id = a.assessment_id
    cross join lateral unnest(a.question_ids) as q(id)
    join public.assessment_questions aq on aq.assessment_id = a.assessment_id and aq.question_id = q.id
    join public.question_lessons ql on ql.question_id = q.id
    left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = q.id
    where a.kid_id = p_kid
      and a.status <> 'in_progress'
      and (aa.question_id is not null
        or (a.status = 'submitted' and a.submitted_at is distinct from a.deadline_at))
    order by q.id, coalesce(aa.answered_at, a.submitted_at) desc, a.id
  ), latest as (
    select l.*, false as in_exam from quiz_latest l
    union all
    select l.*, true from exam_latest l
  ), missed as (
    select l.*, p.answered_at as practised_at
    from latest l
    left join public.practice_answers p on p.kid_id = p_kid and p.question_id = l.question_id
    where (l.is_correct is false or exists (
        select 1 from public.question_help h
        where h.attempt_id = l.attempt_id and h.question_id = l.question_id and not h.in_practice
      ))
      and not (p.question_id is not null and p.is_correct and p.answered_at > l.answered_at)
  ), lessons_of as materialized (
    -- The rule of can_access_lesson() for a kid. That function answers a signed-in caller about
    -- themselves only, and a parent reads the count of their kid.
    select m.lesson_id,
      public.lesson_is_live(m.lesson_id) and (l.is_free or public.content_open_for(p_kid)) as is_open,
      public.lesson_is_published(m.lesson_id) as is_published
    from (select distinct lesson_id from missed) m
    join public.lessons l on l.id = m.lesson_id
  )
  select m.question_id, m.lesson_id, m.attempt_id, m.marks, m.answered_at, m.practised_at, m.in_exam, o.is_open
  from missed m
  join lessons_of o on o.lesson_id = m.lesson_id
  -- A training exam may ask about a lesson that is still coming soon: its question waits all the same.
  where o.is_open or (m.in_exam and o.is_published)
$$;


ALTER FUNCTION "public"."open_mistakes"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."open_mistakes"("p_kid" "uuid") IS 'The questions a kid did not solve in their last quiz or exam with them, or solved only after help, and has not put right in practice without help (docs/adr/0160, 0178, 0192, 0204). lesson_open: the kid may open the lesson. Service role only.';



CREATE OR REPLACE FUNCTION "public"."pack_assessment_items"("p_pack" "jsonb", "p_kind" "text", "p_refs" "jsonb") RETURNS "jsonb"
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', p_refs ->> (item ->> 'ref'),
    'marks', coalesce(
      (item ->> 'marks')::integer,
      (select (q ->> 'marks')::integer from jsonb_array_elements(p_pack -> 'questions') q
       where q ->> 'ref' = item ->> 'ref' limit 1)
    ),
    'slot', item -> 'slot'
  ) order by ord), '[]'::jsonb)
  from jsonb_array_elements(coalesce(p_pack -> p_kind -> 'questions', '[]'::jsonb))
    with ordinality as t(item, ord);
$$;


ALTER FUNCTION "public"."pack_assessment_items"("p_pack" "jsonb", "p_kind" "text", "p_refs" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."panel_access"("p_touch" boolean DEFAULT true) RETURNS TABLE("role" "public"."app_role", "strong" boolean, "has_second_step" boolean, "idle_expired" boolean, "idle_limit_s" integer, "second_step_required" boolean, "replaced" boolean)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_user uuid := (select auth.uid());
  v_claim text := coalesce(auth.jwt() ->> 'session_id', '');
  v_session uuid;
  v_seen timestamptz;
begin
  if v_user is null then
    return;
  end if;
  if v_claim ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    v_session := v_claim::uuid;
    -- One statement, so two requests at once cannot both write or revive: the conflict path
    -- locks the row, and the condition never touches a row past the limit.
    insert into public.panel_sessions as ps (session_id, user_id, seen_at)
    select v_session, v_user, now()
    where exists (select 1 from auth.sessions s where s.id = v_session and s.user_id = v_user)
      and exists (select 1 from public.profiles pr where pr.id = v_user)
    on conflict (session_id) do update set seen_at = excluded.seen_at
      where p_touch
        and ps.user_id = excluded.user_id
        and ps.seen_at > now() - public.panel_idle_limit()
        and ps.seen_at <= now() - interval '1 minute';
    select ps.seen_at into v_seen
    from public.panel_sessions ps
    where ps.session_id = v_session and ps.user_id = v_user;
  end if;
  return query
  select a.role, a.strong, a.has_second_step,
    coalesce(v_seen <= now() - public.panel_idle_limit(), false),
    extract(epoch from public.panel_idle_limit())::integer,
    a.second_step_required, a.replaced
  from public.my_access() a;
end;
$_$;


ALTER FUNCTION "public"."panel_access"("p_touch" boolean) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."panel_access"("p_touch" boolean) IS 'The web panel guard: role, strength, second step, whether one is required, whether the session was replaced, and idle_expired for this session (refreshes it at most once a minute, never past panel_idle_limit()).';



CREATE OR REPLACE FUNCTION "public"."panel_idle_limit"() RETURNS interval
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select interval '30 minutes'
$$;


ALTER FUNCTION "public"."panel_idle_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."parent_keeps_role"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform 1 from public.profiles p where p.id = old.id for update;
  if exists (select 1 from public.profiles k where k.parent_id = old.id and k.role = 'kid') then
    raise exception 'an account with kids keeps its role' using errcode = 'IG003';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."parent_keeps_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."parent_second_step"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(
    (select s.value <> 'false'::jsonb from public.app_settings s where s.key = 'feature.parent_second_step'),
    true)
$$;


ALTER FUNCTION "public"."parent_second_step"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."parent_session_proven"("p_parent" "uuid", "p_session" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select case when public.parent_second_step() then exists (
    select 1 from public.verified_sessions v where v.session_id = p_session and v.user_id = p_parent
  ) else exists (
    select 1 from auth.users u where u.id = p_parent and u.email_confirmed_at is not null
  ) end
$$;


ALTER FUNCTION "public"."parent_session_proven"("p_parent" "uuid", "p_session" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_for_challenge"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not exists (select 1 from public.daily_questions d
    where d.kid_id = new.kid_id and d.day = new.day and d.is_correct is null) then
    perform public.award_points(new.kid_id, 'challenge', new.day::text, 15);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."points_for_challenge"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_for_lesson"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_sunday date;
  v_goal integer;
  v_done integer;
begin
  if new.completed_at is null or (tg_op = 'UPDATE' and old.completed_at is not null)
    or not exists (select 1 from public.lessons l where l.id = new.lesson_id and l.kind = 'lesson') then
    return null;
  end if;
  perform public.award_points(new.kid_id, 'lesson', new.lesson_id::text, 20);
  v_sunday := (now() at time zone public.study_zone())::date;
  v_sunday := v_sunday - extract(dow from v_sunday)::integer;
  v_goal := coalesce((select sp.weekly_goal from public.study_plans sp where sp.kid_id = new.kid_id), 3);
  select count(*) into v_done
  from public.lesson_progress lp join public.lessons l on l.id = lp.lesson_id and l.kind = 'lesson'
  where lp.kid_id = new.kid_id and lp.completed_at >= (v_sunday::timestamp at time zone public.study_zone());
  if v_done >= v_goal then
    perform public.award_points(new.kid_id, 'week', v_sunday::text, least(10 * v_goal, 100));
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."points_for_lesson"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_for_mistake"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if new.is_correct then
    perform public.award_points(new.kid_id, 'mistake', new.question_id::text, 5);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."points_for_mistake"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_for_quiz"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if new.status = 'submitted' and new.max_score > 0 and new.score >= 0.7 * new.max_score
    and (tg_op = 'INSERT' or old.status is distinct from 'submitted')
    and exists (select 1 from public.assessments s where s.id = new.assessment_id and s.kind = 'quiz') then
    perform public.award_points(new.kid_id, 'quiz', new.assessment_id::text, 10);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."points_for_quiz"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_for_streak"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_days integer := public.streak_with_today(new.kid_id);
  v_points integer;
  v_gift uuid;
begin
  select r.points into v_points
  from (values (3, 20), (7, 50), (14, 100), (30, 250), (60, 500), (100, 1000)) r (days, points)
  where r.days = v_days;
  if found then
    perform public.award_points(new.kid_id, 'streak', (now() at time zone public.study_zone())::date::text, v_points);
  end if;
  update public.gifts g set reached_at = now()
  where g.kid_id = new.kid_id and g.given_at is null and g.reached_at is null and g.streak_days <= v_days
  returning g.id into v_gift;
  if v_gift is not null then
    perform public.raise_notification_event('gift_reached', v_gift);
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."points_for_streak"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."points_left"("p_kid" "uuid") RETURNS integer
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select (coalesce((select sum(e.points) from public.point_events e where e.kid_id = p_kid), 0)
    - coalesce((select sum(g.points) from public.gifts g where g.kid_id = p_kid and g.given_at is not null), 0))::integer
$$;


ALTER FUNCTION "public"."points_left"("p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."profiles_school_year"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if new.role = 'kid' then
    new.school_year := coalesce(new.school_year, 7);
  else
    new.school_year := null;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."profiles_school_year"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prune_lesson_placements"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if tg_table_name = 'lessons' then
    delete from public.lesson_placements p
    using public.sections s
    where p.lesson_id = new.id and s.id = p.section_id
      and (p.section_id = new.section_id
        or s.subject_id is distinct from (select h.subject_id from public.sections h where h.id = new.section_id));
  else
    delete from public.lesson_placements p
    using public.lessons l, public.sections h, public.sections s
    where l.id = p.lesson_id and h.id = l.section_id and s.id = p.section_id
      and (p.section_id = new.id or l.section_id = new.id)
      and h.subject_id is distinct from s.subject_id;
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."prune_lesson_placements"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prune_old_rows"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_notifications bigint;
  v_events bigint;
  v_tickets bigint;
  v_audit bigint;
  v_codes bigint;
  v_auth_audit bigint;
  v_trial_memory bigint;
  v_cron_runs bigint;
begin
  delete from public.notifications n
  where n.created_at < now() - make_interval(days => public.setting_int('retention.notifications_days', 180, 30, 3650));
  get diagnostics v_notifications = row_count;

  delete from public.notification_events e
  where e.processed_at is not null
    and e.processed_at < now() - make_interval(days => public.setting_int('retention.notification_events_days', 90, 7, 3650));
  get diagnostics v_events = row_count;

  delete from public.push_tickets t
  where t.created_at < now() - make_interval(days => public.setting_int('retention.push_tickets_days', 2, 1, 365));
  get diagnostics v_tickets = row_count;

  delete from public.audit_log a
  where a.created_at < now() - make_interval(days => public.setting_int('retention.audit_log_days', 730, 365, 3650));
  get diagnostics v_audit = row_count;

  delete from public.device_codes d where d.expires_at < now() - interval '1 day';
  get diagnostics v_codes = row_count;

  delete from auth.audit_log_entries e where e.created_at < now() - interval '90 days';
  get diagnostics v_auth_audit = row_count;

  delete from public.trial_memory m where m.expires_at <= now();
  get diagnostics v_trial_memory = row_count;

  delete from cron.job_run_details r where coalesce(r.end_time, r.start_time) < now() - interval '7 days';
  get diagnostics v_cron_runs = row_count;

  return jsonb_build_object(
    'notifications', v_notifications,
    'notification_events', v_events,
    'push_tickets', v_tickets,
    'audit_log', v_audit,
    'device_codes', v_codes,
    'auth_audit_log', v_auth_audit,
    'trial_memory', v_trial_memory,
    'cron_run_details', v_cron_runs
  );
end;
$$;


ALTER FUNCTION "public"."prune_old_rows"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prune_second_steps"() RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  delete from public.verified_sessions v
  where not exists (select 1 from auth.sessions s where s.id = v.session_id);
  update public.whatsapp_steps w
  set pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
  where w.pending_expires_at < now();
  delete from public.whatsapp_steps w where w.verified_at is null and w.pending_phone_e164 is null;
  update public.totp_steps t
  set pending_secret_enc = null, pending_expires_at = null, updated_at = now()
  where t.pending_expires_at < now();
  delete from public.totp_steps t where t.confirmed_at is null and t.pending_secret_enc is null;
  delete from public.password_resets r where r.expires_at < now();
  delete from public.email_changes e where e.expires_at < now();
$$;


ALTER FUNCTION "public"."prune_second_steps"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."publish_content_lesson"("p_lesson_id" "uuid") RETURNS "text"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."publish_content_lesson"("p_lesson_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."publish_unit_test"("p_assessment_id" "uuid") RETURNS integer
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_section uuid;
  v_published boolean;
  v_alone boolean;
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
  v_alone := (select s.exams_only from public.sections s where s.id = v_section);
  select count(*) filter (where l.status <> 'published')
    + case when count(*) = 0 and not v_alone then 1 else 0 end
  into v_waiting
  from public.lessons l
  where l.withdrawn_on is null and (l.section_id = v_section
    or l.id in (select p.lesson_id from public.lesson_placements p where p.section_id = v_section));
  if v_waiting = 0 then
    if not v_published and v_known.published_test_hash is not null
      and v_known.published_test_hash = v_known.test_hash then
      return 0;
    end if;
    -- No lesson publishes a unit of exams, so its exam does, the first time only: a unit that staff
    -- hid stays hidden (adr 0074).
    update public.sections set published = true
    where id = v_section and exams_only and not published and not ever_published;
    update public.assessments set published = true where id = p_assessment_id and not published;
    update public.content_unit_tests set published_test_hash = test_hash
    where assessment_id = p_assessment_id and test_hash is not null;
  end if;
  return v_waiting;
end;
$$;


ALTER FUNCTION "public"."publish_unit_test"("p_assessment_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."purge_auth_audit"("p_users" "uuid"[]) RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_count integer;
begin
  delete from auth.audit_log_entries e
  where (e.payload ->> 'actor_id') = any (select u::text from unnest(p_users) u)
     or (e.payload -> 'traits' ->> 'user_id') = any (select u::text from unnest(p_users) u);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;


ALTER FUNCTION "public"."purge_auth_audit"("p_users" "uuid"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."questions_met"("p_assessment" "uuid", "p_kid" "uuid") RETURNS TABLE("question_id" "uuid", "met_at" timestamp with time zone)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with shown as (
    select q.id, a.started_at as at
    from public.attempts a
    cross join lateral unnest(a.question_ids) as q(id)
    where a.kid_id = p_kid and a.assessment_id <> p_assessment
    union all
    select aa.question_id, aa.answered_at
    from public.attempts a
    join public.attempt_answers aa on aa.attempt_id = a.id
    where a.kid_id = p_kid and a.assessment_id <> p_assessment and a.question_ids is null
    union all
    select d.question_id, d.answered_at from public.daily_questions d
    where d.kid_id = p_kid and d.answered_at is not null
    union all
    select p.question_id, p.answered_at from public.placement_questions p
    where p.kid_id = p_kid and p.answered_at is not null
  ), last_shown as (
    select s.id, max(s.at) as at from shown s group by s.id
  ), met as materialized (
    select q.type, q.stem_md, q.options, coalesce(k.figure_source -> 'figure', q.figure) as figure, l.at
    from last_shown l
    join public.questions q on q.id = l.id
    left join public.question_keys k on k.question_id = q.id
  )
  select q.id, max(m.at)
  from public.assessment_questions aq
  join public.questions q on q.id = aq.question_id
  left join public.question_keys k on k.question_id = q.id
  join met m on m.stem_md = q.stem_md and m.type = q.type
  where aq.assessment_id = p_assessment
    and coalesce(k.figure_source -> 'figure', q.figure) is not distinct from m.figure
    and (select array_agg(o ->> 'text_md' order by o ->> 'text_md')
         from jsonb_array_elements(case when jsonb_typeof(q.options) = 'array' then q.options else '[]' end) o)
      is not distinct from
        (select array_agg(o ->> 'text_md' order by o ->> 'text_md')
         from jsonb_array_elements(case when jsonb_typeof(m.options) = 'array' then m.options else '[]' end) o)
  group by q.id
$$;


ALTER FUNCTION "public"."questions_met"("p_assessment" "uuid", "p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."questions_met"("p_assessment" "uuid", "p_kid" "uuid") IS 'The questions of an assessment that the kid has met in another quiz or exam, the daily challenge or the placement test, as the same row or a copy, with the last time (docs/adr/0191). For start-attempt only.';



CREATE OR REPLACE FUNCTION "public"."queue_storage_deletion"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if tg_table_name = 'attachments' then
    insert into public.storage_deletions (bucket, path)
    select 'attachments', old.storage_path where old.storage_path is not null
    on conflict do nothing;
  elsif tg_table_name = 'questions' then
    insert into public.storage_deletions (bucket, path)
    select 'question-images', old.image_path
    where old.image_path is not null
      and (tg_op = 'DELETE' or old.image_path is distinct from new.image_path)
    on conflict do nothing;
  elsif tg_table_name = 'lesson_videos' then
    insert into public.storage_deletions (bucket, path)
    select 'captions', t ->> 'storage_path'
    from jsonb_array_elements(old.text_tracks) t
    where coalesce(t ->> 'storage_path', '') <> ''
      and (tg_op = 'DELETE' or not new.text_tracks @> jsonb_build_array(jsonb_build_object('storage_path', t ->> 'storage_path')))
    on conflict do nothing;
  elsif tg_table_name = 'lessons' then
    insert into public.storage_deletions (bucket, path)
    select 'lesson-images', o.name
    from storage.objects o
    where o.bucket_id = 'lesson-images' and split_part(o.name, '/', 1) = old.id::text
    on conflict do nothing;
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."queue_storage_deletion"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."raise_notification_event"("p_kind" "text", "p_entity" "uuid") RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  insert into public.notification_events (kind, entity_id)
  values (p_kind, p_entity)
  on conflict (kind, entity_id) do nothing;
$$;


ALTER FUNCTION "public"."raise_notification_event"("p_kind" "text", "p_entity" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rate_limit_count"("p_key" "text", "p_window_s" integer) RETURNS integer
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce((
    select r.count from public.rate_limits r
    where r.key = p_key
      and r.window_start = to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s)
  ), 0);
$$;


ALTER FUNCTION "public"."rate_limit_count"("p_key" "text", "p_window_s" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recompute_family_access"("parent" "uuid") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_level integer := 0;
  v_pending integer;
  v_period_end timestamptz;
  v_end timestamptz;
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = recompute_family_access.parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;
  -- The family's kids in a fixed order, after the parent: a kid deletion under way finishes
  -- first (and the kid is then gone), or waits until this recompute has committed.
  perform 1 from public.profiles k
  where k.parent_id = recompute_family_access.parent and k.role = 'kid'
  order by k.id
  for key share;

  select pl.level, pp.level, s.current_period_end,
    case when s.status = 'cancelled' then s.current_period_end
      else greatest(s.current_period_end, s.grace_ends_at) end
  into v_level, v_pending, v_period_end, v_end
  from public.subscriptions s
  join public.plans pl on pl.id = s.plan_id
  left join public.plans pp on pp.id = s.pending_plan_id
  where s.parent_id = recompute_family_access.parent
    and s.status in ('active', 'in_grace', 'billing_retry', 'cancelled', 'duplicate')
    and pl.level is not null
    and s.current_period_end is not null
    and greatest(s.current_period_end, s.grace_ends_at) > now()
  order by pl.level desc, s.current_period_end desc
  limit 1;
  v_level := coalesce(v_level, 0);

  delete from public.entitlements e
  using public.profiles k
  where e.user_id = k.id and e.kind = 'pro' and k.parent_id = recompute_family_access.parent;

  if v_level = 0 then
    return 0;
  end if;

  insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
  select ranked.id, null, 'subscription', 'pro', now(),
    case when v_pending is not null and v_pending < v_level and ranked.n > v_pending
      then least(v_end, v_period_end) else v_end end
  from (
    select k.id, row_number() over (order by k.created_at, k.id) as n
    from public.profiles k
    where k.parent_id = recompute_family_access.parent and k.role = 'kid'
  ) ranked
  where ranked.n <= v_level;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;


ALTER FUNCTION "public"."recompute_family_access"("parent" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."recompute_family_access"("parent" "uuid") IS 'Rebuilds a family''s pro entitlements from its subscription and its kids in creation order (adr 0085). Service role only.';



CREATE OR REPLACE FUNCTION "public"."record_answers"("p_attempt" "uuid", "p_answers" "jsonb", "p_close" "public"."attempt_status" DEFAULT NULL::"public"."attempt_status", "p_at" timestamp with time zone DEFAULT NULL::timestamp with time zone, "p_void" "uuid"[] DEFAULT NULL::"uuid"[]) RETURNS "public"."attempts"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_status public.attempt_status;
begin
  select a.status into v_status from public.attempts a where a.id = p_attempt for update;
  if v_status = 'in_progress' then
    insert into public.attempt_answers (
      attempt_id, question_id, answer, is_correct, marks_awarded, feedback, answered_at
    )
    select p_attempt, x.question_id, x.answer, x.is_correct, x.marks_awarded, x.feedback,
      coalesce(x.answered_at, now())
    from jsonb_to_recordset(coalesce(p_answers, '[]'::jsonb)) as x(
      question_id uuid, answer jsonb, is_correct boolean, marks_awarded numeric, feedback text,
      answered_at timestamptz
    )
    on conflict (attempt_id, question_id) do nothing;
  end if;
  return public.score_attempt(p_attempt, p_close, p_at, p_void);
end;
$$;


ALTER FUNCTION "public"."record_answers"("p_attempt" "uuid", "p_answers" "jsonb", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."record_answers"("p_attempt" "uuid", "p_answers" "jsonb", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) IS 'Stores marked answers while the attempt is open, under its row lock, then score_attempt() (adr 0050).';



CREATE OR REPLACE FUNCTION "public"."record_consent_text"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_version text := btrim(new.value ->> 'version');
  v_text text := btrim(new.value ->> 'text');
  v_known text;
begin
  select c.text into v_known from public.consent_texts c where c.version = v_version;
  if not found then
    insert into public.consent_texts (version, text, text_sha256)
    values (v_version, v_text, public.consent_sha256(v_text));
  elsif v_known is distinct from v_text then
    raise exception 'consent version % was published with other words', v_version
      using errcode = '23505';
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."record_consent_text"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."record_lesson_progress"("p_kid" "uuid", "p_lesson" "uuid", "p_watched_s" integer DEFAULT NULL::integer, "p_watched_pct" numeric DEFAULT NULL::numeric, "p_position_s" integer DEFAULT NULL::integer, "p_completed_at" timestamp with time zone DEFAULT NULL::timestamp with time zone) RETURNS "public"."lesson_progress"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  insert into public.lesson_progress as lp (kid_id, lesson_id, watched_s, watched_pct, last_position_s, completed_at)
  values (
    p_kid, p_lesson, coalesce(p_watched_s, 0), coalesce(p_watched_pct, 0), coalesce(p_position_s, 0), p_completed_at
  )
  on conflict (kid_id, lesson_id) do update set
    watched_s = greatest(lp.watched_s, coalesce(p_watched_s, lp.watched_s)),
    watched_pct = greatest(lp.watched_pct, coalesce(p_watched_pct, lp.watched_pct)),
    last_position_s = coalesce(p_position_s, lp.last_position_s),
    completed_at = coalesce(lp.completed_at, p_completed_at)
  returning lp.*;
$$;


ALTER FUNCTION "public"."record_lesson_progress"("p_kid" "uuid", "p_lesson" "uuid", "p_watched_s" integer, "p_watched_pct" numeric, "p_position_s" integer, "p_completed_at" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."record_new_kid"("p_kid" "uuid", "p_by" "uuid", "p_school_year" integer, "p_version" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_parent uuid;
  v_own boolean;
begin
  update public.profiles k set school_year = p_school_year
  where k.id = p_kid and k.role = 'kid' returning k.parent_id into v_parent;
  v_own := v_parent = p_by;
  if v_parent is null or (not v_own and not exists (
    select 1 from public.profiles a where a.id = p_by and a.role = 'admin' and a.deactivated_at is null)) then
    raise exception 'not a kid this account may add' using errcode = '42501';
  end if;
  insert into public.consents (parent_id, kid_id, text_version, method, recorded_by)
  values (v_parent, p_kid, p_version, case when v_own then 'parent' else 'admin' end,
    case when v_own then null else p_by end);
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_by, case when v_own then 'kid.create' else 'kid.create_for_parent' end, 'profiles', p_kid::text,
    jsonb_strip_nulls(jsonb_build_object('consent_text_version', p_version, 'school_year', p_school_year,
      'parent_id', case when v_own then null else v_parent end)));
end;
$$;


ALTER FUNCTION "public"."record_new_kid"("p_kid" "uuid", "p_by" "uuid", "p_school_year" integer, "p_version" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."refuse_consent_text_change"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  raise exception 'published consent texts are never changed or removed' using errcode = '42501';
end;
$$;


ALTER FUNCTION "public"."refuse_consent_text_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."register_push_token"("p_token" "text", "p_platform" "public"."push_platform") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_user uuid := public.assert_strong_user();
begin
  if p_token is null or p_token !~ '^Expo(nent)?PushToken\[[A-Za-z0-9_-]{1,200}\]$' then
    raise exception 'not an Expo push token' using errcode = '22023';
  end if;
  if p_platform is null then
    raise exception 'platform is required' using errcode = '22023';
  end if;
  delete from public.push_tokens t where t.token = p_token and t.user_id <> v_user;
  if public.current_app_role() = 'kid' then
    delete from public.push_tokens t where t.user_id = v_user and t.token <> p_token;
  end if;
  insert into public.push_tokens (user_id, token, platform)
  values (v_user, p_token, p_platform)
  on conflict (user_id, token) do update set platform = excluded.platform, updated_at = now();
  delete from public.push_tokens t
  where t.user_id = v_user
    and t.token not in (
      select x.token from public.push_tokens x where x.user_id = v_user
      order by x.updated_at desc limit 10);
end;
$_$;


ALTER FUNCTION "public"."register_push_token"("p_token" "text", "p_platform" "public"."push_platform") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."release_rate_limit"("p_key" "text", "p_window_s" integer) RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  update public.rate_limits r
  set count = greatest(r.count - 1, 0)
  where r.key = p_key
    and r.window_start = to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s);
$$;


ALTER FUNCTION "public"."release_rate_limit"("p_key" "text", "p_window_s" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."remember_family_trials"("p_parent" "uuid", "p_memory" "text"[]) RETURNS integer
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$ select 0 $$;


ALTER FUNCTION "public"."remember_family_trials"("p_parent" "uuid", "p_memory" "text"[]) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."remember_family_trials"("p_parent" "uuid", "p_memory" "text"[]) IS 'Cancelled (adr 0127): remembers nothing. Service role only.';



CREATE OR REPLACE FUNCTION "public"."remember_hidden_content"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if tg_table_name = 'lessons' then
    update public.content_sources s set
      published_pack_hash = s.pack_hash,
      published_video_hash = s.video_hash
    where s.lesson_id = new.id and s.pack_hash is not null;
  else
    update public.content_unit_tests u set published_test_hash = u.test_hash
    where u.assessment_id = new.id and u.test_hash is not null;
  end if;
  return null;
end;
$$;


ALTER FUNCTION "public"."remember_hidden_content"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."remember_hidden_content"() IS 'A lesson set back to draft or a unit test unpublished: its current content is recorded as the published one, so publishing runs keep it hidden until it changes (adr 0074).';



CREATE OR REPLACE FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean DEFAULT false) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_parent_of(p_kid);
  delete from public.gifts g
  where g.kid_id = p_kid and g.given_at is null and (g.streak_days is not null) = coalesce(p_streak, false);
end;
$$;


ALTER FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean) IS 'A parent takes back an open gift; the kid keeps the points and the streak (docs/adr/0171, 0181).';



CREATE OR REPLACE FUNCTION "public"."remove_second_step"("p_user" "uuid", "p_method" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_has_whatsapp boolean;
  v_has_totp boolean;
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  v_has_whatsapp := exists (
    select 1 from public.whatsapp_steps w where w.user_id = p_user and w.verified_at is not null);
  v_has_totp := exists (
    select 1 from public.totp_steps t where t.user_id = p_user and t.confirmed_at is not null);
  if not (v_has_whatsapp and v_has_totp) then
    return false;
  end if;
  if p_method = 'whatsapp' then
    delete from public.whatsapp_steps w where w.user_id = p_user;
  elsif p_method = 'totp' then
    delete from public.totp_steps t where t.user_id = p_user;
  else
    raise exception 'unknown method' using errcode = '22023';
  end if;
  return true;
end;
$$;


ALTER FUNCTION "public"."remove_second_step"("p_user" "uuid", "p_method" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reorder_content"("p_kind" "text", "p_ids" "uuid"[], "p_parent" "uuid" DEFAULT NULL::"uuid") RETURNS integer
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_current uuid[];
  v_changed integer;
begin
  if not (public.is_editor() and public.strong_session()) then
    raise exception 'editors only' using errcode = '42501';
  end if;
  if p_kind not in ('subject', 'section', 'lesson')
     or (p_kind = 'subject') <> (p_parent is null)
     or coalesce(cardinality(p_ids), 0) not between 1 and 200
     or (select count(distinct x) from unnest(p_ids) x) <> cardinality(p_ids) then
    raise exception 'bad reorder' using errcode = '22023';
  end if;

  -- Lock the list, then compare its members with the order given.
  if p_kind = 'subject' then
    perform 1 from public.subjects for update;
    select coalesce(array_agg(s.id), '{}') into v_current from public.subjects s;
  elsif p_kind = 'section' then
    perform 1 from public.sections s where s.subject_id = p_parent for update;
    select coalesce(array_agg(s.id), '{}') into v_current from public.sections s where s.subject_id = p_parent;
  else
    perform 1 from public.lessons l where l.section_id = p_parent for update;
    select coalesce(array_agg(l.id), '{}') into v_current from public.lessons l where l.section_id = p_parent;
  end if;
  if not (v_current @> p_ids and p_ids @> v_current) then
    raise exception 'the list changed' using errcode = 'PT409';
  end if;

  if p_kind = 'subject' then
    update public.subjects t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  elsif p_kind = 'section' then
    update public.sections t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  else
    update public.lessons t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  end if;
  get diagnostics v_changed = row_count;
  return v_changed;
end;
$$;


ALTER FUNCTION "public"."reorder_content"("p_kind" "text", "p_ids" "uuid"[], "p_parent" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."require_admin"() RETURNS "void"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (public.is_admin() and public.strong_session()) then
    raise exception 'admins only' using errcode = '42501';
  end if;
end;
$$;


ALTER FUNCTION "public"."require_admin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reset_second_step"("p_user" "uuid", "p_admin" "uuid") RETURNS "text"[]
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_removed text[];
begin
  perform 1 from public.profiles p where p.id = p_user for update;
  select array_remove(array[
    case when exists (select 1 from public.whatsapp_steps w
      where w.user_id = p_user and w.verified_at is not null) then 'whatsapp' end,
    case when exists (select 1 from public.totp_steps t
      where t.user_id = p_user and t.confirmed_at is not null) then 'totp' end
  ], null) into v_removed;
  delete from public.whatsapp_steps w where w.user_id = p_user;
  delete from public.totp_steps t where t.user_id = p_user;
  -- Every session, with its row in verified_sessions.
  perform public.revoke_sessions(p_user, null);
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_admin, 'user.reset_two_step', 'profiles', p_user::text,
    jsonb_build_object('removed_methods', v_removed));
  return v_removed;
end;
$$;


ALTER FUNCTION "public"."reset_second_step"("p_user" "uuid", "p_admin" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."restore_content_lesson"("p_lesson_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."restore_content_lesson"("p_lesson_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."restore_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid" DEFAULT NULL::"uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  update public.email_codes c
    set code_hash = c.spent_hash, spent_hash = null, updated_at = now()
    where c.address_hash = p_address and c.spent_hash = p_code_hash
      and c.spent_by is not distinct from p_try
      and c.expires_at > now() and (c.locked_until is null or c.locked_until <= now());
  return found;
end;
$$;


ALTER FUNCTION "public"."restore_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."restore_kid_code"("p_code" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform 1 from public.profiles p
  where p.id = (select d.kid_id from public.device_codes d where d.id = p_code)
  for no key update;
  update public.device_codes d set used_at = null
  where d.id = p_code and d.used_at is not null
    and not exists (
      select 1 from public.notification_events e where e.kind = 'kid_signed_in' and e.entity_id = p_code
    )
    and not exists (
      select 1 from public.device_codes n where n.kid_id = d.kid_id and n.used_at is null
    );
end;
$$;


ALTER FUNCTION "public"."restore_kid_code"("p_code" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."restore_unit_test"("p_assessment_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."restore_unit_test"("p_assessment_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."revoke_sessions"("p_user" "uuid", "p_keep" "uuid" DEFAULT NULL::"uuid") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  removed integer;
begin
  delete from public.verified_sessions v
  where v.user_id = p_user and (p_keep is null or v.session_id <> p_keep);
  delete from auth.sessions s
  where s.user_id = p_user and (p_keep is null or s.id <> p_keep);
  get diagnostics removed = row_count;
  return removed;
end;
$$;


ALTER FUNCTION "public"."revoke_sessions"("p_user" "uuid", "p_keep" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_assessment"("p_assessment" "jsonb", "p_questions" "jsonb", "p_id" "uuid" DEFAULT NULL::"uuid", "p_expected_updated_at" timestamp with time zone DEFAULT NULL::timestamp with time zone) RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_id uuid;
  v_version timestamptz;
  v_kind public.assessment_kind := (p_assessment ->> 'kind')::public.assessment_kind;
begin
  if p_id is null then
    insert into public.assessments (kind, title, lesson_id, section_id, time_limit_s, max_attempts, published)
    values (
      v_kind,
      p_assessment ->> 'title',
      (p_assessment ->> 'lesson_id')::uuid,
      (p_assessment ->> 'section_id')::uuid,
      (p_assessment ->> 'time_limit_s')::integer,
      (p_assessment ->> 'max_attempts')::integer,
      coalesce((p_assessment ->> 'published')::boolean, false)
    )
    returning id, updated_at into v_id, v_version;
  else
    update public.assessments a set
      kind = v_kind,
      title = p_assessment ->> 'title',
      lesson_id = (p_assessment ->> 'lesson_id')::uuid,
      section_id = (p_assessment ->> 'section_id')::uuid,
      time_limit_s = (p_assessment ->> 'time_limit_s')::integer,
      max_attempts = (p_assessment ->> 'max_attempts')::integer,
      published = coalesce((p_assessment ->> 'published')::boolean, false)
    where a.id = p_id
      and (p_expected_updated_at is null or a.updated_at = p_expected_updated_at)
    returning a.id, a.updated_at into v_id, v_version;
    if v_id is null then
      if p_expected_updated_at is not null
        and exists (select 1 from public.assessments a where a.id = p_id) then
        raise exception 'assessment changed since it was loaded' using errcode = 'IG002';
      end if;
      raise exception 'assessment not found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.assessment_questions aq
  where aq.assessment_id = v_id
    and aq.question_id not in (
      select (item ->> 'question_id')::uuid from jsonb_array_elements(p_questions) item
    );

  insert into public.assessment_questions (assessment_id, question_id, position, marks, slot)
  select v_id, (t.item ->> 'question_id')::uuid, (t.ord - 1)::integer, (t.item ->> 'marks')::integer,
    case when t.item ? 'slot' then (t.item ->> 'slot')::integer else kept.slot end
  from jsonb_array_elements(p_questions) with ordinality as t(item, ord)
  left join public.assessment_questions kept
    on kept.assessment_id = v_id and kept.question_id = (t.item ->> 'question_id')::uuid
  on conflict (assessment_id, question_id) do update set
    position = excluded.position,
    marks = excluded.marks,
    slot = excluded.slot;

  if exists (
    select 1 from public.assessment_questions aq
    where aq.assessment_id = v_id and aq.slot is not null
    group by aq.slot
    having count(distinct aq.marks) > 1
  ) then
    raise exception 'the alternatives of a slot carry different marks' using errcode = '23514';
  end if;

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;


ALTER FUNCTION "public"."save_assessment"("p_assessment" "jsonb", "p_questions" "jsonb", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_email_code"("p_address" "text", "p_code_hash" "text", "p_expires_at" timestamp with time zone) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_saved boolean;
begin
  -- A row matters while its code lives, its lock lasts or its count is not forgotten (24 hours).
  delete from public.email_codes c where c.updated_at < now() - interval '2 days';

  insert into public.email_codes as c (address_hash, code_hash, expires_at)
  values (p_address, p_code_hash, p_expires_at)
  on conflict (address_hash) do update
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at, updated_at = now(),
        wrong_tries = case when c.spent_hash is null then c.wrong_tries else 0 end,
        last_wrong_at = case when c.spent_hash is null then c.last_wrong_at end,
        spent_hash = null
    where c.locked_until is null or c.locked_until <= now()
  returning true into v_saved;
  return coalesce(v_saved, false);
end;
$$;


ALTER FUNCTION "public"."save_email_code"("p_address" "text", "p_code_hash" "text", "p_expires_at" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_exam_draft"("p_attempt" "uuid", "p_answers" "jsonb", "p_at" timestamp with time zone) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform 1 from public.attempts a
  join public.assessments s on s.id = a.assessment_id and s.kind = 'exam'
  where a.id = p_attempt and a.status = 'in_progress'
  for update of a;
  if not found then
    return false;
  end if;
  insert into public.exam_drafts as d (attempt_id, answers, saved_at)
  values (p_attempt, p_answers, p_at)
  on conflict (attempt_id) do update set answers = excluded.answers, saved_at = excluded.saved_at;
  return true;
end;
$$;


ALTER FUNCTION "public"."save_exam_draft"("p_attempt" "uuid", "p_answers" "jsonb", "p_at" timestamp with time zone) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."save_exam_draft"("p_attempt" "uuid", "p_answers" "jsonb", "p_at" timestamp with time zone) IS 'Keeps the answers of an open exam; false when the attempt is closed or no exam (docs/adr/0204). Service role only.';



CREATE OR REPLACE FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_kid uuid := public.assert_strong_user();
  v_lesson uuid;
  v_was_finished boolean;
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid has lab progress' using errcode = '42501';
  end if;
  if p_slug is null or char_length(p_slug) > 80 or p_done is null or p_total is null
    or p_total not between 1 and 500 or p_done not between 0 and p_total
    or (p_tasks is not null and (char_length(p_tasks) <> p_total or p_tasks !~ '^[01]+$'
      or char_length(replace(p_tasks, '0', '')) <> p_done)) then
    raise exception 'not the progress of a lab' using errcode = '22023';
  end if;
  if not public.check_rate_limit('lab-progress:' || v_kid::text, 120, 60) then
    raise exception 'too many calls' using errcode = '54000';
  end if;
  -- The labs of the chapter lab and of recap items: the lesson is published, complete or not.
  select l.id into v_lesson
  from public.lessons l join public.v_lesson_state v on v.lesson_id = l.id
  where l.lab_slug = p_slug and v.published and v.in_use
  order by l.id limit 1;
  if v_lesson is null then
    raise exception 'no such lab' using errcode = 'P0002';
  end if;
  select p.finished_at is not null into v_was_finished
  from public.lab_progress p where p.kid_id = v_kid and p.lesson_id = v_lesson for update;
  insert into public.lab_progress as p (kid_id, lesson_id, done, total, tasks, finished_at)
  values (v_kid, v_lesson, p_done, p_total, p_tasks, case when p_done = p_total then now() end)
  on conflict (kid_id, lesson_id) do update set
    -- A lab that was changed since has other questions: what was done before says nothing of them.
    done = case when p.total = excluded.total then greatest(p.done, excluded.done) else excluded.done end,
    total = excluded.total,
    tasks = excluded.tasks,
    finished_at = coalesce(p.finished_at, excluded.finished_at),
    updated_at = now();
  if p_done = p_total and not coalesce(v_was_finished, false) then
    perform public.award_points(v_kid, 'lab', v_lesson::text, 10);
  end if;
end;
$_$;


ALTER FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text") IS 'Keeps what the signed-in kid finished in a lab, and pays 10 points once when all of it is done (docs/adr/0199).';



CREATE OR REPLACE FUNCTION "public"."save_pack_assessments"("p_lesson" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") RETURNS "void"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_kind text;
  v_assessment jsonb;
  v_existing public.assessments;
  v_items jsonb;
begin
  foreach v_kind in array array['quiz', 'exam'] loop
    v_items := public.pack_assessment_items(p_pack, v_kind, p_refs);
    delete from public.assessment_questions aq
    using public.assessments a
    where aq.assessment_id = a.id and a.lesson_id = p_lesson and a.kind = v_kind::public.assessment_kind
      and aq.question_id not in (
        select (i ->> 'question_id')::uuid from jsonb_array_elements(v_items) i
        where i ->> 'question_id' is not null
      );
  end loop;

  foreach v_kind in array array['quiz', 'exam'] loop
    v_assessment := p_pack -> v_kind;
    select a.* into v_existing from public.assessments a
    where a.lesson_id = p_lesson and a.kind = v_kind::public.assessment_kind
    order by a.created_at limit 1;
    if v_assessment is null or jsonb_typeof(v_assessment) = 'null' then
      if v_existing.id is not null then
        update public.assessments set published = false where id = v_existing.id;
      end if;
      continue;
    end if;
    perform public.save_assessment(
      jsonb_build_object(
        'kind', v_kind,
        'title', v_assessment ->> 'title',
        'lesson_id', p_lesson,
        'time_limit_s', case when v_kind = 'exam'
          then coalesce(v_assessment -> 'time_limit_s', to_jsonb(v_existing.time_limit_s)) end,
        'max_attempts', case when v_kind = 'exam'
          then coalesce(v_assessment -> 'max_attempts', to_jsonb(v_existing.max_attempts)) end,
        -- An existing quiz or exam keeps its flag (staff may have hidden it). A new one is live
        -- when its lesson already is: a coming-soon lesson filled later (adr 0117) shows it.
        'published', case when v_existing.id is not null then v_existing.published
          else coalesce((select l.status = 'published' from public.lessons l where l.id = p_lesson), false) end
      ),
      public.pack_assessment_items(p_pack, v_kind, p_refs),
      v_existing.id
    );
  end loop;
end;
$$;


ALTER FUNCTION "public"."save_pack_assessments"("p_lesson" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_pack_questions"("p_pack" "jsonb", "p_refs" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_refs jsonb := '{}'::jsonb;
  v_question jsonb;
  v_known uuid;
  v_qid uuid;
begin
  for v_question in select value from jsonb_array_elements(p_pack -> 'questions') loop
    v_known := (coalesce(p_refs, '{}'::jsonb) ->> (v_question ->> 'ref'))::uuid;
    if v_known is not null and not exists (select 1 from public.questions q where q.id = v_known) then
      v_known := null;
    end if;
    v_qid := (public.save_question(
      '{"figure": null}'::jsonb || (v_question - 'answer_key' - 'solution_md' - 'ref' - 'image_path'),
      v_question -> 'answer_key',
      v_question ->> 'solution_md',
      v_known
    ) ->> 'id')::uuid;
    v_refs := v_refs || jsonb_build_object(v_question ->> 'ref', v_qid);
  end loop;
  return v_refs;
end;
$$;


ALTER FUNCTION "public"."save_pack_questions"("p_pack" "jsonb", "p_refs" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_question"("p_question" "jsonb", "p_answer_key" "jsonb", "p_solution_md" "text", "p_id" "uuid" DEFAULT NULL::"uuid", "p_expected_updated_at" timestamp with time zone DEFAULT NULL::timestamp with time zone) RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_id uuid;
  v_version timestamptz;
  v_figures boolean := p_question ? 'figure';
  v_options jsonb;
begin
  if p_id is null then
    insert into public.questions (type, stem_md, options, marks, calculator, tags, image_path, figure)
    values (
      (p_question ->> 'type')::public.question_type,
      p_question ->> 'stem_md',
      nullif(p_question -> 'options', 'null'::jsonb),
      (p_question ->> 'marks')::integer,
      (p_question ->> 'calculator')::boolean,
      coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      p_question ->> 'image_path',
      nullif(p_question -> 'figure', 'null'::jsonb)
    )
    returning id, updated_at into v_id, v_version;
  else
    select q.options into v_options from public.questions q where q.id = p_id for update;
    update public.questions q set
      type = (p_question ->> 'type')::public.question_type,
      stem_md = p_question ->> 'stem_md',
      options = nullif(p_question -> 'options', 'null'::jsonb),
      marks = (p_question ->> 'marks')::integer,
      calculator = (p_question ->> 'calculator')::boolean,
      tags = coalesce(array(select jsonb_array_elements_text(p_question -> 'tags')), '{}'),
      image_path = p_question ->> 'image_path',
      figure = case when v_figures then nullif(p_question -> 'figure', 'null'::jsonb) else q.figure end
    where q.id = p_id
      and (p_expected_updated_at is null or q.updated_at = p_expected_updated_at)
    returning q.id, q.updated_at into v_id, v_version;
    if v_id is null then
      if p_expected_updated_at is not null
        and exists (select 1 from public.questions q where q.id = p_id) then
        raise exception 'question changed since it was loaded' using errcode = 'IG002';
      end if;
      raise exception 'question not found' using errcode = 'P0002';
    end if;
    if not v_figures and exists (
      select 1 from public.question_keys k join public.questions q on q.id = k.question_id
      where k.question_id = p_id
        and (q.figure is not null or k.solution_figure is not null)
        and (
          k.answer_key is distinct from p_answer_key
          or (select o ->> 'text_md' from jsonb_array_elements(v_options) o where o ->> 'id' = p_answer_key ->> 'correct')
            is distinct from
            (select o ->> 'text_md' from jsonb_array_elements(q.options) o where o ->> 'id' = p_answer_key ->> 'correct')
        )
    ) then
      raise exception 'the question has a figure that belongs to its answer' using errcode = 'IG005';
    end if;
  end if;

  insert into public.question_keys as k (question_id, answer_key, solution_md, figure_source, solution_figure)
  values (
    v_id,
    p_answer_key,
    coalesce(p_solution_md, ''),
    nullif(p_question -> 'figure_source', 'null'::jsonb),
    nullif(p_question -> 'solution_figure', 'null'::jsonb)
  )
  on conflict (question_id) do update set
    answer_key = excluded.answer_key,
    solution_md = excluded.solution_md,
    figure_source = case when v_figures then excluded.figure_source else k.figure_source end,
    solution_figure = case when v_figures then excluded.solution_figure else k.solution_figure end;

  return jsonb_build_object('id', v_id, 'updated_at', v_version);
end;
$$;


ALTER FUNCTION "public"."save_question"("p_question" "jsonb", "p_answer_key" "jsonb", "p_solution_md" "text", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."save_watch"("p_kid" "uuid", "p_lesson" "uuid", "p_ranges" "jsonb", "p_position_s" integer, "p_rate" numeric, "p_slack_s" integer) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_status public.video_status;
  v_duration integer;
  v_incoming int4multirange;
  v_room integer;
  v_piece int4range;
  v_end integer;
  v_kept int4multirange := '{}';
  v_covered integer;
  r public.lesson_progress;
begin
  if jsonb_typeof(p_ranges) is distinct from 'array' or jsonb_array_length(p_ranges) > 500 then
    raise exception 'p_ranges must be an array of at most 500 ranges' using errcode = '22023';
  end if;
  if not public.can_access_lesson(p_kid, p_lesson) then
    return jsonb_build_object('outcome', 'forbidden');
  end if;
  select v.status, ceil(coalesce(v.duration_s, 0))::integer into v_status, v_duration
  from public.lesson_videos v where v.lesson_id = p_lesson;
  if v_status is distinct from 'ready' or v_duration <= 0 then
    return jsonb_build_object('outcome', 'no_video');
  end if;

  select coalesce(
    range_agg(int4range(least((e ->> 0)::integer, v_duration), least((e ->> 1)::integer, v_duration))),
    '{}'::int4multirange
  ) into v_incoming
  from jsonb_array_elements(p_ranges) e;

  insert into public.lesson_progress (kid_id, lesson_id) values (p_kid, p_lesson)
  on conflict (kid_id, lesson_id) do nothing;
  select * into r from public.lesson_progress lp
  where lp.kid_id = p_kid and lp.lesson_id = p_lesson
  for update;

  -- New coverage may grow at most as fast as the video can play since the row last changed, plus
  -- slack. playback-token opens a kid's row with the first playable token (docs/adr/0110), so a
  -- first save counts from then; a row made here, just now, has no elapsed time.
  v_room := p_slack_s
    + ceil(greatest(0, extract(epoch from (now() - r.updated_at))) * p_rate)::integer;
  for v_piece in select x from unnest(v_incoming - r.watched_ranges) as x order by lower(x) loop
    exit when v_room <= 0;
    v_end := least(upper(v_piece), lower(v_piece) + v_room);
    v_kept := v_kept + int4multirange(int4range(lower(v_piece), v_end));
    v_room := v_room - (v_end - lower(v_piece));
  end loop;

  r.watched_ranges := r.watched_ranges + v_kept;
  select coalesce(sum(upper(x) - lower(x)), 0)::integer into v_covered
  from unnest(r.watched_ranges * int4multirange(int4range(0, v_duration))) as x;

  update public.lesson_progress lp set
    watched_ranges = r.watched_ranges,
    watched_s = greatest(lp.watched_s, v_covered),
    watched_pct = greatest(lp.watched_pct, least(100, floor(10000.0 * v_covered / v_duration) / 100)),
    last_position_s = least(greatest(p_position_s, 0), v_duration)
  where lp.kid_id = p_kid and lp.lesson_id = p_lesson
  returning lp.* into r;

  return jsonb_build_object('outcome', 'ok', 'progress', to_jsonb(r) - 'watched_ranges');
end;
$$;


ALTER FUNCTION "public"."save_watch"("p_kid" "uuid", "p_lesson" "uuid", "p_ranges" "jsonb", "p_position_s" integer, "p_rate" numeric, "p_slack_s" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."score_attempt"("p_attempt" "uuid", "p_close" "public"."attempt_status" DEFAULT NULL::"public"."attempt_status", "p_at" timestamp with time zone DEFAULT NULL::timestamp with time zone, "p_void" "uuid"[] DEFAULT NULL::"uuid"[]) RETURNS "public"."attempts"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  r public.attempts;
  v_void uuid[] := coalesce(p_void, '{}');
  v_max numeric;
  v_score numeric;
begin
  if p_close = 'in_progress' then
    raise exception 'p_close must be submitted or expired' using errcode = '22023';
  end if;
  select * into r from public.attempts a where a.id = p_attempt for update;
  if not found or r.status <> 'in_progress' then
    return r;
  end if;
  if r.question_ids is null then
    v_max := r.max_score;
    select coalesce(sum(aa.marks_awarded), 0) into v_score
    from public.attempt_answers aa where aa.attempt_id = p_attempt;
  else
    select coalesce(sum(aq.marks), 0) into v_max
    from public.assessment_questions aq
    where aq.assessment_id = r.assessment_id
      and not (aq.question_id = any(v_void))
      and (
        aq.question_id = any(r.question_ids)
        or exists (
          select 1 from public.attempt_answers aa
          where aa.attempt_id = p_attempt and aa.question_id = aq.question_id
        )
      );
    select coalesce(sum(case when aa.marks_awarded > 0 then aq.marks else 0 end), 0) into v_score
    from public.attempt_answers aa
    join public.assessment_questions aq
      on aq.assessment_id = r.assessment_id and aq.question_id = aa.question_id
    where aa.attempt_id = p_attempt and not (aa.question_id = any(v_void));
  end if;
  update public.attempts a
  set
    max_score = v_max,
    score = least(v_score, coalesce(v_max, 'infinity'::numeric)),
    status = coalesce(p_close, a.status),
    submitted_at = case when p_close is null then a.submitted_at else p_at end
  where a.id = p_attempt
  returning * into r;
  return r;
end;
$$;


ALTER FUNCTION "public"."score_attempt"("p_attempt" "uuid", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."second_step_locked"("p_user" "uuid", "p_method" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.rate_limits r
    where r.key = 'auth-lock:step-' || p_method || ':' || p_user::text
      and r.window_start > now() - interval '10 minutes'
  )
$$;


ALTER FUNCTION "public"."second_step_locked"("p_user" "uuid", "p_method" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."second_step_try"("p_user" "uuid", "p_method" "text", "p_valid" boolean) RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if p_method not in ('whatsapp', 'totp') then
    raise exception 'unknown method' using errcode = '22023';
  end if;
  if not public.auth_lock_check('step-' || p_method, p_user, p_valid, 5, 600) then
    return 'locked';
  end if;
  if p_valid then
    return 'ok';
  end if;
  if public.second_step_locked(p_user, p_method) then
    return 'locked';
  end if;
  return 'wrong';
end;
$$;


ALTER FUNCTION "public"."second_step_try"("p_user" "uuid", "p_method" "text", "p_valid" boolean) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."section_exam_is_live"("p_section" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return public.section_is_published(p_section)
    and (not public.complete_lessons_only()
      or exists (select 1 from public.sections s where s.id = p_section and s.exams_only)
      or coalesce((
        select bool_and(public.lesson_is_complete(x.id))
        from public.section_lesson_ids(p_section) as x(id)
        where (select l.kind from public.lessons l where l.id = x.id) <> 'recap'
          and public.lesson_is_published(x.id)
      ), false));
end;
$$;


ALTER FUNCTION "public"."section_exam_is_live"("p_section" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."section_exam_is_live"("p_section" "uuid") IS 'Whether kids and parents may see the unit''s exam: every published lesson of the unit is complete while complete_lessons_only() (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."section_is_free"("p_section" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(bool_and(l.is_free), false)
  from public.lessons l
  join public.v_completable_lessons c on c.lesson_id = l.id
  where l.withdrawn_on is null and (l.section_id = p_section
    or exists (select 1 from public.lesson_placements lp where lp.lesson_id = l.id and lp.section_id = p_section))
$$;


ALTER FUNCTION "public"."section_is_free"("p_section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."section_is_live"("section" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return public.section_is_published(section)
    and (not public.complete_lessons_only()
      or exists (select 1 from public.section_lesson_ids(section) as x(id) where public.lesson_is_live(x.id))
      or section = any (public.listed_section_ids())
      or section = any (public.exam_only_section_ids()));
end;
$$;


ALTER FUNCTION "public"."section_is_live"("section" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."section_is_live"("section" "uuid") IS 'Whether kids and parents may see the unit: published in a published subject, with a live lesson (adr 0137) or a one-topic lesson that is coming soon (adr 0182) while complete_lessons_only().';



CREATE OR REPLACE FUNCTION "public"."section_is_published"("p_section" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  return exists (
    select 1
    from public.sections s
    join public.subjects su on su.id = s.subject_id
    where s.id = p_section and s.published and su.published
  );
end;
$$;


ALTER FUNCTION "public"."section_is_published"("p_section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."section_lesson_ids"("p_section" "uuid") RETURNS SETOF "uuid"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER ROWS 20
    SET "search_path" TO ''
    AS $$
begin
  return query
    select l.id from public.lessons l where l.section_id = p_section
    union
    select lp.lesson_id from public.lesson_placements lp where lp.section_id = p_section;
end;
$$;


ALTER FUNCTION "public"."section_lesson_ids"("p_section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."section_open_to"("user" "uuid", "section" "uuid", "shown" boolean) RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.profiles p
    where p.id = section_open_to."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          section_open_to.shown
          and public.year_allows_section(section_open_to."user", section_open_to.section)
          and (public.content_open_for(section_open_to."user")
            or public.section_is_free(section_open_to.section))
        )
      )
  )
  and exists (select 1 from public.sections s where s.id = section_open_to.section)
$$;


ALTER FUNCTION "public"."section_open_to"("user" "uuid", "section" "uuid", "shown" boolean) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."session_proved_email"("p_user" "uuid", "p_session" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1
    from auth.sessions s
    join auth.mfa_amr_claims a on a.session_id = s.id
    where s.id = p_session and s.user_id = p_user
      and a.authentication_method = 'otp'
      and s.created_at > now() - interval '1 hour'
  )
$$;


ALTER FUNCTION "public"."session_proved_email"("p_user" "uuid", "p_session" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."session_strength"("p_user" "uuid", "p_session" "uuid") RETURNS "text"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select case
    when p.role is null then null
    when not exists (
      select 1 from auth.sessions s
      where s.id = p_session and s.user_id = p_user
        and (s.not_after is null or s.not_after > now())
    ) then null
    when exists (
      select 1 from public.panel_sessions ps
      where ps.session_id = p_session and ps.seen_at <= now() - public.panel_idle_limit()
    ) then null
    when p.role = 'kid' then
      case when exists (
        select 1 from public.kid_sessions ks where ks.kid_id = p_user and ks.session_id = p_session
      ) then 'strong' else 'weak' end
    when p.role = 'parent' then
      case when exists (
        select 1 from public.parent_sessions ps where ps.parent_id = p_user and ps.session_id = p_session
      ) and public.parent_session_proven(p_user, p_session) then 'strong' else 'weak' end
    else
      case when exists (
        select 1 from public.verified_sessions v where v.session_id = p_session and v.user_id = p_user
      ) then 'strong' else 'weak' end
  end
  from (
    select (select pr.role from public.profiles pr where pr.id = p_user and pr.deactivated_at is null) as role
  ) p
$$;


ALTER FUNCTION "public"."session_strength"("p_user" "uuid", "p_session" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."session_strength"("p_user" "uuid", "p_session" "uuid") IS 'null: no live session of an active user (signed out, revoked, past its time box, or a panel session idle past panel_idle_limit()); strong: a registered kid session, a parent''s one proven session (docs/adr/0132) or a verified staff session; else weak.';



CREATE OR REPLACE FUNCTION "public"."set_consent_hash"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  select t.text_sha256 into new.text_sha256 from public.consent_texts t
  where t.version = new.text_version;
  if not found then
    raise exception 'unknown consent version' using errcode = '23503';
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."set_consent_hash"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_ever_published"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if tg_op = 'UPDATE' then
    new.ever_published := new.published or old.ever_published;
  else
    new.ever_published := new.published;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."set_ever_published"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_exam_defaults"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."set_exam_defaults"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") IS 'A kid sets the date and the book of their school exam; two nulls take it away (docs/adr/0174).';



CREATE OR REPLACE FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_title text := btrim(p_title);
begin
  perform public.assert_parent_of(p_kid);
  if v_title is null or char_length(v_title) not between 1 and 60 or p_points is null
    or p_points not between 50 and 20000 or p_points <= public.points_left(p_kid) then
    raise exception 'not a gift' using errcode = '22023';
  end if;
  if exists (select 1 from public.gifts g where g.kid_id = p_kid and g.given_at is null
    and g.reached_at is not null and g.streak_days is null) then
    raise exception 'the kid has reached this gift' using errcode = '22023';
  end if;
  insert into public.gifts as g (kid_id, title, points) values (p_kid, v_title, p_points)
  on conflict (kid_id) where given_at is null and streak_days is null
  do update set title = excluded.title, points = excluded.points;
end;
$$;


ALTER FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) IS 'A parent promises their kid a gift for points, or changes it until it is reached (docs/adr/0171).';



CREATE OR REPLACE FUNCTION "public"."set_lesson_published_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    new.published_at := coalesce(new.published_at, now());
  elsif new.status = 'draft' then
    new.published_at := null;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."set_lesson_published_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_notification_prefs"("p_push" boolean DEFAULT NULL::boolean, "p_weekly_email" boolean DEFAULT NULL::boolean) RETURNS TABLE("push" boolean, "weekly_email" boolean)
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
begin
  insert into public.notification_prefs as np (user_id, push, weekly_email)
  values (v_user, coalesce(p_push, true), coalesce(p_weekly_email, true))
  on conflict (user_id) do update
    set push = coalesce(p_push, np.push), weekly_email = coalesce(p_weekly_email, np.weekly_email);
  return query select np.push, np.weekly_email from public.notification_prefs np where np.user_id = v_user;
end;
$$;


ALTER FUNCTION "public"."set_notification_prefs"("p_push" boolean, "p_weekly_email" boolean) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_recap_covers"("p_recap" "uuid", "p_lessons" "uuid"[]) RETURNS integer
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  delete from public.lesson_recap_covers c
  where c.recap_id = p_recap and c.lesson_id <> all (coalesce(p_lessons, '{}'));
  insert into public.lesson_recap_covers (recap_id, lesson_id)
  select p_recap, l from unnest(coalesce(p_lessons, '{}')) l
  on conflict do nothing;
  return (select count(*)::integer from public.lesson_recap_covers c where c.recap_id = p_recap);
end;
$$;


ALTER FUNCTION "public"."set_recap_covers"("p_recap" "uuid", "p_lessons" "uuid"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_title text := btrim(p_title);
  v_today date := (now() at time zone public.study_zone())::date;
begin
  perform public.assert_parent_of(p_kid);
  if v_title is null or char_length(v_title) not between 1 and 60 or p_days is null
    or p_days not between 3 and 365
    or p_days <= greatest(public.streak_with_today(p_kid), public.streak_to(p_kid, v_today - 1)) then
    raise exception 'not a gift' using errcode = '22023';
  end if;
  if exists (select 1 from public.gifts g where g.kid_id = p_kid and g.given_at is null
    and g.reached_at is not null and g.streak_days is not null) then
    raise exception 'the kid has reached this gift' using errcode = '22023';
  end if;
  insert into public.gifts as g (kid_id, title, streak_days) values (p_kid, v_title, p_days)
  on conflict (kid_id) where given_at is null and streak_days is not null
  do update set title = excluded.title, streak_days = excluded.streak_days;
end;
$$;


ALTER FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) IS 'A parent promises their kid a gift for a streak, or changes it until it is reached (docs/adr/0181).';



CREATE OR REPLACE FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.assert_strong_user();
  if p_kid is null or not (public.is_parent_of(p_kid) or public.is_admin()) then
    raise exception 'not allowed to change this kid''s reminder' using errcode = '42501';
  end if;
  if p_days is null or p_minute is null or cardinality(p_days) > 7
    or exists (select 1 from unnest(p_days) d where d is null or d not between 0 and 6)
    or p_minute not between 420 and 1260 or p_minute % 30 <> 0 then
    raise exception 'not a reminder' using errcode = '22023';
  end if;
  insert into public.study_plans as sp (kid_id, reminder_days, reminder_minute)
  values (p_kid, (select coalesce(array_agg(distinct d::smallint order by d::smallint), '{}') from unnest(p_days) d), p_minute)
  on conflict (kid_id) do update
    set reminder_days = excluded.reminder_days, reminder_minute = excluded.reminder_minute, updated_at = now();
end;
$$;


ALTER FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) IS 'A parent chooses when their kid is reminded to study; no day turns it off (docs/adr/0164).';



CREATE OR REPLACE FUNCTION "public"."set_unit_test_lessons"("p_unit_key" "text", "p_lessons" "jsonb") RETURNS "void"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_known public.content_unit_tests;
begin
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key;
  if v_known.unit_key is null then
    raise exception 'not a unit test' using errcode = 'P0002';
  end if;
  delete from public.question_lessons q
  where q.question_id in (select r.value::uuid from jsonb_each_text(v_known.question_refs) r)
    or q.question_id in (
      select aq.question_id from public.assessment_questions aq where aq.assessment_id = v_known.assessment_id);
  insert into public.question_lessons (question_id, lesson_id)
  select distinct on (t.question_id) t.question_id, t.lesson_id
  from (
    select (v_known.question_refs ->> l.key)::uuid as question_id, l.value::uuid as lesson_id
    from jsonb_each_text(p_lessons) l
    where v_known.question_refs ? l.key
    union all
    select aq.question_id, l.value::uuid
    from jsonb_each_text(p_lessons) l
    join public.assessment_questions aq
      on aq.assessment_id = v_known.assessment_id and aq.question_id::text = l.key
  ) t
  order by t.question_id;
end;
$$;


ALTER FUNCTION "public"."set_unit_test_lessons"("p_unit_key" "text", "p_lessons" "jsonb") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_unit_test_lessons"("p_unit_key" "text", "p_lessons" "jsonb") IS 'The lesson of each question of a unit test: an own question by its ref, a question of a lesson by its id. Replaces what was recorded (docs/adr/0183, 0192).';



CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  new.updated_at := now();
  return new;
end;
$$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_weekly_goal"("p_goal" integer) RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_kid uuid := public.assert_strong_user();
begin
  if public.current_app_role() is distinct from 'kid' then
    raise exception 'only a kid sets their own goal' using errcode = '42501';
  end if;
  if p_goal is null or p_goal not between 1 and 14 then
    raise exception 'a goal is 1 to 14 lessons' using errcode = '22023';
  end if;
  insert into public.study_plans as sp (kid_id, weekly_goal) values (v_kid, p_goal)
  on conflict (kid_id) do update set weekly_goal = excluded.weekly_goal, updated_at = now();
  return p_goal;
end;
$$;


ALTER FUNCTION "public"."set_weekly_goal"("p_goal" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."set_weekly_goal"("p_goal" integer) IS 'A kid sets how many lessons they want to finish in a week (docs/adr/0163).';



CREATE OR REPLACE FUNCTION "public"."setting_int"("p_key" "text", "p_default" integer, "p_min" integer, "p_max" integer) RETURNS integer
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select least(p_max, greatest(p_min, coalesce(
    (select case when jsonb_typeof(s.value) = 'number' then floor((s.value #>> '{}')::numeric)::integer end
     from public.app_settings s where s.key = p_key),
    p_default
  )))
$$;


ALTER FUNCTION "public"."setting_int"("p_key" "text", "p_default" integer, "p_min" integer, "p_max" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."storage_cleanup_batch"("p_limit" integer DEFAULT 100) RETURNS TABLE("bucket" "text", "path" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  delete from public.storage_deletions d
  where public.storage_path_in_use(d.bucket, d.path)
     or not exists (select 1 from storage.objects o where o.bucket_id = d.bucket and o.name = d.path);
  return query
    select o.bucket_id::text, o.name::text
    from storage.objects o
    left join public.storage_deletions d on d.bucket = o.bucket_id and d.path = o.name
    where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
      and (o.created_at < now() - interval '1 day' or d.path is not null)
      and not public.storage_path_in_use(o.bucket_id, o.name)
    order by d.failed_at nulls first, o.created_at
    limit least(greatest(coalesce(p_limit, 100), 1), 1000);
end;
$$;


ALTER FUNCTION "public"."storage_cleanup_batch"("p_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."storage_cleanup_done"("p_buckets" "text"[], "p_paths" "text"[]) RETURNS integer
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with gone as (
    delete from public.storage_deletions d
    using unnest(p_buckets, p_paths) as f (bucket, path)
    where d.bucket = f.bucket and d.path = f.path
    returning 1
  )
  select count(*)::integer from gone
$$;


ALTER FUNCTION "public"."storage_cleanup_done"("p_buckets" "text"[], "p_paths" "text"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."storage_cleanup_failed"("p_buckets" "text"[], "p_paths" "text"[]) RETURNS integer
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with failed as (
    insert into public.storage_deletions (bucket, path, failed_at)
    select f.bucket, f.path, clock_timestamp() from unnest(p_buckets, p_paths) as f (bucket, path)
    where char_length(f.path) between 1 and 400
    on conflict (bucket, path) do update set failed_at = excluded.failed_at
    returning 1
  )
  select count(*)::integer from failed
$$;


ALTER FUNCTION "public"."storage_cleanup_failed"("p_buckets" "text"[], "p_paths" "text"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."storage_path_in_use"("p_bucket" "text", "p_path" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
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
$_$;


ALTER FUNCTION "public"."storage_path_in_use"("p_bucket" "text", "p_path" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."streak_to"("p_kid" "uuid", "p_last" "date") RETURNS integer
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_days date[] := array(select d.day from public.study_days_of(p_kid, public.study_zone()) d);
  v_first date := (select min(d) from unnest(v_days) d);
  v_missed integer := 0;
  v_count integer := 0;
begin
  if v_first is null then return 0; end if;
  for i in 0 .. p_last - v_first loop
    -- Read backwards, a week starts with its Saturday.
    if extract(dow from p_last - i) = 6 then v_missed := 0; end if;
    if (p_last - i) = any (v_days) then
      v_count := v_count + 1;
    else
      v_missed := v_missed + 1;
      exit when v_missed > 2;
    end if;
  end loop;
  return v_count;
end;
$$;


ALTER FUNCTION "public"."streak_to"("p_kid" "uuid", "p_last" "date") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."streak_to"("p_kid" "uuid", "p_last" "date") IS 'How many study days the run of a kid that ends on a day has (docs/adr/0170, 0181). Service role only.';



CREATE OR REPLACE FUNCTION "public"."streak_with_today"("p_kid" "uuid") RETURNS integer
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_today date := (now() at time zone public.study_zone())::date;
begin
  if not exists (select 1 from public.study_days_of(p_kid, public.study_zone()) d where d.day = v_today) then
    return 0;
  end if;
  return public.streak_to(p_kid, v_today);
end;
$$;


ALTER FUNCTION "public"."streak_with_today"("p_kid" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."streak_with_today"("p_kid" "uuid") IS 'How many study days the streak of a kid has with today, 0 before today is one (docs/adr/0179). Service role only.';



CREATE OR REPLACE FUNCTION "public"."strong_session"() RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  v_session text := coalesce(auth.jwt() ->> 'session_id', '');
begin
  if v_session !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return coalesce(public.session_strength((select auth.uid()), v_session::uuid) = 'strong', false);
end;
$_$;


ALTER FUNCTION "public"."strong_session"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."strong_session"() IS 'True for a live session that is in verified_sessions for staff, the one of parent_sessions and proven for a parent, or registered in kid_sessions for a kid. The aal claim is not used.';



CREATE OR REPLACE FUNCTION "public"."study_days_of"("p_kid" "uuid", "p_zone" "text") RETURNS TABLE("day" "date")
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_since timestamptz := now() - interval '400 days';
begin
  return query
    select (lp.completed_at at time zone p_zone)::date from public.lesson_progress lp
      where lp.kid_id = p_kid and lp.completed_at >= v_since
    union
    select (a.submitted_at at time zone p_zone)::date from public.attempts a
      where a.kid_id = p_kid and a.status = 'submitted' and a.score > 0 and a.submitted_at >= v_since
    union
    select (pa.answered_at at time zone p_zone)::date from public.practice_answers pa
      where pa.kid_id = p_kid and pa.is_correct and pa.answered_at >= v_since
      group by 1 having count(*) >= 3
    union
    select (max(d.answered_at) at time zone p_zone)::date from public.daily_questions d
      where d.kid_id = p_kid and d.day >= v_since::date
      group by d.day having bool_and(d.is_correct is not null)
    order by 1;
end;
$$;


ALTER FUNCTION "public"."study_days_of"("p_kid" "uuid", "p_zone" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."study_days_of"("p_kid" "uuid", "p_zone" "text") IS 'The days of the last 400 on which a kid studied (docs/adr/0170), for functions that have checked who asks. Service role only.';



CREATE OR REPLACE FUNCTION "public"."study_zone"() RETURNS "text"
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$ select 'Africa/Cairo' $$;


ALTER FUNCTION "public"."study_zone"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."sync_lesson_pack"("p_lesson_id" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_refs jsonb;
begin
  update public.lessons set
    title = p_pack -> 'lesson' ->> 'title',
    summary = coalesce(p_pack -> 'lesson' ->> 'summary', ''),
    notes_md = coalesce(p_pack -> 'lesson' ->> 'notes_md', ''),
    lab_slug = p_pack -> 'lesson' ->> 'lab_slug',
    kind = coalesce(p_pack -> 'lesson' ->> 'kind', 'lesson'),
    mistakes = coalesce(p_pack -> 'lesson' -> 'mistakes', '[]'::jsonb)
  where id = p_lesson_id;
  if not found then
    raise exception 'lesson not found' using errcode = 'P0002';
  end if;
  v_refs := public.save_pack_questions(p_pack, p_refs);
  perform public.save_pack_assessments(p_lesson_id, p_pack, v_refs);
  return v_refs;
end;
$$;


ALTER FUNCTION "public"."sync_lesson_pack"("p_lesson_id" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."sync_unit_test"("p_unit_key" "text", "p_section_id" "uuid", "p_test" "jsonb", "p_items" "jsonb", "p_test_hash" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  v_recorded uuid := (select u.assessment_id from public.content_unit_tests u where u.unit_key = p_unit_key);
  v_known public.content_unit_tests;
  v_refs jsonb;
  v_items jsonb;
  v_existing public.assessments;
  v_saved jsonb;
begin
  select a.* into v_existing from public.assessments a where a.id = v_recorded
  for update;
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key for update;
  if v_known.assessment_id is distinct from v_recorded then
    raise exception 'the unit test changed while it was imported' using errcode = '40001';
  end if;

  v_refs := public.save_pack_questions(
    jsonb_build_object('questions', coalesce(p_test -> 'questions', '[]'::jsonb)),
    coalesce(v_known.question_refs, '{}'::jsonb)
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', t.qid,
    'marks', coalesce((t.item ->> 'marks')::integer, (select q.marks from public.questions q where q.id = t.qid)),
    'slot', t.item -> 'slot'
  ) order by t.ord), '[]'::jsonb)
  into v_items
  from (
    select i.item, i.ord, coalesce(i.item ->> 'question_id', v_refs ->> (i.item ->> 'own_ref'))::uuid as qid
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
  ) t;
  if jsonb_array_length(v_items) = 0 or exists (
    select 1 from jsonb_array_elements(v_items) x
    where x ->> 'question_id' is null or x ->> 'marks' is null
      or not exists (select 1 from public.questions q where q.id = (x ->> 'question_id')::uuid)
  ) then
    raise exception 'a unit test item names no question' using errcode = '22023';
  end if;

  if v_existing.id is not null and (
    v_existing.kind <> 'exam' or v_existing.lesson_id is not null
    or v_existing.section_id is distinct from p_section_id
  ) then
    raise exception 'the recorded unit test is not an exam of this section' using errcode = '23514';
  end if;

  v_saved := public.save_assessment(
    jsonb_build_object(
      'kind', 'exam',
      'title', p_test ->> 'title',
      'section_id', p_section_id,
      'time_limit_s', coalesce(p_test -> 'time_limit_s', to_jsonb(v_existing.time_limit_s)),
      'max_attempts', coalesce(p_test -> 'max_attempts', to_jsonb(v_existing.max_attempts)),
      'published', coalesce(v_existing.published, false)
    ),
    v_items,
    v_existing.id
  );
  insert into public.content_unit_tests (unit_key, assessment_id, test_hash, question_refs)
  values (p_unit_key, (v_saved ->> 'id')::uuid, p_test_hash, v_refs)
  on conflict (unit_key) do update set
    assessment_id = excluded.assessment_id,
    test_hash = excluded.test_hash,
    question_refs = excluded.question_refs;
  return jsonb_build_object('assessment_id', v_saved ->> 'id', 'created', v_existing.id is null);
end;
$$;


ALTER FUNCTION "public"."sync_unit_test"("p_unit_key" "text", "p_section_id" "uuid", "p_test" "jsonb", "p_items" "jsonb", "p_test_hash" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."teachers_on"() RETURNS boolean
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(
    (select s.value = 'true'::jsonb from public.app_settings s where s.key = 'feature.teachers'), false)
$$;


ALTER FUNCTION "public"."teachers_on"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."teaches_class"("class" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(public.current_app_role() = 'teacher', false)
    and exists (select 1 from public.classes c where c.id = class and c.teacher_id = (select auth.uid()))
$$;


ALTER FUNCTION "public"."teaches_class"("class" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."teaches_kid"("kid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(public.current_app_role() = 'teacher', false)
    and exists (
      select 1
      from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where cm.kid_id = kid and c.teacher_id = (select auth.uid())
    )
$$;


ALTER FUNCTION "public"."teaches_kid"("kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."tell_parent_of_kid"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  perform public.raise_notification_event('kid_added', new.kid_id);
  return null;
end;
$$;


ALTER FUNCTION "public"."tell_parent_of_kid"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."try_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid" DEFAULT NULL::"uuid") RETURNS TABLE("result" "text", "just_locked" boolean, "locked_for_s" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_row public.email_codes%rowtype;
  v_wrong integer;
begin
  select * into v_row from public.email_codes c where c.address_hash = p_address for update;
  if not found then
    return query select 'expired', false, 0;
    return;
  end if;
  if v_row.locked_until > now() then
    return query select 'locked', false,
      ceil(extract(epoch from v_row.locked_until - now()))::integer;
    return;
  end if;
  if v_row.code_hash is null or v_row.expires_at <= now() then
    return query select 'expired', false, 0;
    return;
  end if;
  if v_row.code_hash = p_code_hash then
    update public.email_codes c
      set code_hash = null, spent_hash = v_row.code_hash, spent_by = p_try, locked_until = null,
          updated_at = now()
      where c.address_hash = p_address;
    return query select 'ok', false, 0;
    return;
  end if;
  v_wrong := 1 + case
    when v_row.last_wrong_at > now() - interval '24 hours' then v_row.wrong_tries else 0 end;
  if v_wrong >= 3 then
    update public.email_codes c
      set code_hash = null, expires_at = null, wrong_tries = 0, last_wrong_at = null,
          locked_until = now() + interval '15 minutes', updated_at = now()
      where c.address_hash = p_address;
    return query select 'locked', true, 900;
    return;
  end if;
  update public.email_codes c
    set wrong_tries = v_wrong, last_wrong_at = now(), updated_at = now()
    where c.address_hash = p_address;
  return query select 'wrong', false, 0;
end;
$$;


ALTER FUNCTION "public"."try_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."unread_notification_count"("p_kinds" "text"[] DEFAULT NULL::"text"[]) RETURNS integer
    LANGUAGE "plpgsql" STABLE
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."unread_notification_count"("p_kinds" "text"[]) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."unregister_push_token"("p_token" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_user uuid := auth.uid();
  v_count integer;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from public.push_tokens t where t.user_id = v_user and t.token = p_token;
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;


ALTER FUNCTION "public"."unregister_push_token"("p_token" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."use_kid_code"("p_code" "uuid", "p_kid" "uuid") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  with used as (
    update public.device_codes d
    set used_at = now()
    where d.id = p_code and d.kid_id = p_kid and d.used_at is null and d.expires_at > now()
      and exists (
        select 1
        from public.profiles k
        join public.profiles p on p.id = k.parent_id and public.may_have_kids(p.role) and p.deactivated_at is null
        where k.id = p_kid and k.role = 'kid' and k.deactivated_at is null
      )
    returning d.id
  )
  select exists (select 1 from used);
$$;


ALTER FUNCTION "public"."use_kid_code"("p_code" "uuid", "p_kid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."use_totp_step"("p_user" "uuid", "p_step" bigint) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_count integer;
begin
  update public.totp_steps t
  set last_step = p_step, updated_at = now()
  where t.user_id = p_user and t.confirmed_at is not null
    and (t.last_step is null or t.last_step < p_step);
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;


ALTER FUNCTION "public"."use_totp_step"("p_user" "uuid", "p_step" bigint) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."video_upload_waits"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1 from public.lesson_videos v
    where v.upload_started_at < now() - interval '75 minutes'
      and ((v.status = 'uploading' and v.mux_upload_id is not null)
        or (v.next_status = 'uploading' and v.next_upload_id is not null))
  )
$$;


ALTER FUNCTION "public"."video_upload_waits"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."visible_kid_ids"() RETURNS "uuid"[]
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."visible_kid_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."visible_kid_ids"() IS 'The kids can_see_kid() allows the caller, as one set for policies that test it once per statement; empty for admins and for a session that is not strong (adr 0111).';



CREATE OR REPLACE FUNCTION "public"."web_billing_apply"("p_provider" "text", "p_event_id" "text", "p_environment" "text", "p_txn" "jsonb") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_status text := p_txn ->> 'status';
  v_intent uuid := (p_txn ->> 'merchant_ref')::uuid;
  v_parent uuid;
  v_result text;
begin
  if p_provider not in ('paymob', 'mock') or p_environment not in ('production', 'sandbox')
     or coalesce(v_status, '') not in ('succeeded', 'failed', 'refunded')
     or p_txn ->> 'ref' is null or (p_txn ->> 'occurred_at')::timestamptz is null
     or coalesce((p_txn ->> 'amount_cents')::integer, 0) <= 0 then
    raise exception 'not a web payment transaction' using errcode = '22023';
  end if;
  insert into public.billing_events (provider, event_id, kind)
  values (p_provider, p_event_id, 'web.' || v_status)
  on conflict do nothing;
  if not found then
    return 'duplicate';
  end if;

  if v_intent is not null then
    select i.parent_id into v_parent from public.billing_intents i
    where i.id = v_intent and i.provider = p_provider;
  else
    select s.parent_id into v_parent from public.subscriptions s
    where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref';
  end if;

  if v_parent is null then
    v_result := 'unknown';
  elsif p_txn ->> 'environment' is distinct from p_environment then
    v_result := 'ignored';
  else
    -- The family lock that create-kid and recompute_family_access() take: one change at a time.
    perform 1 from public.profiles p where p.id = v_parent for update;
    if v_status = 'refunded' then
      v_result := public.web_billing_refunded(p_provider, v_parent, p_txn);
    elsif exists (select 1 from public.billing_payments b
                  where b.provider = p_provider and b.provider_txn_ref = p_txn ->> 'ref') then
      v_result := 'duplicate';
    elsif v_status = 'failed' then
      v_result := public.web_billing_failed(p_provider, p_txn);
    elsif v_intent is not null then
      v_result := public.web_billing_paid_intent(p_provider, p_environment, p_txn);
    else
      v_result := public.web_billing_renewed(p_provider, p_txn);
    end if;
    if v_result = 'applied' then
      perform public.recompute_family_access(v_parent);
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'billing.web_event', 'billing_events', p_event_id, jsonb_build_object(
    'provider', p_provider, 'status', v_status, 'result', v_result, 'txn', p_txn ->> 'ref',
    'amount_cents', (p_txn ->> 'amount_cents')::integer, 'currency', p_txn ->> 'currency',
    'parent_id', v_parent));
  return v_result;
end;
$$;


ALTER FUNCTION "public"."web_billing_apply"("p_provider" "text", "p_event_id" "text", "p_environment" "text", "p_txn" "jsonb") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."web_billing_apply"("p_provider" "text", "p_event_id" "text", "p_environment" "text", "p_txn" "jsonb") IS 'Applies one web provider transaction once per event and per transaction (adr 0085). Service role only.';



CREATE OR REPLACE FUNCTION "public"."web_billing_failed"("p_provider" "text", "p_txn" "jsonb") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub public.subscriptions;
begin
  if p_txn ->> 'merchant_ref' is not null then
    return 'ignored';
  end if;
  select * into v_sub from public.subscriptions s
  where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref' for update;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') or v_at < v_sub.last_event_at then
    return 'ignored';
  end if;
  update public.subscriptions s
  set status = 'in_grace', grace_ends_at = coalesce(s.grace_ends_at, s.current_period_end + interval '16 days'),
    last_event_at = v_at
  where s.id = v_sub.id;
  return 'applied';
end;
$$;


ALTER FUNCTION "public"."web_billing_failed"("p_provider" "text", "p_txn" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."web_billing_interval"("p_plan" "uuid") RETURNS interval
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select case pl.billing_interval when 'year' then interval '1 year' else interval '1 month' end
  from public.plans pl where pl.id = p_plan
$$;


ALTER FUNCTION "public"."web_billing_interval"("p_plan" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."web_billing_paid_intent"("p_provider" "text", "p_environment" "text", "p_txn" "jsonb") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub_ref text := p_txn ->> 'subscription_ref';
  v_intent public.billing_intents;
  v_plan public.plans;
  v_sub_id uuid;
  v_status text;
begin
  select * into v_intent from public.billing_intents i where i.id = (p_txn ->> 'merchant_ref')::uuid for update;
  select * into v_plan from public.plans pl where pl.id = v_intent.plan_id;
  if v_intent.used_at is not null
     or v_intent.amount_cents is distinct from (p_txn ->> 'amount_cents')::integer
     or v_plan.currency is distinct from (p_txn ->> 'currency') then
    return 'mismatch';
  end if;

  if v_intent.kind = 'new' then
    if v_sub_ref is null or exists (
      select 1 from public.subscriptions s where s.provider = p_provider and s.provider_ref = v_sub_ref) then
      return 'mismatch';
    end if;
    -- A second live Pro (a race between two checkouts) is kept as 'duplicate' for the parent to cancel.
    v_status := case when exists (
      select 1 from public.subscriptions s
      where s.parent_id = v_intent.parent_id and s.status in ('active', 'in_grace', 'billing_retry'))
      then 'duplicate' else 'active' end;
    insert into public.subscriptions
      (parent_id, plan_id, status, provider, provider_ref, environment, current_period_end, auto_renew, last_event_at)
    values (v_intent.parent_id, v_plan.id, v_status, p_provider, v_sub_ref, p_environment,
      v_at + public.web_billing_interval(v_plan.id), true, v_at)
    returning id into v_sub_id;
  else
    select s.id into v_sub_id from public.subscriptions s
    where s.id = v_intent.subscription_id and s.parent_id = v_intent.parent_id
      and s.status in ('active', 'in_grace', 'billing_retry')
      and (v_sub_ref is null or s.provider_ref = v_sub_ref)
    for update;
    if v_sub_id is null then
      return 'mismatch';
    end if;
    update public.subscriptions s
    set plan_id = v_plan.id, pending_plan_id = null, last_event_at = greatest(s.last_event_at, v_at)
    where s.id = v_sub_id;
  end if;

  update public.billing_intents set used_at = now() where id = v_intent.id;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_intent.parent_id, v_sub_id, v_plan.id, p_provider, p_txn ->> 'ref',
    case v_intent.kind when 'new' then 'first' else 'upgrade' end,
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;


ALTER FUNCTION "public"."web_billing_paid_intent"("p_provider" "text", "p_environment" "text", "p_txn" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."web_billing_refunded"("p_provider" "text", "p_parent" "uuid", "p_txn" "jsonb") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_pay public.billing_payments;
  v_intent public.billing_intents;
  v_sub_id uuid;
begin
  select * into v_pay from public.billing_payments b
  where b.provider = p_provider and b.provider_txn_ref = p_txn ->> 'ref' for update;
  if found then
    if v_pay.refunded_at is not null then
      return 'duplicate';
    end if;
    update public.billing_payments set refunded_at = v_at where id = v_pay.id;
    v_sub_id := v_pay.subscription_id;
  else
    if p_txn ->> 'merchant_ref' is not null then
      select * into v_intent from public.billing_intents i where i.id = (p_txn ->> 'merchant_ref')::uuid for update;
      update public.billing_intents set used_at = coalesce(used_at, now()) where id = v_intent.id;
      v_sub_id := v_intent.subscription_id;
    else
      select s.id into v_sub_id from public.subscriptions s
      where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref';
    end if;
    insert into public.billing_payments
      (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at, refunded_at)
    values (p_parent, v_sub_id,
      coalesce(v_intent.plan_id, (select s.plan_id from public.subscriptions s where s.id = v_sub_id)),
      p_provider, p_txn ->> 'ref',
      case when v_intent.id is null then 'renewal' when v_intent.kind = 'new' then 'first' else 'upgrade' end,
      (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at, v_at);
  end if;
  update public.subscriptions s
  set status = 'refunded', auto_renew = false, pending_plan_id = null, last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub_id and s.status <> 'refunded';
  return 'applied';
end;
$$;


ALTER FUNCTION "public"."web_billing_refunded"("p_provider" "text", "p_parent" "uuid", "p_txn" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."web_billing_renewed"("p_provider" "text", "p_txn" "jsonb") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub public.subscriptions;
  v_plan public.plans;
begin
  select * into v_sub from public.subscriptions s
  where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref' for update;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') then
    return 'ignored';
  end if;
  select * into v_plan from public.plans pl where pl.id = coalesce(v_sub.pending_plan_id, v_sub.plan_id);
  if v_plan.price_cents <> (p_txn ->> 'amount_cents')::integer or v_plan.currency <> (p_txn ->> 'currency') then
    return 'mismatch';
  end if;
  update public.subscriptions s
  set plan_id = v_plan.id, pending_plan_id = null, status = 'active', grace_ends_at = null,
    current_period_end = greatest(coalesce(s.current_period_end, v_at), v_at) + public.web_billing_interval(v_plan.id),
    last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub.id;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_sub.parent_id, v_sub.id, v_plan.id, p_provider, p_txn ->> 'ref', 'renewal',
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;


ALTER FUNCTION "public"."web_billing_renewed"("p_provider" "text", "p_txn" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."web_billing_schedule"("p_parent" "uuid", "p_subscription" "uuid", "p_action" "text", "p_plan" "uuid") RETURNS "text"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  v_sub public.subscriptions;
begin
  perform 1 from public.profiles p where p.id = p_parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;
  select * into v_sub from public.subscriptions s
  where s.id = p_subscription and s.parent_id = p_parent and s.provider in ('paymob', 'mock')
  for update;
  if not found then
    raise exception 'not this family''s web subscription' using errcode = '22023';
  end if;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') then
    return 'conflict';
  end if;
  if p_action = 'pending' then
    if not exists (select 1 from public.plans pl where pl.id = p_plan and pl.level is not null) then
      raise exception 'not a Pro plan' using errcode = '22023';
    end if;
    update public.subscriptions set pending_plan_id = nullif(p_plan, v_sub.plan_id) where id = v_sub.id;
  elsif p_action = 'cancel' then
    update public.subscriptions set status = 'cancelled', auto_renew = false, pending_plan_id = null
    where id = v_sub.id;
  else
    raise exception 'unknown action' using errcode = '22023';
  end if;
  perform public.recompute_family_access(p_parent);
  return 'applied';
end;
$$;


ALTER FUNCTION "public"."web_billing_schedule"("p_parent" "uuid", "p_subscription" "uuid", "p_action" "text", "p_plan" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."web_billing_schedule"("p_parent" "uuid", "p_subscription" "uuid", "p_action" "text", "p_plan" "uuid") IS 'A web plan change at renewal, or a cancel at the period end, for the family''s own subscription (adr 0085). Service role only.';



CREATE OR REPLACE FUNCTION "public"."weekly_kid_summary"("p_kids" "uuid"[], "p_since" timestamp with time zone, "p_until" timestamp with time zone) RETURNS TABLE("kid_id" "uuid", "lessons_total" integer, "lessons_completed" integer, "avg_grade_pct" numeric, "lessons_completed_week" integer, "exam_pcts_week" numeric[])
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."weekly_kid_summary"("p_kids" "uuid"[], "p_since" timestamp with time zone, "p_until" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."weekly_report_candidates"("p_week" "date", "p_limit" integer DEFAULT 100) RETURNS TABLE("parent_id" "uuid")
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select p.id
  from public.profiles p
  where p.role = 'parent' and p.deactivated_at is null
    and coalesce((select np.weekly_email from public.notification_prefs np where np.user_id = p.id), true)
    and exists (
      select 1 from public.profiles k
      where k.parent_id = p.id and k.role = 'kid' and k.deactivated_at is null)
    and not exists (
      select 1 from public.weekly_reports w where w.parent_id = p.id and w.week_ending = p_week)
  order by (select max(w.week_ending) from public.weekly_reports w where w.parent_id = p.id) asc nulls first,
    p.id
  limit least(greatest(coalesce(p_limit, 100), 1), 500);
$$;


ALTER FUNCTION "public"."weekly_report_candidates"("p_week" "date", "p_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."withdraw_content_lesson"("p_lesson_id" "uuid", "p_reason" "text", "p_on" "date") RETURNS boolean
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."withdraw_content_lesson"("p_lesson_id" "uuid", "p_reason" "text", "p_on" "date") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."withdraw_unit_test"("p_assessment_id" "uuid", "p_reason" "text", "p_on" "date") RETURNS boolean
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."withdraw_unit_test"("p_assessment_id" "uuid", "p_reason" "text", "p_on" "date") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."withdrawn_lesson_ids"() RETURNS "text"[]
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select array(select l.id::text from public.lessons l
    where public.strong_session()
      and (l.withdrawn_on is not null
        or (l.status = 'published' and (select public.complete_lessons_only())
          and not public.lesson_is_complete(l.id))))
$$;


ALTER FUNCTION "public"."withdrawn_lesson_ids"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."withdrawn_lesson_ids"() IS 'Lessons whose notifications are left out: withdrawn (adr 0129), or published but not complete while complete_lessons_only() (adr 0137).';



CREATE OR REPLACE FUNCTION "public"."year_allows_lesson"("user" "uuid", "lesson" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.year_allows_section(
    year_allows_lesson."user",
    (select l.section_id from public.lessons l where l.id = year_allows_lesson.lesson)
  )
$$;


ALTER FUNCTION "public"."year_allows_lesson"("user" "uuid", "lesson" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."year_allows_section"("user" "uuid", "section" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select public.year_allows_subject(
    year_allows_section."user",
    (select s.subject_id from public.sections s where s.id = year_allows_section.section)
  )
$$;


ALTER FUNCTION "public"."year_allows_section"("user" "uuid", "section" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select (select auth.uid()) is null or (select auth.uid()) = year_allows_subject."user"
$$;


ALTER FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") IS 'True for every user since W191 (every kid sees every book, adr 0112). A signed-in caller gets an answer about themselves only; false for another user.';



CREATE TABLE IF NOT EXISTS "public"."app_settings" (
    "key" "text" NOT NULL,
    "value" "jsonb" NOT NULL,
    "is_public" boolean DEFAULT false NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "app_settings_key_check" CHECK (("key" ~ '^[a-z][a-z0-9_.]*$'::"text"))
);


ALTER TABLE "public"."app_settings" OWNER TO "postgres";


COMMENT ON TABLE "public"."app_settings" IS 'Switches and settings. Public keys are readable by any signed-in user; feature switches are named feature.<name>.';



COMMENT ON COLUMN "public"."app_settings"."is_public" IS 'Readable by every signed-in user, even before the second step.';



CREATE TABLE IF NOT EXISTS "public"."assessment_questions" (
    "assessment_id" "uuid" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "marks" integer NOT NULL,
    "slot" integer,
    CONSTRAINT "assessment_questions_marks_check" CHECK (("marks" > 0)),
    CONSTRAINT "assessment_questions_slot_check" CHECK ((("slot" >= 1) AND ("slot" <= 100)))
);


ALTER TABLE "public"."assessment_questions" OWNER TO "postgres";


COMMENT ON COLUMN "public"."assessment_questions"."slot" IS 'Questions of an assessment with the same slot are alternatives of equal marks; each attempt shows one of them (adr 0115). Null: a slot of its own.';



CREATE TABLE IF NOT EXISTS "public"."attachments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "class_id" "uuid",
    "kid_id" "uuid",
    "created_by" "uuid" DEFAULT "auth"."uid"(),
    "kind" "public"."attachment_kind" NOT NULL,
    "storage_path" "text",
    "url" "text",
    "note" "text" DEFAULT ''::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "file_name" "text",
    "content_type" "text",
    "size_bytes" integer,
    CONSTRAINT "attachments_content_type_check" CHECK ((("content_type" IS NULL) OR ("content_type" = ANY (ARRAY['application/pdf'::"text", 'image/png'::"text", 'image/jpeg'::"text"])))),
    CONSTRAINT "attachments_file_details" CHECK (((("kind" = 'file'::"public"."attachment_kind") AND ("file_name" IS NOT NULL) AND ("content_type" IS NOT NULL) AND ("size_bytes" IS NOT NULL)) OR (("kind" = 'link'::"public"."attachment_kind") AND ("file_name" IS NULL) AND ("content_type" IS NULL) AND ("size_bytes" IS NULL)))),
    CONSTRAINT "attachments_file_name_check" CHECK ((("file_name" IS NULL) OR (("char_length"("file_name") >= 1) AND ("char_length"("file_name") <= 120)))),
    CONSTRAINT "attachments_kind_target" CHECK (((("kind" = 'file'::"public"."attachment_kind") AND ("storage_path" IS NOT NULL) AND ("url" IS NULL)) OR (("kind" = 'link'::"public"."attachment_kind") AND ("url" IS NOT NULL) AND ("storage_path" IS NULL)))),
    CONSTRAINT "attachments_note_check" CHECK (("char_length"("note") <= 1000)),
    CONSTRAINT "attachments_one_scope" CHECK (("num_nonnulls"("class_id", "kid_id") <= 1)),
    CONSTRAINT "attachments_path_in_lesson" CHECK ((("storage_path" IS NULL) OR ("storage_path" ~~ (("lesson_id")::"text" || '/%'::"text")))),
    CONSTRAINT "attachments_size_bytes_check" CHECK ((("size_bytes" IS NULL) OR (("size_bytes" >= 1) AND ("size_bytes" <= 20971520)))),
    CONSTRAINT "attachments_url_check" CHECK (("url" ~ '^https://'::"text")),
    CONSTRAINT "attachments_url_shape" CHECK ((("url" IS NULL) OR (("char_length"("url") <= 2000) AND ("url" ~ '^https://[^[:space:]]+$'::"text"))))
);


ALTER TABLE "public"."attachments" OWNER TO "postgres";


COMMENT ON TABLE "public"."attachments" IS 'A file or link on a lesson: for everyone (no class, no kid), one class, or one kid.';



COMMENT ON COLUMN "public"."attachments"."file_name" IS 'Name shown for a file and used for its download.';



COMMENT ON COLUMN "public"."attachments"."content_type" IS 'Type of the stored file, checked from its first bytes.';



COMMENT ON COLUMN "public"."attachments"."size_bytes" IS 'Size of the stored file in bytes (20 MB at most).';



CREATE TABLE IF NOT EXISTS "public"."attempt_answers" (
    "attempt_id" "uuid" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "answer" "jsonb" NOT NULL,
    "is_correct" boolean,
    "marks_awarded" numeric(8,2),
    "answered_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "feedback" "text",
    CONSTRAINT "attempt_answers_feedback_check" CHECK ((("feedback" IS NULL) OR ("feedback" = ANY (ARRAY['correct'::"text", 'incorrect'::"text", 'no_answer'::"text", 'invalid'::"text", 'precision'::"text", 'wrong_form'::"text", 'missing_unit'::"text", 'wrong_unit'::"text", 'too_long'::"text"])))),
    CONSTRAINT "attempt_answers_marks_awarded_check" CHECK (("marks_awarded" >= (0)::numeric))
);


ALTER TABLE "public"."attempt_answers" OWNER TO "postgres";


COMMENT ON COLUMN "public"."attempt_answers"."feedback" IS 'Why the marking engine marked the answer as it did (MARK_FEEDBACK in packages/shared).';



CREATE TABLE IF NOT EXISTS "public"."audit_log" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "actor_id" "uuid",
    "action" "text" NOT NULL,
    "entity" "text" NOT NULL,
    "entity_id" "text",
    "data" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."audit_log" OWNER TO "postgres";


COMMENT ON TABLE "public"."audit_log" IS 'Privileged actions. actor_id has no foreign key so history survives account deletion.';



CREATE TABLE IF NOT EXISTS "public"."billing_events" (
    "provider" "text" NOT NULL,
    "event_id" "text" NOT NULL,
    "received_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "kind" "text" NOT NULL,
    CONSTRAINT "billing_events_event_id_check" CHECK ((("char_length"("event_id") >= 1) AND ("char_length"("event_id") <= 200))),
    CONSTRAINT "billing_events_kind_check" CHECK ((("char_length"("kind") >= 1) AND ("char_length"("kind") <= 100))),
    CONSTRAINT "billing_events_provider_check" CHECK (("provider" = ANY (ARRAY['apple'::"text", 'paymob'::"text", 'google'::"text", 'mock'::"text"])))
);


ALTER TABLE "public"."billing_events" OWNER TO "postgres";


COMMENT ON TABLE "public"."billing_events" IS 'Store and provider events already handled (replay guard). No raw payloads.';



CREATE TABLE IF NOT EXISTS "public"."billing_intents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "parent_id" "uuid" NOT NULL,
    "plan_id" "uuid" NOT NULL,
    "provider" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "used_at" timestamp with time zone,
    "kind" "text" DEFAULT 'new'::"text" NOT NULL,
    "amount_cents" integer,
    "subscription_id" "uuid",
    CONSTRAINT "billing_intents_amount_cents_check" CHECK (("amount_cents" > 0)),
    CONSTRAINT "billing_intents_kind_check" CHECK (("kind" = ANY (ARRAY['new'::"text", 'upgrade'::"text"]))),
    CONSTRAINT "billing_intents_provider_check" CHECK (("provider" = ANY (ARRAY['apple'::"text", 'paymob'::"text", 'google'::"text", 'mock'::"text"]))),
    CONSTRAINT "billing_intents_short" CHECK (("expires_at" <= ("created_at" + '01:00:00'::interval))),
    CONSTRAINT "billing_intents_upgrade_names_subscription" CHECK ((("kind" = 'upgrade'::"text") = ("subscription_id" IS NOT NULL)))
);


ALTER TABLE "public"."billing_intents" OWNER TO "postgres";


COMMENT ON COLUMN "public"."billing_intents"."amount_cents" IS 'The amount the charge must have: the plan price, or the prorated difference of an upgrade.';



CREATE TABLE IF NOT EXISTS "public"."billing_payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "parent_id" "uuid" NOT NULL,
    "subscription_id" "uuid",
    "plan_id" "uuid" NOT NULL,
    "provider" "text" NOT NULL,
    "provider_txn_ref" "text" NOT NULL,
    "kind" "text" NOT NULL,
    "amount_cents" integer NOT NULL,
    "currency" character(3) NOT NULL,
    "paid_at" timestamp with time zone NOT NULL,
    "refunded_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "billing_payments_amount_cents_check" CHECK (("amount_cents" > 0)),
    CONSTRAINT "billing_payments_kind_check" CHECK (("kind" = ANY (ARRAY['first'::"text", 'renewal'::"text", 'upgrade'::"text"]))),
    CONSTRAINT "billing_payments_provider_check" CHECK (("provider" = ANY (ARRAY['paymob'::"text", 'mock'::"text"]))),
    CONSTRAINT "billing_payments_provider_txn_ref_check" CHECK ((("char_length"("provider_txn_ref") >= 1) AND ("char_length"("provider_txn_ref") <= 200)))
);


ALTER TABLE "public"."billing_payments" OWNER TO "postgres";


COMMENT ON TABLE "public"."billing_payments" IS 'Web payments (adr 0085): one row per provider transaction, kept for receipts and refunds. No card data.';



CREATE TABLE IF NOT EXISTS "public"."class_members" (
    "class_id" "uuid" NOT NULL,
    "kid_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."class_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."classes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "subject_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "teacher_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "classes_name_check" CHECK ((("char_length"("name") >= 1) AND ("char_length"("name") <= 120)))
);


ALTER TABLE "public"."classes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."consent_texts" (
    "version" "text" NOT NULL,
    "text" "text" NOT NULL,
    "text_sha256" "text",
    "published_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "consent_texts_text_check" CHECK ((("char_length"("text") >= 1) AND ("char_length"("text") <= 20000))),
    CONSTRAINT "consent_texts_text_sha256_check" CHECK (("text_sha256" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "consent_texts_version_check" CHECK ((("char_length"("version") >= 1) AND ("char_length"("version") <= 40)))
);


ALTER TABLE "public"."consent_texts" OWNER TO "postgres";


COMMENT ON TABLE "public"."consent_texts" IS 'Every published guardian consent text. Append-only: written by a trigger on app_settings.';



CREATE TABLE IF NOT EXISTS "public"."consents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "parent_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "kid_id" "uuid",
    "text_version" "text" NOT NULL,
    "accepted_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "text_sha256" "text",
    "method" "text" DEFAULT 'parent'::"text" NOT NULL,
    "recorded_by" "uuid",
    CONSTRAINT "consents_method_check" CHECK (("method" = ANY (ARRAY['parent'::"text", 'admin'::"text"]))),
    CONSTRAINT "consents_recorded_by_admin" CHECK ((("method" = 'admin'::"text") OR ("recorded_by" IS NULL))),
    CONSTRAINT "consents_text_version_check" CHECK ((("char_length"("text_version") >= 1) AND ("char_length"("text_version") <= 40)))
);


ALTER TABLE "public"."consents" OWNER TO "postgres";


COMMENT ON TABLE "public"."consents" IS 'Guardian consent acceptances. create-kid requires one.';



COMMENT ON COLUMN "public"."consents"."method" IS 'parent: accepted by the parent in their own account. admin: recorded by an administrator who confirmed that the parent agreed (adr 0130).';



CREATE TABLE IF NOT EXISTS "public"."content_narration_sources" (
    "lesson_key" "text" NOT NULL,
    "url" "text" NOT NULL,
    "narration_hash" "text" NOT NULL,
    "edits" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "content_narration_sources_edits_check" CHECK ((("jsonb_typeof"("edits") = 'array'::"text") AND ("jsonb_array_length"("edits") <= 20))),
    CONSTRAINT "content_narration_sources_key_format" CHECK ((("char_length"("lesson_key") <= 200) AND ("lesson_key" ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$'::"text"))),
    CONSTRAINT "content_narration_sources_narration_hash_check" CHECK (("narration_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_narration_sources_url" CHECK ((("char_length"("url") <= 4000) AND ("url" ~ '^https://([a-z0-9-]+\.)*elevenlabsusercontent\.com/'::"text")))
);


ALTER TABLE "public"."content_narration_sources" OWNER TO "postgres";


COMMENT ON TABLE "public"."content_narration_sources" IS 'Narration recordings waiting to be fetched by the Publish lessons run (W48); each row is deleted once its audio is in the narration bucket. Service role only.';



CREATE TABLE IF NOT EXISTS "public"."content_publish_tokens" (
    "token_hash" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "content_publish_tokens_short" CHECK (("expires_at" <= ("created_at" + '03:00:00'::interval))),
    CONSTRAINT "content_publish_tokens_token_hash_check" CHECK (("token_hash" ~ '^[0-9a-f]{64}$'::"text"))
);


ALTER TABLE "public"."content_publish_tokens" OWNER TO "postgres";


COMMENT ON TABLE "public"."content_publish_tokens" IS 'SHA-256 of the key of one publishing run, written by the Publish lessons workflow and removed at its end (W48).';



CREATE TABLE IF NOT EXISTS "public"."content_sources" (
    "source_key" "text" NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "pack_hash" "text",
    "question_refs" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "video_hash" "text",
    "video_upload_id" "text",
    "captions_hash" "text",
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "published_pack_hash" "text",
    "published_video_hash" "text",
    CONSTRAINT "content_sources_captions_hash_check" CHECK (("captions_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_sources_key_format" CHECK ((("char_length"("source_key") <= 200) AND ("source_key" ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$'::"text"))),
    CONSTRAINT "content_sources_pack_hash_check" CHECK (("pack_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_sources_published_pack_hash_check" CHECK (("published_pack_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_sources_published_video_hash_check" CHECK (("published_video_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_sources_question_refs_check" CHECK (("jsonb_typeof"("question_refs") = 'object'::"text")),
    CONSTRAINT "content_sources_video_hash_check" CHECK (("video_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_sources_video_upload_id_check" CHECK (("char_length"("video_upload_id") <= 128))
);


ALTER TABLE "public"."content_sources" OWNER TO "postgres";


COMMENT ON TABLE "public"."content_sources" IS 'Which content/ folder made which lesson, with the hashes of what was last imported, uploaded (and the Mux upload that carried it) and captioned (W48). A lesson video whose upload is not video_upload_id was made by hand and is kept. Written only by content-publish.';



COMMENT ON COLUMN "public"."content_sources"."published_pack_hash" IS 'pack_hash when the pipeline last published the lesson (A-10). Null: never published by it.';



COMMENT ON COLUMN "public"."content_sources"."published_video_hash" IS 'video_hash when the pipeline last published the lesson (A-10).';



CREATE TABLE IF NOT EXISTS "public"."content_unit_tests" (
    "unit_key" "text" NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "test_hash" "text",
    "question_refs" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "published_test_hash" "text",
    CONSTRAINT "content_unit_tests_key_format" CHECK ((("char_length"("unit_key") <= 200) AND ("unit_key" ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*$'::"text"))),
    CONSTRAINT "content_unit_tests_published_test_hash_check" CHECK (("published_test_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "content_unit_tests_question_refs_check" CHECK (("jsonb_typeof"("question_refs") = 'object'::"text")),
    CONSTRAINT "content_unit_tests_test_hash_check" CHECK (("test_hash" ~ '^[0-9a-f]{64}$'::"text"))
);


ALTER TABLE "public"."content_unit_tests" OWNER TO "postgres";


COMMENT ON TABLE "public"."content_unit_tests" IS 'Which content/ unit folder made which unit test (a section exam), with the hash of the unit-test.json last imported and its own questions by ref (W66c). Written only by content-publish.';



COMMENT ON COLUMN "public"."content_unit_tests"."published_test_hash" IS 'test_hash when the unit test was last live (recorded when it is published or hidden). An unpublished test with this hash stays hidden.';



CREATE TABLE IF NOT EXISTS "public"."device_codes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "kid_id" "uuid" NOT NULL,
    "created_by" "uuid" NOT NULL,
    "code_hash" "text" NOT NULL,
    "expires_at" timestamp with time zone DEFAULT ("now"() + '00:10:00'::interval) NOT NULL,
    "used_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "device_codes_code_hash_hex" CHECK (("code_hash" ~ '^[0-9a-f]{64}$'::"text"))
);


ALTER TABLE "public"."device_codes" OWNER TO "postgres";


COMMENT ON TABLE "public"."device_codes" IS 'One-time kid sign-in codes made by device-code. Keyed hash only, unique among unused codes. Service role only.';



CREATE TABLE IF NOT EXISTS "public"."email_changes" (
    "user_id" "uuid" NOT NULL,
    "new_email" "text" NOT NULL,
    "code_hash" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    CONSTRAINT "email_changes_code_hash_check" CHECK (("code_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "email_changes_new_email_check" CHECK ((("char_length"("new_email") >= 3) AND ("char_length"("new_email") <= 254)))
);


ALTER TABLE "public"."email_changes" OWNER TO "postgres";


COMMENT ON TABLE "public"."email_changes" IS 'A new email waiting for its code; the account keeps the old one until then. Functions only.';



CREATE TABLE IF NOT EXISTS "public"."email_codes" (
    "address_hash" "text" NOT NULL,
    "code_hash" "text",
    "expires_at" timestamp with time zone,
    "wrong_tries" smallint DEFAULT 0 NOT NULL,
    "last_wrong_at" timestamp with time zone,
    "locked_until" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "spent_hash" "text",
    "spent_by" "uuid",
    CONSTRAINT "email_codes_address_hash_check" CHECK (("address_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "email_codes_code_hash_check" CHECK (("code_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "email_codes_live_or_spent" CHECK ((("code_hash" IS NULL) OR ("spent_hash" IS NULL))),
    CONSTRAINT "email_codes_spent_hash_check" CHECK (("spent_hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "email_codes_wrong_tries_check" CHECK ((("wrong_tries" >= 0) AND ("wrong_tries" <= 2)))
);


ALTER TABLE "public"."email_codes" OWNER TO "postgres";


COMMENT ON TABLE "public"."email_codes" IS 'The live email code of an address and the lock after 3 wrong ones (docs/adr/0136). Functions only.';



COMMENT ON COLUMN "public"."email_codes"."spent_hash" IS 'The right code last used, until a new one is saved. Only restore_email_code() makes it live again.';



COMMENT ON COLUMN "public"."email_codes"."spent_by" IS 'The try that used spent_hash: only that one may give the code back.';



CREATE TABLE IF NOT EXISTS "public"."entitlements" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "subject_id" "uuid",
    "source" "text" DEFAULT 'subscription'::"text" NOT NULL,
    "starts_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "ends_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "kind" "text" DEFAULT 'grant'::"text" NOT NULL,
    CONSTRAINT "entitlements_kind_check" CHECK (("kind" = ANY (ARRAY['trial'::"text", 'pro'::"text", 'grant'::"text"])))
);


ALTER TABLE "public"."entitlements" OWNER TO "postgres";


COMMENT ON COLUMN "public"."entitlements"."kind" IS 'Why a kid has access: trial (the free week), pro (covered by the family''s level), grant (staff).';



CREATE TABLE IF NOT EXISTS "public"."exam_drafts" (
    "attempt_id" "uuid" NOT NULL,
    "answers" "jsonb" NOT NULL,
    "saved_at" timestamp with time zone NOT NULL,
    CONSTRAINT "exam_drafts_answers_check" CHECK (("jsonb_typeof"("answers") = 'array'::"text"))
);


ALTER TABLE "public"."exam_drafts" OWNER TO "postgres";


COMMENT ON TABLE "public"."exam_drafts" IS 'The answers of an open exam as last saved by the phone (docs/adr/0204): handed in when the kid does not come back in time. Functions only.';



CREATE TABLE IF NOT EXISTS "public"."family_billing" (
    "parent_id" "uuid" NOT NULL,
    "trials_used" smallint DEFAULT 0 NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "family_billing_trials_used_check" CHECK ((("trials_used" >= 0) AND ("trials_used" <= 3)))
);


ALTER TABLE "public"."family_billing" OWNER TO "postgres";


COMMENT ON TABLE "public"."family_billing" IS 'Free weeks a family has used (at most 3 for life); deleting a kid does not give one back (adr 0085).';



CREATE TABLE IF NOT EXISTS "public"."gifts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "kid_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "points" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "reached_at" timestamp with time zone,
    "given_at" timestamp with time zone,
    "streak_days" smallint,
    CONSTRAINT "gifts_check" CHECK ((("given_at" IS NULL) OR ("reached_at" IS NOT NULL))),
    CONSTRAINT "gifts_one_goal_check" CHECK (("num_nonnulls"("points", "streak_days") = 1)),
    CONSTRAINT "gifts_points_check" CHECK ((("points" >= 50) AND ("points" <= 20000))),
    CONSTRAINT "gifts_streak_days_check" CHECK ((("streak_days" >= 3) AND ("streak_days" <= 365))),
    CONSTRAINT "gifts_title_check" CHECK (((("char_length"("title") >= 1) AND ("char_length"("title") <= 60)) AND ("title" = "btrim"("title"))))
);


ALTER TABLE "public"."gifts" OWNER TO "postgres";


COMMENT ON TABLE "public"."gifts" IS 'A gift a parent promised for points or for a streak, and when it was reached and given (docs/adr/0171, 0181). Written by set_gift(), set_streak_gift(), remove_gift() and give_gift().';



CREATE TABLE IF NOT EXISTS "public"."kid_sessions" (
    "kid_id" "uuid" NOT NULL,
    "device_id" "text" NOT NULL,
    "session_id" "uuid" NOT NULL,
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "kid_sessions_device_id_check" CHECK ((("char_length"("device_id") >= 1) AND ("char_length"("device_id") <= 200)))
);


ALTER TABLE "public"."kid_sessions" OWNER TO "postgres";


COMMENT ON TABLE "public"."kid_sessions" IS 'The one registered device and auth session of each kid. Written by kid-sign-in, removed by kid-sign-out.';



CREATE TABLE IF NOT EXISTS "public"."lab_progress" (
    "kid_id" "uuid" NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "done" smallint NOT NULL,
    "total" smallint NOT NULL,
    "tasks" "text",
    "finished_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "lab_progress_check" CHECK ((("tasks" ~ '^[01]+$'::"text") AND ("char_length"("tasks") = "total"))),
    CONSTRAINT "lab_progress_check1" CHECK (("done" <= "total")),
    CONSTRAINT "lab_progress_done_check" CHECK (("done" >= 0)),
    CONSTRAINT "lab_progress_total_check" CHECK ((("total" >= 1) AND ("total" <= 500)))
);


ALTER TABLE "public"."lab_progress" OWNER TO "postgres";


COMMENT ON TABLE "public"."lab_progress" IS 'The questions a kid finished in the lab of a lesson: the most at once (done), and which ones now (tasks, 1 for a finished one; null for a lab that cannot go on where it stopped). Written by save_lab_progress() only (docs/adr/0199).';



CREATE TABLE IF NOT EXISTS "public"."lesson_recap_covers" (
    "recap_id" "uuid" NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."lesson_recap_covers" OWNER TO "postgres";


COMMENT ON TABLE "public"."lesson_recap_covers" IS 'The lessons a recap item covers, in the same subject (W192, adr 0112).';



CREATE TABLE IF NOT EXISTS "public"."notification_prefs" (
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "push" boolean DEFAULT true NOT NULL,
    "weekly_email" boolean DEFAULT true NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."notification_prefs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "kind" "text" NOT NULL,
    "title" "text" NOT NULL,
    "body" "text" DEFAULT ''::"text" NOT NULL,
    "data" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "dedupe_key" "text",
    "kid_id" "uuid" GENERATED ALWAYS AS ((("data" ->> 'kid_id'::"text"))::"uuid") STORED,
    CONSTRAINT "notifications_dedupe_key_check" CHECK (("char_length"("dedupe_key") <= 200)),
    CONSTRAINT "notifications_kind_check" CHECK ((("char_length"("kind") >= 1) AND ("char_length"("kind") <= 60)))
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


COMMENT ON COLUMN "public"."notifications"."kid_id" IS 'The child the title or the body names, read from data.kid_id; null when it names none. The row is deleted with that child.';



CREATE TABLE IF NOT EXISTS "public"."panel_sessions" (
    "session_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "seen_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."panel_sessions" OWNER TO "postgres";


COMMENT ON TABLE "public"."panel_sessions" IS 'Web panel sessions and their last activity. Written only by panel_access(); past panel_idle_limit() a session is dead.';



CREATE TABLE IF NOT EXISTS "public"."parent_sessions" (
    "parent_id" "uuid" NOT NULL,
    "device_id" "text" NOT NULL,
    "session_id" "uuid" NOT NULL,
    "platform" "text" NOT NULL,
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "app_device" "text",
    "web_device" "text",
    CONSTRAINT "parent_sessions_app_device_check" CHECK ((("char_length"("app_device") >= 1) AND ("char_length"("app_device") <= 200))),
    CONSTRAINT "parent_sessions_device_id_check" CHECK ((("char_length"("device_id") >= 1) AND ("char_length"("device_id") <= 200))),
    CONSTRAINT "parent_sessions_platform_check" CHECK (("platform" = ANY (ARRAY['app'::"text", 'web'::"text"]))),
    CONSTRAINT "parent_sessions_web_device_check" CHECK ((("char_length"("web_device") >= 1) AND ("char_length"("web_device") <= 200)))
);


ALTER TABLE "public"."parent_sessions" OWNER TO "postgres";


COMMENT ON TABLE "public"."parent_sessions" IS 'The one live session of each parent, app and website together. Written by parent-session only.';



CREATE TABLE IF NOT EXISTS "public"."password_resets" (
    "user_id" "uuid" NOT NULL,
    "ticket_hash" "text" NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    CONSTRAINT "password_resets_ticket_hash_check" CHECK (("ticket_hash" ~ '^[0-9a-f]{64}$'::"text"))
);


ALTER TABLE "public"."password_resets" OWNER TO "postgres";


COMMENT ON TABLE "public"."password_resets" IS 'A WhatsApp code was right: one new password may be set with the ticket. Functions only.';



CREATE TABLE IF NOT EXISTS "public"."placement_questions" (
    "kid_id" "uuid" NOT NULL,
    "section_id" "uuid" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "position" smallint NOT NULL,
    "marks" integer NOT NULL,
    "is_correct" boolean,
    "answered_at" timestamp with time zone,
    CONSTRAINT "placement_questions_check" CHECK ((("is_correct" IS NULL) = ("answered_at" IS NULL)))
);


ALTER TABLE "public"."placement_questions" OWNER TO "postgres";


COMMENT ON TABLE "public"."placement_questions" IS 'The questions of a kid''s latest placement test and how they were answered (docs/adr/0176). Functions only.';



CREATE TABLE IF NOT EXISTS "public"."plans" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "title" "text" NOT NULL,
    "price_cents" integer DEFAULT 0 NOT NULL,
    "currency" character(3) DEFAULT 'EGP'::"bpchar" NOT NULL,
    "billing_interval" "text" DEFAULT 'month'::"text" NOT NULL,
    "active" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "level" smallint,
    "provider" "text" DEFAULT 'any'::"text" NOT NULL,
    "store_product_id" "text",
    CONSTRAINT "plans_billing_interval_check" CHECK (("billing_interval" = ANY (ARRAY['month'::"text", 'year'::"text"]))),
    CONSTRAINT "plans_level_check" CHECK ((("level" >= 1) AND ("level" <= 3))),
    CONSTRAINT "plans_price_cents_check" CHECK (("price_cents" >= 0)),
    CONSTRAINT "plans_provider_check" CHECK (("provider" = ANY (ARRAY['any'::"text", 'apple'::"text", 'paymob'::"text", 'google'::"text"])))
);


ALTER TABLE "public"."plans" OWNER TO "postgres";


COMMENT ON COLUMN "public"."plans"."level" IS 'Pro level: the number of kids the plan covers (1 to 3).';



COMMENT ON COLUMN "public"."plans"."store_product_id" IS 'Product id in the store (Apple), such as pro2.monthly.';



CREATE TABLE IF NOT EXISTS "public"."point_events" (
    "kid_id" "uuid" NOT NULL,
    "kind" "text" NOT NULL,
    "ref" "text" NOT NULL,
    "points" smallint NOT NULL,
    "earned_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "point_events_kind_check" CHECK (("kind" = ANY (ARRAY['lesson'::"text", 'quiz'::"text", 'mistake'::"text", 'week'::"text", 'challenge'::"text", 'streak'::"text", 'lab'::"text"]))),
    CONSTRAINT "point_events_points_check" CHECK ((("points" >= 0) AND ("points" <= 1000))),
    CONSTRAINT "point_events_ref_check" CHECK (("char_length"("ref") <= 40))
);


ALTER TABLE "public"."point_events" OWNER TO "postgres";


COMMENT ON TABLE "public"."point_events" IS 'The points a kid earned, once for each lesson, quiz, corrected question and week (docs/adr/0171).';



CREATE TABLE IF NOT EXISTS "public"."practice_answers" (
    "kid_id" "uuid" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "is_correct" boolean NOT NULL,
    "answered_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."practice_answers" OWNER TO "postgres";


COMMENT ON TABLE "public"."practice_answers" IS 'The latest practice answer of a kid to each question they once got wrong (docs/adr/0160). Functions only.';



CREATE TABLE IF NOT EXISTS "public"."push_tickets" (
    "ticket_id" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "token" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "push_tickets_ticket_id_check" CHECK ((("char_length"("ticket_id") >= 1) AND ("char_length"("ticket_id") <= 200)))
);


ALTER TABLE "public"."push_tickets" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."push_tokens" (
    "user_id" "uuid" NOT NULL,
    "token" "text" NOT NULL,
    "platform" "public"."push_platform" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "push_tokens_token_check" CHECK ((("char_length"("token") >= 1) AND ("char_length"("token") <= 300)))
);


ALTER TABLE "public"."push_tokens" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."question_help" (
    "attempt_id" "uuid" NOT NULL,
    "question_id" "uuid" NOT NULL,
    "in_practice" boolean NOT NULL,
    "asked_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."question_help" OWNER TO "postgres";


COMMENT ON TABLE "public"."question_help" IS 'Quiz questions a kid read a hint or the method of (docs/adr/0178). Functions only.';



CREATE TABLE IF NOT EXISTS "public"."question_keys" (
    "question_id" "uuid" NOT NULL,
    "answer_key" "jsonb" NOT NULL,
    "solution_md" "text" DEFAULT ''::"text" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "figure_source" "jsonb",
    "solution_figure" "jsonb",
    CONSTRAINT "question_keys_figure_source_size" CHECK ((("figure_source" IS NULL) OR COALESCE((("jsonb_typeof"("figure_source") = 'object'::"text") AND ("octet_length"(("figure_source")::"text") <= 40960)), false))),
    CONSTRAINT "question_keys_solution_figure_drawn" CHECK ((("solution_figure" IS NULL) OR COALESCE((("jsonb_typeof"("solution_figure") = 'object'::"text") AND ("jsonb_typeof"(("solution_figure" -> 'v'::"text")) = 'number'::"text") AND ("octet_length"(("solution_figure")::"text") <= 16384)), false)))
);


ALTER TABLE "public"."question_keys" OWNER TO "postgres";


COMMENT ON TABLE "public"."question_keys" IS 'Answer keys and worked solutions. Editors and admins only; functions mark with them.';



COMMENT ON COLUMN "public"."question_keys"."figure_source" IS 'The figure as its author wrote it, with its check against the key (adr 0135). Never sent to a client before the answer.';



COMMENT ON COLUMN "public"."question_keys"."solution_figure" IS 'The figure of the worked solution in its drawn form (adr 0135); sent only with solution_md.';



CREATE TABLE IF NOT EXISTS "public"."question_lessons" (
    "question_id" "uuid" NOT NULL,
    "lesson_id" "uuid" NOT NULL
);


ALTER TABLE "public"."question_lessons" OWNER TO "postgres";


COMMENT ON TABLE "public"."question_lessons" IS 'The lesson that teaches an exam question (docs/adr/0183). Written by content-publish and read by get-attempt-review, both with the service role.';



CREATE TABLE IF NOT EXISTS "public"."questions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "type" "public"."question_type" NOT NULL,
    "stem_md" "text" NOT NULL,
    "options" "jsonb",
    "marks" integer DEFAULT 1 NOT NULL,
    "calculator" boolean DEFAULT true NOT NULL,
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "image_path" "text",
    "created_by" "uuid" DEFAULT "auth"."uid"(),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "figure" "jsonb",
    CONSTRAINT "questions_figure_drawn" CHECK ((("figure" IS NULL) OR COALESCE((("jsonb_typeof"("figure") = 'object'::"text") AND ("jsonb_typeof"(("figure" -> 'v'::"text")) = 'number'::"text") AND (NOT ("figure" ?| ARRAY['figure_check'::"text", 'figure_reads_answer'::"text", 'solution_figure'::"text"])) AND ("octet_length"(("figure")::"text") <= 16384)), false))),
    CONSTRAINT "questions_image_path_format" CHECK ((("image_path" IS NULL) OR ("image_path" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'::"text"))),
    CONSTRAINT "questions_marks_check" CHECK (("marks" > 0)),
    CONSTRAINT "questions_mcq_options" CHECK ((("type" <> 'mcq'::"public"."question_type") OR ("jsonb_typeof"("options") = 'array'::"text"))),
    CONSTRAINT "questions_stem_md_check" CHECK ((("char_length"("stem_md") >= 1) AND ("char_length"("stem_md") <= 10000)))
);


ALTER TABLE "public"."questions" OWNER TO "postgres";


COMMENT ON COLUMN "public"."questions"."options" IS 'For mcq: [{"id": "a", "text_md": "..."}]. No answer data here.';



COMMENT ON COLUMN "public"."questions"."figure" IS 'The figure in its drawn form (adr 0135): only what the picture shows. No answer data here.';



CREATE TABLE IF NOT EXISTS "public"."rate_limits" (
    "key" "text" NOT NULL,
    "window_start" timestamp with time zone NOT NULL,
    "count" integer DEFAULT 0 NOT NULL
);


ALTER TABLE "public"."rate_limits" OWNER TO "postgres";


COMMENT ON TABLE "public"."rate_limits" IS 'Fixed-window counters for check_rate_limit(). Service role only.';



CREATE TABLE IF NOT EXISTS "public"."saved_lessons" (
    "kid_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "lesson_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."saved_lessons" OWNER TO "postgres";


COMMENT ON TABLE "public"."saved_lessons" IS 'Lessons a kid marked to come back to (docs/adr/0162). The kid''s own rows only; a kid''s list ends with the profile.';



CREATE TABLE IF NOT EXISTS "public"."storage_deletions" (
    "bucket" "text" NOT NULL,
    "path" "text" NOT NULL,
    "queued_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "failed_at" timestamp with time zone,
    CONSTRAINT "storage_deletions_bucket_check" CHECK (("bucket" = ANY (ARRAY['attachments'::"text", 'question-images'::"text", 'captions'::"text", 'lesson-images'::"text"]))),
    CONSTRAINT "storage_deletions_path_check" CHECK ((("char_length"("path") >= 1) AND ("char_length"("path") <= 400)))
);


ALTER TABLE "public"."storage_deletions" OWNER TO "postgres";


COMMENT ON TABLE "public"."storage_deletions" IS 'Files whose rows were deleted, waiting for storage-cleanup. Service role only.';



COMMENT ON COLUMN "public"."storage_deletions"."failed_at" IS 'When storage-cleanup last failed to remove the file; such files are listed last.';



CREATE TABLE IF NOT EXISTS "public"."study_plans" (
    "kid_id" "uuid" NOT NULL,
    "weekly_goal" smallint DEFAULT 3 NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "reminder_days" smallint[] DEFAULT '{}'::smallint[] NOT NULL,
    "reminder_minute" smallint DEFAULT 1080 NOT NULL,
    "exam_on" "date",
    "exam_book" "text",
    CONSTRAINT "study_plans_exam_book_check" CHECK ((("char_length"("exam_book") >= 1) AND ("char_length"("exam_book") <= 80))),
    CONSTRAINT "study_plans_exam_check" CHECK ((("exam_on" IS NULL) = ("exam_book" IS NULL))),
    CONSTRAINT "study_plans_reminder_days_check" CHECK ((("reminder_days" <@ ARRAY[(0)::smallint, (1)::smallint, (2)::smallint, (3)::smallint, (4)::smallint, (5)::smallint, (6)::smallint]) AND ("cardinality"("reminder_days") <= 7))),
    CONSTRAINT "study_plans_reminder_minute_check" CHECK (((("reminder_minute" >= 420) AND ("reminder_minute" <= 1260)) AND ((("reminder_minute")::integer % 30) = 0))),
    CONSTRAINT "study_plans_weekly_goal_check" CHECK ((("weekly_goal" >= 1) AND ("weekly_goal" <= 14)))
);


ALTER TABLE "public"."study_plans" OWNER TO "postgres";


COMMENT ON TABLE "public"."study_plans" IS 'What a kid plans to study: the weekly goal (docs/adr/0163), the parent''s reminder (docs/adr/0164) and the school exam (docs/adr/0174). No row: the defaults. Written by set_weekly_goal(), set_study_reminder() and set_exam_plan().';



CREATE TABLE IF NOT EXISTS "public"."subscriptions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "parent_id" "uuid" NOT NULL,
    "plan_id" "uuid" NOT NULL,
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "provider" "text",
    "provider_ref" "text",
    "current_period_end" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "environment" "text" DEFAULT 'production'::"text" NOT NULL,
    "auto_renew" boolean DEFAULT true NOT NULL,
    "grace_ends_at" timestamp with time zone,
    "pending_plan_id" "uuid",
    "last_event_at" timestamp with time zone,
    CONSTRAINT "subscriptions_environment_check" CHECK (("environment" = ANY (ARRAY['production'::"text", 'sandbox'::"text"]))),
    CONSTRAINT "subscriptions_provider_check" CHECK (("provider" = ANY (ARRAY['apple'::"text", 'paymob'::"text", 'google'::"text", 'mock'::"text"]))),
    CONSTRAINT "subscriptions_status_check" CHECK (("status" = ANY (ARRAY['active'::"text", 'in_grace'::"text", 'billing_retry'::"text", 'cancelled'::"text", 'expired'::"text", 'refunded'::"text", 'revoked'::"text", 'duplicate'::"text"])))
);


ALTER TABLE "public"."subscriptions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."totp_steps" (
    "user_id" "uuid" NOT NULL,
    "secret_enc" "text",
    "confirmed_at" timestamp with time zone,
    "last_step" bigint,
    "pending_secret_enc" "text",
    "pending_expires_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "totp_steps_confirmed" CHECK ((("secret_enc" IS NULL) = ("confirmed_at" IS NULL))),
    CONSTRAINT "totp_steps_pending" CHECK ((("pending_secret_enc" IS NULL) = ("pending_expires_at" IS NULL)))
);


ALTER TABLE "public"."totp_steps" OWNER TO "postgres";


COMMENT ON TABLE "public"."totp_steps" IS 'Authenticator app secrets, AES-256-GCM under SECOND_STEP_KEY; last_step is never accepted again. Functions only.';



CREATE TABLE IF NOT EXISTS "public"."trial_memory" (
    "hash" "text" NOT NULL,
    "used" smallint NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    CONSTRAINT "trial_memory_hash_check" CHECK (("hash" ~ '^[0-9a-f]{64}$'::"text")),
    CONSTRAINT "trial_memory_used_check" CHECK ((("used" >= 0) AND ("used" <= 3)))
);


ALTER TABLE "public"."trial_memory" OWNER TO "postgres";


COMMENT ON TABLE "public"."trial_memory" IS 'Keyed hashes (HMAC-SHA-256) of a deleted family''s sign-in identities with its free weeks used, kept 12 months. No raw values.';



CREATE OR REPLACE VIEW "public"."v_lesson_grades" WITH ("security_invoker"='true') AS
 WITH "best" AS (
         SELECT "a"."kid_id",
            "s"."lesson_id",
            "max"("round"((((100)::numeric * "a"."score") / "a"."max_score"), 2)) FILTER (WHERE ("s"."kind" = 'quiz'::"public"."assessment_kind")) AS "best_quiz_pct",
            "max"("round"((((100)::numeric * "a"."score") / "a"."max_score"), 2)) FILTER (WHERE ("s"."kind" = 'exam'::"public"."assessment_kind")) AS "best_exam_pct"
           FROM ("public"."attempts" "a"
             JOIN "public"."assessments" "s" ON (("s"."id" = "a"."assessment_id")))
          WHERE (("s"."lesson_id" IS NOT NULL) AND ("a"."status" = 'submitted'::"public"."attempt_status") AND ("a"."score" IS NOT NULL) AND ("a"."max_score" > (0)::numeric))
          GROUP BY "a"."kid_id", "s"."lesson_id"
        )
 SELECT COALESCE("b"."kid_id", "p"."kid_id") AS "kid_id",
    COALESCE("b"."lesson_id", "p"."lesson_id") AS "lesson_id",
    "b"."best_quiz_pct",
    "b"."best_exam_pct",
    "p"."completed_at"
   FROM ("best" "b"
     FULL JOIN "public"."lesson_progress" "p" ON ((("p"."kid_id" = "b"."kid_id") AND ("p"."lesson_id" = "b"."lesson_id"))));


ALTER VIEW "public"."v_lesson_grades" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_lesson_state" WITH ("security_invoker"='true') AS
 SELECT "l"."id" AS "lesson_id",
    "l"."section_id",
    "l"."kind",
    (("l"."status" = 'published'::"public"."lesson_status") AND "s"."published" AND "su"."published") AS "published",
    (("l"."status" = 'published'::"public"."lesson_status") AND ("l"."withdrawn_on" IS NULL)) AS "in_use",
    (EXISTS ( SELECT 1
           FROM "public"."lesson_videos" "v"
          WHERE (("v"."lesson_id" = "l"."id") AND ("v"."status" = 'ready'::"public"."video_status") AND (COALESCE("v"."duration_s", (0)::numeric) > (0)::numeric)))) AS "has_video",
    ("l"."notes_md" ~ '\S'::"text") AS "has_notes",
    (("l"."kind" = 'recap'::"text") OR (EXISTS ( SELECT 1
           FROM ("public"."assessments" "a"
             JOIN "public"."assessment_questions" "aq" ON (("aq"."assessment_id" = "a"."id")))
          WHERE (("a"."lesson_id" = "l"."id") AND ("a"."kind" = 'quiz'::"public"."assessment_kind") AND "a"."published")))) AS "has_quiz",
    ("l"."lab_slug" IS NOT NULL) AS "has_lab"
   FROM (("public"."lessons" "l"
     LEFT JOIN "public"."sections" "s" ON (("s"."id" = "l"."section_id")))
     LEFT JOIN "public"."subjects" "su" ON (("su"."id" = "s"."subject_id")));


ALTER VIEW "public"."v_lesson_state" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_lesson_state" IS 'What the rule of adr 0137 knows of each lesson: published in a published unit and subject, in use (published, not withdrawn), and which parts it has; a recap item needs no quiz. Read by the lesson_is_ helpers and the live_ set functions only: no role but the owner may select it.';



CREATE TABLE IF NOT EXISTS "public"."verified_sessions" (
    "session_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "method" "text" NOT NULL,
    "verified_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "verified_sessions_method_check" CHECK (("method" = ANY (ARRAY['whatsapp'::"text", 'totp'::"text"])))
);


ALTER TABLE "public"."verified_sessions" OWNER TO "postgres";


COMMENT ON TABLE "public"."verified_sessions" IS 'Adult sessions that passed the second step. Written only by the functions after a code was checked.';



CREATE TABLE IF NOT EXISTS "public"."weekly_reports" (
    "parent_id" "uuid" NOT NULL,
    "week_ending" "date" NOT NULL,
    "sent_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "kids" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "weekly_reports_kids_check" CHECK (("kids" >= 0))
);


ALTER TABLE "public"."weekly_reports" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."whatsapp_steps" (
    "user_id" "uuid" NOT NULL,
    "phone_e164" "text",
    "verified_at" timestamp with time zone,
    "pending_phone_e164" "text",
    "pending_expires_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "whatsapp_steps_pending" CHECK ((("pending_phone_e164" IS NULL) = ("pending_expires_at" IS NULL))),
    CONSTRAINT "whatsapp_steps_pending_phone_e164_check" CHECK (("pending_phone_e164" ~ '^\+[1-9][0-9]{6,14}$'::"text")),
    CONSTRAINT "whatsapp_steps_phone_e164_check" CHECK (("phone_e164" ~ '^\+[1-9][0-9]{6,14}$'::"text")),
    CONSTRAINT "whatsapp_steps_verified" CHECK ((("phone_e164" IS NULL) = ("verified_at" IS NULL)))
);


ALTER TABLE "public"."whatsapp_steps" OWNER TO "postgres";


COMMENT ON TABLE "public"."whatsapp_steps" IS 'The verified WhatsApp number of an adult''s second step, and a number being set up. Functions only.';



ALTER TABLE ONLY "public"."app_settings"
    ADD CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key");



ALTER TABLE ONLY "public"."assessment_questions"
    ADD CONSTRAINT "assessment_questions_pkey" PRIMARY KEY ("assessment_id", "question_id");



ALTER TABLE ONLY "public"."assessments"
    ADD CONSTRAINT "assessments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."attempt_answers"
    ADD CONSTRAINT "attempt_answers_pkey" PRIMARY KEY ("attempt_id", "question_id");



ALTER TABLE ONLY "public"."attempts"
    ADD CONSTRAINT "attempts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."billing_events"
    ADD CONSTRAINT "billing_events_pkey" PRIMARY KEY ("provider", "event_id");



ALTER TABLE ONLY "public"."billing_intents"
    ADD CONSTRAINT "billing_intents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."billing_payments"
    ADD CONSTRAINT "billing_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."billing_payments"
    ADD CONSTRAINT "billing_payments_provider_txn_key" UNIQUE ("provider", "provider_txn_ref");



ALTER TABLE ONLY "public"."class_members"
    ADD CONSTRAINT "class_members_pkey" PRIMARY KEY ("class_id", "kid_id");



ALTER TABLE ONLY "public"."classes"
    ADD CONSTRAINT "classes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."consent_texts"
    ADD CONSTRAINT "consent_texts_pkey" PRIMARY KEY ("version");



ALTER TABLE ONLY "public"."consents"
    ADD CONSTRAINT "consents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."content_narration_sources"
    ADD CONSTRAINT "content_narration_sources_pkey" PRIMARY KEY ("lesson_key");



ALTER TABLE ONLY "public"."content_publish_tokens"
    ADD CONSTRAINT "content_publish_tokens_pkey" PRIMARY KEY ("token_hash");



ALTER TABLE ONLY "public"."content_sources"
    ADD CONSTRAINT "content_sources_lesson_id_key" UNIQUE ("lesson_id");



ALTER TABLE ONLY "public"."content_sources"
    ADD CONSTRAINT "content_sources_pkey" PRIMARY KEY ("source_key");



ALTER TABLE ONLY "public"."content_unit_tests"
    ADD CONSTRAINT "content_unit_tests_assessment_id_key" UNIQUE ("assessment_id");



ALTER TABLE ONLY "public"."content_unit_tests"
    ADD CONSTRAINT "content_unit_tests_pkey" PRIMARY KEY ("unit_key");



ALTER TABLE ONLY "public"."daily_questions"
    ADD CONSTRAINT "daily_questions_pkey" PRIMARY KEY ("kid_id", "day", "question_id");



ALTER TABLE ONLY "public"."device_codes"
    ADD CONSTRAINT "device_codes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."email_changes"
    ADD CONSTRAINT "email_changes_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."email_codes"
    ADD CONSTRAINT "email_codes_pkey" PRIMARY KEY ("address_hash");



ALTER TABLE ONLY "public"."entitlements"
    ADD CONSTRAINT "entitlements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."exam_drafts"
    ADD CONSTRAINT "exam_drafts_pkey" PRIMARY KEY ("attempt_id");



ALTER TABLE ONLY "public"."family_billing"
    ADD CONSTRAINT "family_billing_pkey" PRIMARY KEY ("parent_id");



ALTER TABLE ONLY "public"."gifts"
    ADD CONSTRAINT "gifts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."kid_sessions"
    ADD CONSTRAINT "kid_sessions_pkey" PRIMARY KEY ("kid_id");



ALTER TABLE ONLY "public"."lab_progress"
    ADD CONSTRAINT "lab_progress_pkey" PRIMARY KEY ("kid_id", "lesson_id");



ALTER TABLE ONLY "public"."lesson_placements"
    ADD CONSTRAINT "lesson_placements_once" UNIQUE ("lesson_id", "section_id");



ALTER TABLE ONLY "public"."lesson_placements"
    ADD CONSTRAINT "lesson_placements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."lesson_progress"
    ADD CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("kid_id", "lesson_id");



ALTER TABLE ONLY "public"."lesson_recap_covers"
    ADD CONSTRAINT "lesson_recap_covers_pkey" PRIMARY KEY ("recap_id", "lesson_id");



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_mux_asset_id_key" UNIQUE ("mux_asset_id");



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_mux_upload_id_key" UNIQUE ("mux_upload_id");



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_next_asset_id_key" UNIQUE ("next_asset_id");



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_next_upload_id_key" UNIQUE ("next_upload_id");



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_pkey" PRIMARY KEY ("lesson_id");



ALTER TABLE ONLY "public"."lessons"
    ADD CONSTRAINT "lessons_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_events"
    ADD CONSTRAINT "notification_events_kind_entity_id_key" UNIQUE ("kind", "entity_id");



ALTER TABLE ONLY "public"."notification_events"
    ADD CONSTRAINT "notification_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_prefs"
    ADD CONSTRAINT "notification_prefs_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."panel_sessions"
    ADD CONSTRAINT "panel_sessions_pkey" PRIMARY KEY ("session_id");



ALTER TABLE ONLY "public"."parent_sessions"
    ADD CONSTRAINT "parent_sessions_pkey" PRIMARY KEY ("parent_id");



ALTER TABLE ONLY "public"."password_resets"
    ADD CONSTRAINT "password_resets_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."password_resets"
    ADD CONSTRAINT "password_resets_ticket_hash_key" UNIQUE ("ticket_hash");



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_kid_id_question_id_key" UNIQUE ("kid_id", "question_id");



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_pkey" PRIMARY KEY ("kid_id", "section_id");



ALTER TABLE ONLY "public"."plans"
    ADD CONSTRAINT "plans_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."plans"
    ADD CONSTRAINT "plans_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."point_events"
    ADD CONSTRAINT "point_events_pkey" PRIMARY KEY ("kid_id", "kind", "ref");



ALTER TABLE ONLY "public"."practice_answers"
    ADD CONSTRAINT "practice_answers_pkey" PRIMARY KEY ("kid_id", "question_id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_username_key" UNIQUE ("username");



ALTER TABLE ONLY "public"."push_tickets"
    ADD CONSTRAINT "push_tickets_pkey" PRIMARY KEY ("ticket_id");



ALTER TABLE ONLY "public"."push_tokens"
    ADD CONSTRAINT "push_tokens_pkey" PRIMARY KEY ("user_id", "token");



ALTER TABLE ONLY "public"."question_help"
    ADD CONSTRAINT "question_help_pkey" PRIMARY KEY ("attempt_id", "question_id", "in_practice");



ALTER TABLE ONLY "public"."question_keys"
    ADD CONSTRAINT "question_keys_pkey" PRIMARY KEY ("question_id");



ALTER TABLE ONLY "public"."question_lessons"
    ADD CONSTRAINT "question_lessons_pkey" PRIMARY KEY ("question_id");



ALTER TABLE ONLY "public"."questions"
    ADD CONSTRAINT "questions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rate_limits"
    ADD CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("key", "window_start");



ALTER TABLE ONLY "public"."saved_lessons"
    ADD CONSTRAINT "saved_lessons_pkey" PRIMARY KEY ("kid_id", "lesson_id");



ALTER TABLE ONLY "public"."sections"
    ADD CONSTRAINT "sections_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."storage_deletions"
    ADD CONSTRAINT "storage_deletions_pkey" PRIMARY KEY ("bucket", "path");



ALTER TABLE ONLY "public"."study_plans"
    ADD CONSTRAINT "study_plans_pkey" PRIMARY KEY ("kid_id");



ALTER TABLE ONLY "public"."subjects"
    ADD CONSTRAINT "subjects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."subjects"
    ADD CONSTRAINT "subjects_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."totp_steps"
    ADD CONSTRAINT "totp_steps_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."trial_memory"
    ADD CONSTRAINT "trial_memory_pkey" PRIMARY KEY ("hash");



ALTER TABLE ONLY "public"."verified_sessions"
    ADD CONSTRAINT "verified_sessions_pkey" PRIMARY KEY ("session_id");



ALTER TABLE ONLY "public"."weekly_reports"
    ADD CONSTRAINT "weekly_reports_pkey" PRIMARY KEY ("parent_id", "week_ending");



ALTER TABLE ONLY "public"."whatsapp_steps"
    ADD CONSTRAINT "whatsapp_steps_pkey" PRIMARY KEY ("user_id");



CREATE INDEX "assessment_questions_question_idx" ON "public"."assessment_questions" USING "btree" ("question_id");



CREATE UNIQUE INDEX "assessments_lesson_kind_idx" ON "public"."assessments" USING "btree" ("lesson_id", "kind") WHERE ("lesson_id" IS NOT NULL);



CREATE UNIQUE INDEX "assessments_one_unit_test_idx" ON "public"."assessments" USING "btree" ("section_id") WHERE (("kind" = 'exam'::"public"."assessment_kind") AND ("section_id" IS NOT NULL) AND "published");



COMMENT ON INDEX "public"."assessments_one_unit_test_idx" IS 'One published end-of-unit test per section (docs/adr/0067, 0078).';



CREATE INDEX "assessments_section_idx" ON "public"."assessments" USING "btree" ("section_id");



CREATE INDEX "attachments_class_idx" ON "public"."attachments" USING "btree" ("class_id");



CREATE INDEX "attachments_created_by_idx" ON "public"."attachments" USING "btree" ("created_by");



CREATE INDEX "attachments_created_by_time_idx" ON "public"."attachments" USING "btree" ("created_by", "created_at");



CREATE INDEX "attachments_kid_idx" ON "public"."attachments" USING "btree" ("kid_id");



CREATE INDEX "attachments_lesson_idx" ON "public"."attachments" USING "btree" ("lesson_id");



CREATE UNIQUE INDEX "attachments_storage_path_key" ON "public"."attachments" USING "btree" ("storage_path") WHERE ("storage_path" IS NOT NULL);



CREATE INDEX "attempt_answers_question_idx" ON "public"."attempt_answers" USING "btree" ("question_id");



CREATE INDEX "attempts_assessment_idx" ON "public"."attempts" USING "btree" ("assessment_id");



CREATE INDEX "attempts_kid_idx" ON "public"."attempts" USING "btree" ("kid_id", "assessment_id");



CREATE UNIQUE INDEX "attempts_one_open_idx" ON "public"."attempts" USING "btree" ("assessment_id", "kid_id") WHERE ("status" = 'in_progress'::"public"."attempt_status");



CREATE INDEX "audit_log_actor_idx" ON "public"."audit_log" USING "btree" ("actor_id");



CREATE INDEX "audit_log_created_at_idx" ON "public"."audit_log" USING "btree" ("created_at" DESC);



CREATE INDEX "audit_log_entity_idx" ON "public"."audit_log" USING "btree" ("entity", "entity_id");



CREATE INDEX "billing_intents_parent_idx" ON "public"."billing_intents" USING "btree" ("parent_id");



CREATE INDEX "billing_intents_plan_idx" ON "public"."billing_intents" USING "btree" ("plan_id");



CREATE INDEX "billing_intents_subscription_idx" ON "public"."billing_intents" USING "btree" ("subscription_id");



CREATE INDEX "billing_payments_parent_idx" ON "public"."billing_payments" USING "btree" ("parent_id");



CREATE INDEX "billing_payments_plan_idx" ON "public"."billing_payments" USING "btree" ("plan_id");



CREATE INDEX "billing_payments_subscription_idx" ON "public"."billing_payments" USING "btree" ("subscription_id");



CREATE INDEX "class_members_kid_idx" ON "public"."class_members" USING "btree" ("kid_id");



CREATE INDEX "classes_subject_idx" ON "public"."classes" USING "btree" ("subject_id");



CREATE INDEX "classes_teacher_idx" ON "public"."classes" USING "btree" ("teacher_id");



CREATE INDEX "consents_kid_id_idx" ON "public"."consents" USING "btree" ("kid_id");



CREATE INDEX "consents_parent_id_idx" ON "public"."consents" USING "btree" ("parent_id");



CREATE INDEX "consents_recorded_by_idx" ON "public"."consents" USING "btree" ("recorded_by") WHERE ("recorded_by" IS NOT NULL);



CREATE INDEX "daily_questions_attempt_idx" ON "public"."daily_questions" USING "btree" ("attempt_id");



CREATE INDEX "daily_questions_lesson_idx" ON "public"."daily_questions" USING "btree" ("lesson_id");



CREATE INDEX "daily_questions_question_idx" ON "public"."daily_questions" USING "btree" ("question_id");



CREATE INDEX "device_codes_created_by_idx" ON "public"."device_codes" USING "btree" ("created_by");



CREATE INDEX "device_codes_expires_at_idx" ON "public"."device_codes" USING "btree" ("expires_at");



CREATE INDEX "device_codes_kid_id_idx" ON "public"."device_codes" USING "btree" ("kid_id", "created_at" DESC);



CREATE UNIQUE INDEX "device_codes_one_unused_per_kid" ON "public"."device_codes" USING "btree" ("kid_id") WHERE ("used_at" IS NULL);



CREATE UNIQUE INDEX "device_codes_unused_hash" ON "public"."device_codes" USING "btree" ("code_hash") WHERE ("used_at" IS NULL);



CREATE UNIQUE INDEX "entitlements_one_trial_or_pro" ON "public"."entitlements" USING "btree" ("user_id", "kind") WHERE ("kind" = ANY (ARRAY['trial'::"text", 'pro'::"text"]));



CREATE INDEX "entitlements_subject_idx" ON "public"."entitlements" USING "btree" ("subject_id");



CREATE INDEX "entitlements_user_idx" ON "public"."entitlements" USING "btree" ("user_id");



CREATE INDEX "gifts_kid_idx" ON "public"."gifts" USING "btree" ("kid_id", "given_at");



CREATE UNIQUE INDEX "gifts_one_open_idx" ON "public"."gifts" USING "btree" ("kid_id") WHERE (("given_at" IS NULL) AND ("streak_days" IS NULL));



CREATE UNIQUE INDEX "gifts_one_open_streak_idx" ON "public"."gifts" USING "btree" ("kid_id") WHERE (("given_at" IS NULL) AND ("streak_days" IS NOT NULL));



CREATE INDEX "lab_progress_lesson_idx" ON "public"."lab_progress" USING "btree" ("lesson_id");



CREATE INDEX "lesson_placements_section_idx" ON "public"."lesson_placements" USING "btree" ("section_id", "position");



CREATE INDEX "lesson_progress_lesson_idx" ON "public"."lesson_progress" USING "btree" ("lesson_id");



CREATE INDEX "lesson_recap_covers_lesson_idx" ON "public"."lesson_recap_covers" USING "btree" ("lesson_id");



CREATE INDEX "lesson_videos_text_tracks_idx" ON "public"."lesson_videos" USING "gin" ("text_tracks" "jsonb_path_ops");



CREATE INDEX "lessons_section_idx" ON "public"."lessons" USING "btree" ("section_id", "position");



CREATE INDEX "notification_events_pending_idx" ON "public"."notification_events" USING "btree" ("created_at") WHERE ("processed_at" IS NULL);



CREATE INDEX "notification_events_processed_idx" ON "public"."notification_events" USING "btree" ("processed_at") WHERE ("processed_at" IS NOT NULL);



CREATE INDEX "notifications_created_idx" ON "public"."notifications" USING "btree" ("created_at");



CREATE INDEX "notifications_kid_idx" ON "public"."notifications" USING "btree" ("kid_id") WHERE ("kid_id" IS NOT NULL);



CREATE INDEX "notifications_unread_idx" ON "public"."notifications" USING "btree" ("user_id") WHERE ("read_at" IS NULL);



CREATE UNIQUE INDEX "notifications_user_dedupe_key" ON "public"."notifications" USING "btree" ("user_id", "dedupe_key");



CREATE INDEX "notifications_user_idx" ON "public"."notifications" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "panel_sessions_user_id_idx" ON "public"."panel_sessions" USING "btree" ("user_id");



CREATE INDEX "placement_questions_lesson_idx" ON "public"."placement_questions" USING "btree" ("lesson_id");



CREATE INDEX "placement_questions_question_idx" ON "public"."placement_questions" USING "btree" ("question_id");



CREATE INDEX "placement_questions_section_idx" ON "public"."placement_questions" USING "btree" ("section_id");



CREATE INDEX "point_events_kid_time_idx" ON "public"."point_events" USING "btree" ("kid_id", "earned_at");



CREATE INDEX "practice_answers_question_idx" ON "public"."practice_answers" USING "btree" ("question_id");



CREATE INDEX "profiles_parent_id_idx" ON "public"."profiles" USING "btree" ("parent_id");



CREATE INDEX "profiles_role_idx" ON "public"."profiles" USING "btree" ("role");



CREATE INDEX "push_tickets_created_idx" ON "public"."push_tickets" USING "btree" ("created_at");



CREATE INDEX "push_tickets_user_idx" ON "public"."push_tickets" USING "btree" ("user_id");



CREATE INDEX "push_tokens_token_idx" ON "public"."push_tokens" USING "btree" ("token");



CREATE INDEX "question_help_question_idx" ON "public"."question_help" USING "btree" ("question_id");



CREATE INDEX "question_lessons_lesson_idx" ON "public"."question_lessons" USING "btree" ("lesson_id");



CREATE INDEX "questions_created_at_idx" ON "public"."questions" USING "btree" ("created_at" DESC);



CREATE INDEX "questions_created_by_idx" ON "public"."questions" USING "btree" ("created_by");



CREATE INDEX "questions_image_path_idx" ON "public"."questions" USING "btree" ("image_path") WHERE ("image_path" IS NOT NULL);



CREATE INDEX "questions_tags_idx" ON "public"."questions" USING "gin" ("tags");



CREATE INDEX "rate_limits_window_start_idx" ON "public"."rate_limits" USING "btree" ("window_start");



CREATE INDEX "saved_lessons_lesson_idx" ON "public"."saved_lessons" USING "btree" ("lesson_id");



CREATE INDEX "sections_subject_idx" ON "public"."sections" USING "btree" ("subject_id", "position");



CREATE INDEX "subjects_school_year_idx" ON "public"."subjects" USING "btree" ("school_year", "position");



CREATE UNIQUE INDEX "subscriptions_one_live_per_family" ON "public"."subscriptions" USING "btree" ("parent_id") WHERE ("status" = ANY (ARRAY['active'::"text", 'in_grace'::"text", 'billing_retry'::"text"]));



CREATE INDEX "subscriptions_parent_idx" ON "public"."subscriptions" USING "btree" ("parent_id");



CREATE INDEX "subscriptions_pending_plan_idx" ON "public"."subscriptions" USING "btree" ("pending_plan_id");



CREATE INDEX "subscriptions_plan_idx" ON "public"."subscriptions" USING "btree" ("plan_id");



CREATE UNIQUE INDEX "subscriptions_provider_ref_key" ON "public"."subscriptions" USING "btree" ("provider", "provider_ref") WHERE ("provider_ref" IS NOT NULL);



CREATE INDEX "verified_sessions_user_id_idx" ON "public"."verified_sessions" USING "btree" ("user_id");



CREATE UNIQUE INDEX "whatsapp_steps_phone_key" ON "public"."whatsapp_steps" USING "btree" ("phone_e164");



COMMENT ON INDEX "public"."whatsapp_steps_phone_key" IS 'A verified WhatsApp number belongs to one account. Pending numbers are not unique on purpose.';



CREATE OR REPLACE TRIGGER "app_settings_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."app_settings" FOR EACH ROW EXECUTE FUNCTION "public"."audit_settings_change"();



CREATE OR REPLACE TRIGGER "app_settings_check" BEFORE INSERT OR UPDATE ON "public"."app_settings" FOR EACH ROW EXECUTE FUNCTION "public"."check_app_setting"();



CREATE OR REPLACE TRIGGER "app_settings_consent_text" AFTER INSERT OR UPDATE ON "public"."app_settings" FOR EACH ROW WHEN (("new"."key" = 'consent.guardian'::"text")) EXECUTE FUNCTION "public"."record_consent_text"();



CREATE OR REPLACE TRIGGER "app_settings_updated_at" BEFORE UPDATE ON "public"."app_settings" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "assessment_questions_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."assessment_questions" FOR EACH ROW EXECUTE FUNCTION "public"."audit_question_change"();



CREATE CONSTRAINT TRIGGER "assessment_questions_key_revealed" AFTER INSERT OR UPDATE OF "question_id", "assessment_id" ON "public"."assessment_questions" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION "public"."check_exam_key_revealed"();



CREATE OR REPLACE TRIGGER "assessment_questions_kind_apart" BEFORE INSERT OR UPDATE ON "public"."assessment_questions" FOR EACH ROW EXECUTE FUNCTION "public"."check_question_kind"();



CREATE OR REPLACE TRIGGER "assessments_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."assessments" FOR EACH ROW EXECUTE FUNCTION "public"."audit_content_change"();



CREATE OR REPLACE TRIGGER "assessments_exam_defaults" BEFORE INSERT OR UPDATE ON "public"."assessments" FOR EACH ROW EXECUTE FUNCTION "public"."set_exam_defaults"();



CREATE OR REPLACE TRIGGER "assessments_guard_withdrawn" BEFORE INSERT OR UPDATE ON "public"."assessments" FOR EACH ROW EXECUTE FUNCTION "public"."guard_withdrawn"();



CREATE CONSTRAINT TRIGGER "assessments_key_revealed" AFTER INSERT OR UPDATE OF "published", "kind" ON "public"."assessments" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION "public"."check_exam_key_revealed"();



CREATE OR REPLACE TRIGGER "assessments_kind_apart" BEFORE UPDATE OF "kind" ON "public"."assessments" FOR EACH ROW EXECUTE FUNCTION "public"."check_question_kind"();



CREATE OR REPLACE TRIGGER "assessments_remember_hidden" AFTER UPDATE OF "published" ON "public"."assessments" FOR EACH ROW WHEN (("old"."published" AND (NOT "new"."published") AND ("new"."lesson_id" IS NULL))) EXECUTE FUNCTION "public"."remember_hidden_content"();



CREATE OR REPLACE TRIGGER "assessments_updated_at" BEFORE UPDATE ON "public"."assessments" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "attachments_daily_limit" BEFORE INSERT ON "public"."attachments" FOR EACH ROW EXECUTE FUNCTION "public"."attachments_daily_limit"();



CREATE OR REPLACE TRIGGER "attachments_notify" AFTER INSERT ON "public"."attachments" FOR EACH ROW EXECUTE FUNCTION "public"."notify_attachment_added"();



CREATE OR REPLACE TRIGGER "attachments_queue_file" AFTER DELETE ON "public"."attachments" FOR EACH ROW EXECUTE FUNCTION "public"."queue_storage_deletion"();



CREATE OR REPLACE TRIGGER "attempts_drop_exam_draft" AFTER UPDATE OF "status" ON "public"."attempts" FOR EACH ROW WHEN ((("old"."status" = 'in_progress'::"public"."attempt_status") AND ("new"."status" <> 'in_progress'::"public"."attempt_status"))) EXECUTE FUNCTION "public"."drop_exam_draft"();



CREATE OR REPLACE TRIGGER "attempts_exam_limit" BEFORE INSERT ON "public"."attempts" FOR EACH ROW EXECUTE FUNCTION "public"."check_exam_attempt_limit"();



CREATE OR REPLACE TRIGGER "attempts_notify" AFTER INSERT OR UPDATE OF "status" ON "public"."attempts" FOR EACH ROW EXECUTE FUNCTION "public"."notify_exam_result"();



CREATE OR REPLACE TRIGGER "attempts_points" AFTER INSERT OR UPDATE OF "status" ON "public"."attempts" FOR EACH ROW EXECUTE FUNCTION "public"."points_for_quiz"();



CREATE OR REPLACE TRIGGER "attempts_streak" AFTER INSERT OR UPDATE OF "status" ON "public"."attempts" FOR EACH ROW WHEN ((("new"."status" = 'submitted'::"public"."attempt_status") AND ("new"."score" > (0)::numeric))) EXECUTE FUNCTION "public"."points_for_streak"();



CREATE OR REPLACE TRIGGER "class_members_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."class_members" FOR EACH ROW EXECUTE FUNCTION "public"."audit_class_change"();



CREATE OR REPLACE TRIGGER "class_members_check_roles" BEFORE INSERT OR UPDATE OF "kid_id" ON "public"."class_members" FOR EACH ROW EXECUTE FUNCTION "public"."check_class_roles"();



CREATE OR REPLACE TRIGGER "classes_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."classes" FOR EACH ROW EXECUTE FUNCTION "public"."audit_class_change"();



CREATE OR REPLACE TRIGGER "classes_check_roles" BEFORE INSERT OR UPDATE OF "teacher_id" ON "public"."classes" FOR EACH ROW EXECUTE FUNCTION "public"."check_class_roles"();



CREATE OR REPLACE TRIGGER "classes_updated_at" BEFORE UPDATE ON "public"."classes" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "consent_texts_append_only" BEFORE DELETE OR UPDATE ON "public"."consent_texts" FOR EACH ROW EXECUTE FUNCTION "public"."refuse_consent_text_change"();



CREATE OR REPLACE TRIGGER "consents_hash" BEFORE INSERT OR UPDATE ON "public"."consents" FOR EACH ROW EXECUTE FUNCTION "public"."set_consent_hash"();



CREATE OR REPLACE TRIGGER "consents_tell_parent" AFTER INSERT ON "public"."consents" FOR EACH ROW WHEN ((("new"."method" = 'admin'::"text") AND ("new"."kid_id" IS NOT NULL))) EXECUTE FUNCTION "public"."tell_parent_of_kid"();



CREATE OR REPLACE TRIGGER "content_sources_updated_at" BEFORE UPDATE ON "public"."content_sources" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "content_unit_tests_updated_at" BEFORE UPDATE ON "public"."content_unit_tests" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "daily_questions_points" AFTER UPDATE OF "is_correct" ON "public"."daily_questions" FOR EACH ROW EXECUTE FUNCTION "public"."points_for_challenge"();



CREATE OR REPLACE TRIGGER "daily_questions_streak" AFTER UPDATE OF "is_correct" ON "public"."daily_questions" FOR EACH ROW WHEN (("new"."is_correct" IS NOT NULL)) EXECUTE FUNCTION "public"."points_for_streak"();



CREATE OR REPLACE TRIGGER "family_billing_updated_at" BEFORE UPDATE ON "public"."family_billing" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "lesson_placements_check" BEFORE INSERT OR UPDATE ON "public"."lesson_placements" FOR EACH ROW EXECUTE FUNCTION "public"."check_lesson_placement"();



CREATE OR REPLACE TRIGGER "lesson_progress_points" AFTER INSERT OR UPDATE OF "completed_at" ON "public"."lesson_progress" FOR EACH ROW EXECUTE FUNCTION "public"."points_for_lesson"();



CREATE OR REPLACE TRIGGER "lesson_progress_streak" AFTER INSERT OR UPDATE OF "completed_at" ON "public"."lesson_progress" FOR EACH ROW WHEN (("new"."completed_at" IS NOT NULL)) EXECUTE FUNCTION "public"."points_for_streak"();



CREATE OR REPLACE TRIGGER "lesson_progress_updated_at" BEFORE UPDATE ON "public"."lesson_progress" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "lesson_recap_covers_check" BEFORE INSERT OR UPDATE ON "public"."lesson_recap_covers" FOR EACH ROW EXECUTE FUNCTION "public"."check_lesson_recap_cover"();



CREATE OR REPLACE TRIGGER "lesson_videos_queue_captions" AFTER DELETE OR UPDATE OF "text_tracks" ON "public"."lesson_videos" FOR EACH ROW EXECUTE FUNCTION "public"."queue_storage_deletion"();



CREATE OR REPLACE TRIGGER "lesson_videos_updated_at" BEFORE UPDATE ON "public"."lesson_videos" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "lessons_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."audit_content_change"();



CREATE OR REPLACE TRIGGER "lessons_free_by_admin_insert" BEFORE INSERT ON "public"."lessons" FOR EACH ROW WHEN ("new"."is_free") EXECUTE FUNCTION "public"."lesson_free_by_admin"();



CREATE OR REPLACE TRIGGER "lessons_free_by_admin_update" BEFORE UPDATE OF "is_free" ON "public"."lessons" FOR EACH ROW WHEN (("new"."is_free" IS DISTINCT FROM "old"."is_free")) EXECUTE FUNCTION "public"."lesson_free_by_admin"();



CREATE OR REPLACE TRIGGER "lessons_guard_withdrawn" BEFORE INSERT OR UPDATE ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."guard_withdrawn"();



CREATE OR REPLACE TRIGGER "lessons_notify" AFTER INSERT OR UPDATE OF "status" ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."notify_lesson_published"();



CREATE OR REPLACE TRIGGER "lessons_prune_placements" AFTER UPDATE OF "section_id" ON "public"."lessons" FOR EACH ROW WHEN (("old"."section_id" IS DISTINCT FROM "new"."section_id")) EXECUTE FUNCTION "public"."prune_lesson_placements"();



CREATE OR REPLACE TRIGGER "lessons_published_at" BEFORE INSERT OR UPDATE OF "status" ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."set_lesson_published_at"();



CREATE OR REPLACE TRIGGER "lessons_queue_images" AFTER DELETE ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."queue_storage_deletion"();



CREATE OR REPLACE TRIGGER "lessons_remember_hidden" AFTER UPDATE OF "status" ON "public"."lessons" FOR EACH ROW WHEN ((("old"."status" = 'published'::"public"."lesson_status") AND ("new"."status" = 'draft'::"public"."lesson_status"))) EXECUTE FUNCTION "public"."remember_hidden_content"();



CREATE OR REPLACE TRIGGER "lessons_updated_at" BEFORE UPDATE ON "public"."lessons" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "notification_prefs_updated_at" BEFORE UPDATE ON "public"."notification_prefs" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "plans_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."plans" FOR EACH ROW EXECUTE FUNCTION "public"."audit_plan_change"();



CREATE OR REPLACE TRIGGER "practice_answers_points" AFTER INSERT OR UPDATE OF "is_correct" ON "public"."practice_answers" FOR EACH ROW EXECUTE FUNCTION "public"."points_for_mistake"();



CREATE OR REPLACE TRIGGER "practice_answers_streak" AFTER INSERT OR UPDATE OF "is_correct" ON "public"."practice_answers" FOR EACH ROW WHEN ("new"."is_correct") EXECUTE FUNCTION "public"."points_for_streak"();



CREATE OR REPLACE TRIGGER "profiles_family_kid_limit" BEFORE INSERT OR UPDATE OF "parent_id", "role" ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."check_family_kid_limit"();



CREATE OR REPLACE TRIGGER "profiles_parent_keeps_role" BEFORE UPDATE OF "role" ON "public"."profiles" FOR EACH ROW WHEN ((("old"."role" = ANY (ARRAY['parent'::"public"."app_role", 'admin'::"public"."app_role"])) AND ("new"."role" IS DISTINCT FROM "old"."role"))) EXECUTE FUNCTION "public"."parent_keeps_role"();



CREATE OR REPLACE TRIGGER "profiles_school_year" BEFORE INSERT OR UPDATE OF "role", "school_year" ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."profiles_school_year"();



CREATE OR REPLACE TRIGGER "profiles_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "push_tokens_updated_at" BEFORE UPDATE ON "public"."push_tokens" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "question_keys_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."question_keys" FOR EACH ROW EXECUTE FUNCTION "public"."audit_question_change"();



CREATE OR REPLACE TRIGGER "question_keys_updated_at" BEFORE UPDATE ON "public"."question_keys" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "questions_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."questions" FOR EACH ROW EXECUTE FUNCTION "public"."audit_question_change"();



CREATE OR REPLACE TRIGGER "questions_queue_image" AFTER DELETE OR UPDATE OF "image_path" ON "public"."questions" FOR EACH ROW EXECUTE FUNCTION "public"."queue_storage_deletion"();



CREATE OR REPLACE TRIGGER "questions_updated_at" BEFORE UPDATE ON "public"."questions" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "sections_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."audit_content_change"();



CREATE OR REPLACE TRIGGER "sections_ever_published" BEFORE INSERT OR UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."set_ever_published"();



CREATE OR REPLACE TRIGGER "sections_prune_placements" AFTER UPDATE OF "subject_id" ON "public"."sections" FOR EACH ROW WHEN (("old"."subject_id" IS DISTINCT FROM "new"."subject_id")) EXECUTE FUNCTION "public"."prune_lesson_placements"();



CREATE OR REPLACE TRIGGER "sections_updated_at" BEFORE UPDATE ON "public"."sections" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "subjects_audit" AFTER INSERT OR DELETE OR UPDATE ON "public"."subjects" FOR EACH ROW EXECUTE FUNCTION "public"."audit_content_change"();



CREATE OR REPLACE TRIGGER "subjects_ever_published" BEFORE INSERT OR UPDATE ON "public"."subjects" FOR EACH ROW EXECUTE FUNCTION "public"."set_ever_published"();



CREATE OR REPLACE TRIGGER "subjects_updated_at" BEFORE UPDATE ON "public"."subjects" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "subscriptions_updated_at" BEFORE UPDATE ON "public"."subscriptions" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "whatsapp_steps_end_reset_ticket" AFTER DELETE OR UPDATE OF "phone_e164" ON "public"."whatsapp_steps" FOR EACH ROW EXECUTE FUNCTION "public"."end_reset_ticket"();



ALTER TABLE ONLY "public"."assessment_questions"
    ADD CONSTRAINT "assessment_questions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."assessment_questions"
    ADD CONSTRAINT "assessment_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."assessments"
    ADD CONSTRAINT "assessments_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."assessments"
    ADD CONSTRAINT "assessments_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attempt_answers"
    ADD CONSTRAINT "attempt_answers_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "public"."attempts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attempt_answers"
    ADD CONSTRAINT "attempt_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."attempts"
    ADD CONSTRAINT "attempts_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."attempts"
    ADD CONSTRAINT "attempts_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."billing_intents"
    ADD CONSTRAINT "billing_intents_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."billing_intents"
    ADD CONSTRAINT "billing_intents_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."billing_intents"
    ADD CONSTRAINT "billing_intents_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."billing_payments"
    ADD CONSTRAINT "billing_payments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."billing_payments"
    ADD CONSTRAINT "billing_payments_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."billing_payments"
    ADD CONSTRAINT "billing_payments_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."class_members"
    ADD CONSTRAINT "class_members_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."class_members"
    ADD CONSTRAINT "class_members_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."classes"
    ADD CONSTRAINT "classes_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."classes"
    ADD CONSTRAINT "classes_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."consents"
    ADD CONSTRAINT "consents_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."consents"
    ADD CONSTRAINT "consents_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."consents"
    ADD CONSTRAINT "consents_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."consents"
    ADD CONSTRAINT "consents_text_version_fkey" FOREIGN KEY ("text_version") REFERENCES "public"."consent_texts"("version");



ALTER TABLE ONLY "public"."content_sources"
    ADD CONSTRAINT "content_sources_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."content_unit_tests"
    ADD CONSTRAINT "content_unit_tests_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."daily_questions"
    ADD CONSTRAINT "daily_questions_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "public"."attempts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."daily_questions"
    ADD CONSTRAINT "daily_questions_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."daily_questions"
    ADD CONSTRAINT "daily_questions_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."daily_questions"
    ADD CONSTRAINT "daily_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."device_codes"
    ADD CONSTRAINT "device_codes_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."device_codes"
    ADD CONSTRAINT "device_codes_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."email_changes"
    ADD CONSTRAINT "email_changes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."entitlements"
    ADD CONSTRAINT "entitlements_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."entitlements"
    ADD CONSTRAINT "entitlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."exam_drafts"
    ADD CONSTRAINT "exam_drafts_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "public"."attempts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."family_billing"
    ADD CONSTRAINT "family_billing_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."gifts"
    ADD CONSTRAINT "gifts_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."kid_sessions"
    ADD CONSTRAINT "kid_sessions_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lab_progress"
    ADD CONSTRAINT "lab_progress_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lab_progress"
    ADD CONSTRAINT "lab_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_placements"
    ADD CONSTRAINT "lesson_placements_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_placements"
    ADD CONSTRAINT "lesson_placements_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_progress"
    ADD CONSTRAINT "lesson_progress_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_progress"
    ADD CONSTRAINT "lesson_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_recap_covers"
    ADD CONSTRAINT "lesson_recap_covers_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_recap_covers"
    ADD CONSTRAINT "lesson_recap_covers_recap_id_fkey" FOREIGN KEY ("recap_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lesson_videos"
    ADD CONSTRAINT "lesson_videos_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."lessons"
    ADD CONSTRAINT "lessons_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notification_prefs"
    ADD CONSTRAINT "notification_prefs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."panel_sessions"
    ADD CONSTRAINT "panel_sessions_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "auth"."sessions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."panel_sessions"
    ADD CONSTRAINT "panel_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."parent_sessions"
    ADD CONSTRAINT "parent_sessions_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."password_resets"
    ADD CONSTRAINT "password_resets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."placement_questions"
    ADD CONSTRAINT "placement_questions_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."point_events"
    ADD CONSTRAINT "point_events_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."practice_answers"
    ADD CONSTRAINT "practice_answers_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."practice_answers"
    ADD CONSTRAINT "practice_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."push_tickets"
    ADD CONSTRAINT "push_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."push_tokens"
    ADD CONSTRAINT "push_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."question_help"
    ADD CONSTRAINT "question_help_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "public"."attempts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."question_help"
    ADD CONSTRAINT "question_help_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."question_keys"
    ADD CONSTRAINT "question_keys_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."question_lessons"
    ADD CONSTRAINT "question_lessons_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."question_lessons"
    ADD CONSTRAINT "question_lessons_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."questions"
    ADD CONSTRAINT "questions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."saved_lessons"
    ADD CONSTRAINT "saved_lessons_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."saved_lessons"
    ADD CONSTRAINT "saved_lessons_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."sections"
    ADD CONSTRAINT "sections_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."study_plans"
    ADD CONSTRAINT "study_plans_kid_id_fkey" FOREIGN KEY ("kid_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_pending_plan_id_fkey" FOREIGN KEY ("pending_plan_id") REFERENCES "public"."plans"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."totp_steps"
    ADD CONSTRAINT "totp_steps_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."verified_sessions"
    ADD CONSTRAINT "verified_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."weekly_reports"
    ADD CONSTRAINT "weekly_reports_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."whatsapp_steps"
    ADD CONSTRAINT "whatsapp_steps_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE "public"."app_settings" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "app_settings: admin delete" ON "public"."app_settings" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "app_settings: admin insert" ON "public"."app_settings" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "app_settings: admin update" ON "public"."app_settings" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin")) WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "app_settings: public keys or admin read" ON "public"."app_settings" FOR SELECT TO "authenticated" USING (("is_public" OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."assessment_questions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "assessment_questions: editor delete" ON "public"."assessment_questions" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessment_questions: editor insert" ON "public"."assessment_questions" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessment_questions: editor read" ON "public"."assessment_questions" FOR SELECT TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessment_questions: editor update" ON "public"."assessment_questions" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



ALTER TABLE "public"."assessments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "assessments: editor delete" ON "public"."assessments" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessments: editor insert" ON "public"."assessments" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessments: editor update" ON "public"."assessments" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "assessments: published or editor read" ON "public"."assessments" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_editor"() AS "is_editor") OR ("published" AND (
CASE
    WHEN ("lesson_id" IS NOT NULL) THEN ("lesson_id" = ANY (( SELECT "public"."live_lesson_ids"() AS "live_lesson_ids")::"uuid"[]))
    WHEN ("section_id" IS NOT NULL) THEN ("section_id" = ANY (( SELECT "public"."live_exam_section_ids"() AS "live_exam_section_ids")::"uuid"[]))
    ELSE true
END OR ("id" = ANY (( SELECT "public"."my_open_assessment_ids"() AS "my_open_assessment_ids")::"uuid"[]))))));



ALTER TABLE "public"."attachments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "attachments: author or admin removes links" ON "public"."attachments" FOR DELETE TO "authenticated" USING ((("kind" = 'link'::"public"."attachment_kind") AND "public"."can_remove_attachment"("created_by")));



CREATE POLICY "attachments: scoped read" ON "public"."attachments" FOR SELECT TO "authenticated" USING ("public"."can_read_attachment"("lesson_id", "class_id", "kid_id", "created_by"));



CREATE POLICY "attachments: staff add links" ON "public"."attachments" FOR INSERT TO "authenticated" WITH CHECK ((("kind" = 'link'::"public"."attachment_kind") AND ("created_by" = ( SELECT "auth"."uid"() AS "uid")) AND "public"."can_add_attachment"("lesson_id", "class_id", "kid_id")));



ALTER TABLE "public"."attempt_answers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "attempt_answers: kid, parent, teacher, admin read" ON "public"."attempt_answers" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_admin"() AS "is_admin") OR ("attempt_id" IN ( SELECT "a"."id"
   FROM "public"."attempts" "a"
  WHERE ("a"."kid_id" = ANY (( SELECT "public"."visible_kid_ids"() AS "visible_kid_ids")::"uuid"[]))))));



ALTER TABLE "public"."attempts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "attempts: kid, parent, teacher, admin read" ON "public"."attempts" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_admin"() AS "is_admin") OR ("kid_id" = ANY (( SELECT "public"."visible_kid_ids"() AS "visible_kid_ids")::"uuid"[]))));



ALTER TABLE "public"."audit_log" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "audit_log: admin read" ON "public"."audit_log" FOR SELECT TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



ALTER TABLE "public"."billing_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."billing_intents" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."billing_payments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "billing_payments: parent and admin read" ON "public"."billing_payments" FOR SELECT TO "authenticated" USING ((("parent_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."class_members" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "class_members: admin delete" ON "public"."class_members" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "class_members: admin insert" ON "public"."class_members" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "class_members: admin update" ON "public"."class_members" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin")) WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "class_members: insert while teachers are on" ON "public"."class_members" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."teachers_on"() AS "teachers_on"));



CREATE POLICY "class_members: kid, parent, teacher, admin read" ON "public"."class_members" FOR SELECT TO "authenticated" USING ((( SELECT "public"."can_see_kid"("class_members"."kid_id") AS "can_see_kid") OR ( SELECT "public"."teaches_class"("class_members"."class_id") AS "teaches_class")));



CREATE POLICY "class_members: update while teachers are on" ON "public"."class_members" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (true) WITH CHECK (( SELECT "public"."teachers_on"() AS "teachers_on"));



ALTER TABLE "public"."classes" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "classes: admin delete" ON "public"."classes" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "classes: admin insert" ON "public"."classes" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "classes: admin update" ON "public"."classes" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin")) WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "classes: insert while teachers are on" ON "public"."classes" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."teachers_on"() AS "teachers_on"));



CREATE POLICY "classes: teacher, members, admin read" ON "public"."classes" FOR SELECT TO "authenticated" USING ((("teacher_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."in_class"("classes"."id") AS "in_class") OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."consent_texts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "consent_texts: admin read" ON "public"."consent_texts" FOR SELECT TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



ALTER TABLE "public"."consents" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "consents: parent and admin read" ON "public"."consents" FOR SELECT TO "authenticated" USING ((("parent_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."content_narration_sources" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."content_publish_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."content_sources" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."content_unit_tests" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."daily_questions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."device_codes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."email_changes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."email_codes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."entitlements" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "entitlements: owner, parent, admin read" ON "public"."entitlements" FOR SELECT TO "authenticated" USING ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_parent_of"("entitlements"."user_id") AS "is_parent_of") OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."exam_drafts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."family_billing" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "family_billing: parent and admin read" ON "public"."family_billing" FOR SELECT TO "authenticated" USING ((("parent_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."gifts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."kid_sessions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "kid_sessions: kid, parent, admin read" ON "public"."kid_sessions" FOR SELECT TO "authenticated" USING ((("kid_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_parent_of"("kid_sessions"."kid_id") AS "is_parent_of") OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."lab_progress" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."lesson_placements" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "lesson_placements: editor delete" ON "public"."lesson_placements" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_placements: editor insert" ON "public"."lesson_placements" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_placements: editor update" ON "public"."lesson_placements" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_placements: read with the lesson and unit" ON "public"."lesson_placements" FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM "public"."lessons" "l"
  WHERE ("l"."id" = "lesson_placements"."lesson_id"))) AND (EXISTS ( SELECT 1
   FROM "public"."sections" "s"
  WHERE ("s"."id" = "lesson_placements"."section_id")))));



ALTER TABLE "public"."lesson_progress" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "lesson_progress: kid, parent, teacher, admin read" ON "public"."lesson_progress" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_admin"() AS "is_admin") OR ("kid_id" = ANY (( SELECT "public"."visible_kid_ids"() AS "visible_kid_ids")::"uuid"[]))));



ALTER TABLE "public"."lesson_recap_covers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "lesson_recap_covers: editor delete" ON "public"."lesson_recap_covers" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_recap_covers: editor insert" ON "public"."lesson_recap_covers" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_recap_covers: editor update" ON "public"."lesson_recap_covers" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lesson_recap_covers: read with both lessons" ON "public"."lesson_recap_covers" FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM "public"."lessons" "l"
  WHERE ("l"."id" = "lesson_recap_covers"."recap_id"))) AND (EXISTS ( SELECT 1
   FROM "public"."lessons" "l"
  WHERE ("l"."id" = "lesson_recap_covers"."lesson_id")))));



ALTER TABLE "public"."lesson_videos" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "lesson_videos: live or editor read" ON "public"."lesson_videos" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_editor"() AS "is_editor") OR ("lesson_id" = ANY (( SELECT "public"."live_lesson_ids"() AS "live_lesson_ids")::"uuid"[]))));



ALTER TABLE "public"."lessons" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "lessons: editor delete" ON "public"."lessons" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lessons: editor insert" ON "public"."lessons" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lessons: editor update" ON "public"."lessons" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "lessons: live or editor read" ON "public"."lessons" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_editor"() AS "is_editor") OR ("id" = ANY (( SELECT "public"."live_lesson_ids"() AS "live_lesson_ids")::"uuid"[]))));



ALTER TABLE "public"."notification_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notification_prefs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "notification_prefs: own insert" ON "public"."notification_prefs" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notification_prefs: own read" ON "public"."notification_prefs" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notification_prefs: own update" ON "public"."notification_prefs" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "notifications: own mark read" ON "public"."notifications" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "notifications: own read" ON "public"."notifications" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."panel_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."parent_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."password_resets" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."placement_questions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."plans" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "plans: active or admin read" ON "public"."plans" FOR SELECT TO "authenticated" USING ((("active" AND (( SELECT "public"."current_app_role"() AS "current_app_role") IS DISTINCT FROM 'kid'::"public"."app_role")) OR ( SELECT "public"."is_admin"() AS "is_admin")));



CREATE POLICY "plans: admin delete" ON "public"."plans" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "plans: admin insert" ON "public"."plans" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



CREATE POLICY "plans: admin update" ON "public"."plans" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_admin"() AS "is_admin")) WITH CHECK (( SELECT "public"."is_admin"() AS "is_admin"));



ALTER TABLE "public"."point_events" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."practice_answers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles: own display name, adults" ON "public"."profiles" FOR UPDATE TO "authenticated" USING ((("id" = ( SELECT "auth"."uid"() AS "uid")) AND ("role" <> 'kid'::"public"."app_role"))) WITH CHECK ((("id" = ( SELECT "auth"."uid"() AS "uid")) AND ("role" <> 'kid'::"public"."app_role")));



CREATE POLICY "profiles: self, family, teacher, admin read" ON "public"."profiles" FOR SELECT TO "authenticated" USING ((("id" = ( SELECT "auth"."uid"() AS "uid")) OR ("id" = ANY (( SELECT "public"."visible_kid_ids"() AS "visible_kid_ids")::"uuid"[])) OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."push_tickets" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."push_tokens" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "push_tokens: own delete" ON "public"."push_tokens" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "push_tokens: own read" ON "public"."push_tokens" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."question_help" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."question_keys" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "question_keys: editor delete" ON "public"."question_keys" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "question_keys: editor insert" ON "public"."question_keys" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "question_keys: editor read" ON "public"."question_keys" FOR SELECT TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "question_keys: editor update" ON "public"."question_keys" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



ALTER TABLE "public"."question_lessons" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."questions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "questions: editor delete" ON "public"."questions" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "questions: editor insert" ON "public"."questions" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "questions: editor read" ON "public"."questions" FOR SELECT TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "questions: editor update" ON "public"."questions" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



ALTER TABLE "public"."rate_limits" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."saved_lessons" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "saved_lessons: a kid saves a live lesson" ON "public"."saved_lessons" FOR INSERT TO "authenticated" WITH CHECK ((("kid_id" = ( SELECT "auth"."uid"() AS "uid")) AND (( SELECT "public"."current_app_role"() AS "current_app_role") = 'kid'::"public"."app_role") AND "public"."lesson_is_live"("lesson_id")));



CREATE POLICY "saved_lessons: own delete" ON "public"."saved_lessons" FOR DELETE TO "authenticated" USING (("kid_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "saved_lessons: own read" ON "public"."saved_lessons" FOR SELECT TO "authenticated" USING (("kid_id" = ( SELECT "auth"."uid"() AS "uid")));



ALTER TABLE "public"."sections" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "sections: editor delete" ON "public"."sections" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "sections: editor insert" ON "public"."sections" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "sections: editor update" ON "public"."sections" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "sections: live or editor read" ON "public"."sections" FOR SELECT TO "authenticated" USING ((( SELECT "public"."is_editor"() AS "is_editor") OR ("id" = ANY (( SELECT "public"."live_section_ids"() AS "live_section_ids")::"uuid"[]))));



ALTER TABLE "public"."storage_deletions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "strong_session" ON "public"."assessment_questions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."assessments" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."attachments" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."attempt_answers" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."attempts" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."audit_log" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."billing_events" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."billing_intents" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."billing_payments" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."class_members" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."classes" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."consent_texts" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."consents" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."content_narration_sources" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."content_publish_tokens" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."content_sources" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."content_unit_tests" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."daily_questions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."device_codes" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."email_changes" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."email_codes" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."entitlements" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."exam_drafts" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."family_billing" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."gifts" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."kid_sessions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lab_progress" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lesson_placements" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lesson_progress" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lesson_recap_covers" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lesson_videos" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."lessons" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."notification_events" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."notification_prefs" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."notifications" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."panel_sessions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."parent_sessions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."password_resets" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."placement_questions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."plans" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."point_events" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."practice_answers" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."push_tickets" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."push_tokens" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."question_help" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."question_keys" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."question_lessons" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."questions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."rate_limits" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."saved_lessons" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."sections" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."storage_deletions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."study_plans" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."subjects" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."subscriptions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."totp_steps" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."trial_memory" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."verified_sessions" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."weekly_reports" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session" ON "public"."whatsapp_steps" AS RESTRICTIVE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_delete" ON "public"."app_settings" AS RESTRICTIVE FOR DELETE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_delete" ON "public"."profiles" AS RESTRICTIVE FOR DELETE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_insert" ON "public"."app_settings" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_insert" ON "public"."profiles" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_read" ON "public"."app_settings" AS RESTRICTIVE FOR SELECT TO "authenticated" USING (("is_public" OR ( SELECT "public"."strong_session"() AS "strong_session")));



CREATE POLICY "strong_session_read" ON "public"."profiles" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ((("id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."strong_session"() AS "strong_session")));



CREATE POLICY "strong_session_update" ON "public"."app_settings" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



CREATE POLICY "strong_session_update" ON "public"."profiles" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (( SELECT "public"."strong_session"() AS "strong_session")) WITH CHECK (( SELECT "public"."strong_session"() AS "strong_session"));



ALTER TABLE "public"."study_plans" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "study_plans: kid, parent, teacher, admin read" ON "public"."study_plans" FOR SELECT TO "authenticated" USING (( SELECT "public"."can_see_kid"("study_plans"."kid_id") AS "can_see_kid"));



ALTER TABLE "public"."subjects" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "subjects: editor delete" ON "public"."subjects" FOR DELETE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "subjects: editor insert" ON "public"."subjects" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "subjects: editor update" ON "public"."subjects" FOR UPDATE TO "authenticated" USING (( SELECT "public"."is_editor"() AS "is_editor")) WITH CHECK (( SELECT "public"."is_editor"() AS "is_editor"));



CREATE POLICY "subjects: published or editor read" ON "public"."subjects" FOR SELECT TO "authenticated" USING (("published" OR ( SELECT "public"."is_editor"() AS "is_editor")));



ALTER TABLE "public"."subscriptions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "subscriptions: parent and admin read" ON "public"."subscriptions" FOR SELECT TO "authenticated" USING ((("parent_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "public"."is_admin"() AS "is_admin")));



ALTER TABLE "public"."totp_steps" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."trial_memory" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."verified_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."weekly_reports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."whatsapp_steps" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_attachment_kids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_attachment_kids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_attachment_kids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_find_kids"("p_query" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_find_kids"("p_query" "text") TO "service_role";
GRANT ALL ON FUNCTION "public"."admin_find_kids"("p_query" "text") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."admin_people"("p_search" "text", "p_role" "public"."app_role", "p_id" "uuid", "p_parent" "uuid", "p_limit" integer, "p_offset" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_people"("p_search" "text", "p_role" "public"."app_role", "p_id" "uuid", "p_parent" "uuid", "p_limit" integer, "p_offset" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_people"("p_search" "text", "p_role" "public"."app_role", "p_id" "uuid", "p_parent" "uuid", "p_limit" integer, "p_offset" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_question_misses"("p_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_question_misses"("p_limit" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_question_misses"("p_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_section_usage"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_section_usage"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_section_usage"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_set_deactivated"("p_user" "uuid", "p_deactivated" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_set_deactivated"("p_user" "uuid", "p_deactivated" boolean) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_set_deactivated"("p_user" "uuid", "p_deactivated" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_set_lessons_free"("p_free" boolean, "p_lesson" "uuid", "p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_set_lessons_free"("p_free" boolean, "p_lesson" "uuid", "p_section" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_set_lessons_free"("p_free" boolean, "p_lesson" "uuid", "p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_usage_summary"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_usage_summary"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_usage_summary"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."assert_can_see_kid"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assert_can_see_kid"("p_kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."assert_can_see_kid"("p_kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."assert_parent_of"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assert_parent_of"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."assert_strong_user"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assert_strong_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."assert_strong_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."assessment_is_live"("p_assessment" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assessment_is_live"("p_assessment" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."attachment_may_add"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."attachment_may_add"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."attachment_may_read"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."attachment_may_read"("p_user" "uuid", "p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."attachment_may_remove"("p_user" "uuid", "p_created_by" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."attachment_may_remove"("p_user" "uuid", "p_created_by" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."attachments_daily_limit"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."attachments_daily_limit"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."audit_class_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."audit_class_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."audit_content_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."audit_content_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."audit_plan_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."audit_plan_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."audit_question_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."audit_question_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."audit_settings_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."audit_settings_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."auth_lock_check"("p_kind" "text", "p_subject" "uuid", "p_valid" boolean, "p_max" integer, "p_lock_s" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."auth_lock_check"("p_kind" "text", "p_subject" "uuid", "p_valid" boolean, "p_max" integer, "p_lock_s" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."award_points"("p_kid" "uuid", "p_kind" "text", "p_ref" "text", "p_points" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."award_points"("p_kid" "uuid", "p_kind" "text", "p_ref" "text", "p_points" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."can_access_lesson"("user" "uuid", "lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_access_lesson"("user" "uuid", "lesson" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."can_access_section"("user" "uuid", "section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_access_section"("user" "uuid", "section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."can_add_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_add_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."can_add_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."can_finish_attempt"("user" "uuid", "attempt" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_finish_attempt"("user" "uuid", "attempt" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."can_read_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_read_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."can_read_attachment"("p_lesson" "uuid", "p_class" "uuid", "p_kid" "uuid", "p_created_by" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."can_remove_attachment"("p_created_by" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_remove_attachment"("p_created_by" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."can_remove_attachment"("p_created_by" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."can_see_attempt"("attempt" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_see_attempt"("attempt" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."can_see_attempt"("attempt" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."can_see_kid"("kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_see_kid"("kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."can_see_kid"("kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."chapter_exam_best_pct"("p_kid" "uuid", "p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."chapter_exam_best_pct"("p_kid" "uuid", "p_section" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."chapter_exam_best_pct"("p_kid" "uuid", "p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."chapter_exam_bests"("p_kids" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."chapter_grades"("p_kids" "uuid"[], "p_subject" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."chapter_labs"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."chapter_labs"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."chapter_labs"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_app_setting"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_app_setting"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_class_roles"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_class_roles"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_exam_attempt_limit"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_exam_attempt_limit"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_exam_key_revealed"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_exam_key_revealed"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_family_kid_limit"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_family_kid_limit"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_lesson_placement"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_lesson_placement"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_lesson_recap_cover"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_lesson_recap_cover"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_question_kind"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_question_kind"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."check_rate_limit"("key" "text", "max" integer, "window_s" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."check_rate_limit"("key" "text", "max" integer, "window_s" integer) TO "service_role";



GRANT ALL ON TABLE "public"."notification_events" TO "service_role";



REVOKE ALL ON FUNCTION "public"."claim_notification_events"("p_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."claim_notification_events"("p_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."claim_parent_session"("p_parent" "uuid", "p_session" "uuid", "p_device" "text", "p_platform" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."claim_parent_session"("p_parent" "uuid", "p_session" "uuid", "p_device" "text", "p_platform" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."complete_lessons_only"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."complete_lessons_only"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."complete_lessons_only"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."lesson_is_complete"("p_lesson" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_mistakes_ok"("p" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_mistakes_ok"("p" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."lesson_mistakes_ok"("p" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."live_lesson_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."live_lesson_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."live_lesson_ids"() TO "service_role";



GRANT ALL ON TABLE "public"."assessments" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."assessments" TO "authenticated";



GRANT ALL ON TABLE "public"."attempts" TO "service_role";
GRANT SELECT ON TABLE "public"."attempts" TO "authenticated";



GRANT ALL ON TABLE "public"."lesson_progress" TO "service_role";
GRANT SELECT ON TABLE "public"."lesson_progress" TO "authenticated";



GRANT ALL ON TABLE "public"."lesson_videos" TO "service_role";
GRANT SELECT ON TABLE "public"."lesson_videos" TO "authenticated";



GRANT ALL ON TABLE "public"."lessons" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."lessons" TO "authenticated";



GRANT ALL ON TABLE "public"."profiles" TO "service_role";
GRANT SELECT ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("display_name") ON TABLE "public"."profiles" TO "authenticated";



GRANT ALL ON TABLE "public"."sections" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."sections" TO "authenticated";



GRANT ALL ON TABLE "public"."subjects" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."subjects" TO "authenticated";



GRANT ALL ON TABLE "public"."v_completable_lessons" TO "service_role";
GRANT SELECT ON TABLE "public"."v_completable_lessons" TO "authenticated";



GRANT ALL ON TABLE "public"."v_lesson_progress" TO "service_role";
GRANT SELECT ON TABLE "public"."v_lesson_progress" TO "authenticated";



REVOKE ALL ON FUNCTION "public"."class_lesson_progress"("p_class" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."class_lesson_progress"("p_class" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."class_lesson_progress"("p_class" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."class_progress_by_kid"("p_class" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."class_progress_by_kid"("p_class" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."class_progress_by_kid"("p_class" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."clear_password_lock"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."clear_password_lock"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."coming_soon_lessons"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."coming_soon_placements"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."completable"("l" "public"."lessons") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."completable"("l" "public"."lessons") TO "authenticated";
GRANT ALL ON FUNCTION "public"."completable"("l" "public"."lessons") TO "service_role";



REVOKE ALL ON FUNCTION "public"."complete_kid_sign_in"("p_code" "uuid", "p_kid" "uuid", "p_device" "text", "p_session" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."complete_kid_sign_in"("p_code" "uuid", "p_kid" "uuid", "p_device" "text", "p_session" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."complete_lesson_ids"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."confirm_second_step"("p_user" "uuid", "p_method" "text", "p_first_only" boolean, "p_last_step" bigint, "p_pending" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."confirm_second_step"("p_user" "uuid", "p_method" "text", "p_first_only" boolean, "p_last_step" bigint, "p_pending" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."consent_sha256"("p_text" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."consent_sha256"("p_text" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."content_open_for"("user" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."content_open_for"("user" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."current_app_role"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."current_app_role"() TO "service_role";
GRANT ALL ON FUNCTION "public"."current_app_role"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."daily_pool"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."daily_pool"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."discard_lesson_import"("p_lesson_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."discard_lesson_import"("p_lesson_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."discard_lesson_import"("p_lesson_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."dispatch_notifications_if_due"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."dispatch_notifications_if_due"() TO "service_role";



GRANT ALL ON TABLE "public"."daily_questions" TO "service_role";



REVOKE ALL ON FUNCTION "public"."draw_daily_questions"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."draw_daily_questions"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."draw_placement"("p_kid" "uuid", "p_book" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."draw_placement"("p_kid" "uuid", "p_book" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."drop_exam_draft"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."drop_exam_draft"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."email_code_locked_for"("p_address" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."email_code_locked_for"("p_address" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."end_reset_ticket"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."end_reset_ticket"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."end_session"("p_user" "uuid", "p_session" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."end_session"("p_user" "uuid", "p_session" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."end_sign_up_name"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."end_sign_up_name"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."end_sign_up_password"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."end_sign_up_password"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."exam_key_revealed"("p_exam" "uuid", "p_question" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."exam_key_revealed"("p_exam" "uuid", "p_question" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."exam_only_section_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."exam_only_section_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."exam_only_section_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."family_billing_state"("p_parent" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."family_billing_state"("p_parent" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."family_max_kids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."family_max_kids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."find_kid_code"("p_hash" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."find_kid_code"("p_hash" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."find_parent_by_phone"("p_phone" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."find_parent_by_phone"("p_phone" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."finish_new_kid"("p_kid" "uuid", "p_details" "jsonb") FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."fresh_question_assessments"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."fresh_question_assessments"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."fresh_question_assessments"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean) TO "authenticated";
GRANT ALL ON FUNCTION "public"."give_gift"("p_kid" "uuid", "p_streak" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."grant_free_week"("p_parent" "uuid", "p_kid" "uuid", "p_memory" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."grant_free_week"("p_parent" "uuid", "p_kid" "uuid", "p_memory" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."guard_call"("p_user" "uuid", "p_session" "uuid", "p_roles" "public"."app_role"[], "p_allow_weak" boolean, "p_key" "text", "p_limits" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."guard_call"("p_user" "uuid", "p_session" "uuid", "p_roles" "public"."app_role"[], "p_allow_weak" boolean, "p_key" "text", "p_limits" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."guard_kid_auth_user"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."guard_kid_auth_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."guard_withdrawn"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."guard_withdrawn"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_new_user"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_user_app_metadata"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_user_app_metadata"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."hidden_exam_attempt_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."hidden_exam_attempt_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."hidden_exam_attempt_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."hook_password_verification_attempt"("event" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."hook_password_verification_attempt"("event" "jsonb") TO "service_role";
GRANT ALL ON FUNCTION "public"."hook_password_verification_attempt"("event" "jsonb") TO "supabase_auth_admin";



REVOKE ALL ON FUNCTION "public"."housekeeping_if_due"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."housekeeping_if_due"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."import_content_lesson"("p_source_key" "text", "p_section_id" "uuid", "p_pack" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."import_content_lesson"("p_source_key" "text", "p_section_id" "uuid", "p_pack" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."import_lesson_pack"("p_section_id" "uuid", "p_pack" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."import_lesson_pack"("p_section_id" "uuid", "p_pack" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."import_lesson_pack"("p_section_id" "uuid", "p_pack" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."import_lesson_pack_with_refs"("p_section_id" "uuid", "p_pack" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."import_lesson_pack_with_refs"("p_section_id" "uuid", "p_pack" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."import_lesson_pack_with_refs"("p_section_id" "uuid", "p_pack" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."in_class"("class" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."in_class"("class" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."in_class"("class" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."inbox_kinds"("p_kinds" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."inbox_kinds"("p_kinds" "text"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."inbox_kinds"("p_kinds" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."invite_target"("p_email" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."invite_target"("p_email" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."invoke_scheduled_function"("p_name" "text", "p_body" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."invoke_scheduled_function"("p_name" "text", "p_body" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."is_admin"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."is_admin"() TO "service_role";
GRANT ALL ON FUNCTION "public"."is_admin"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."is_editor"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."is_editor"() TO "service_role";
GRANT ALL ON FUNCTION "public"."is_editor"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."is_parent_of"("kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."is_parent_of"("kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."is_parent_of"("kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."issue_device_code"("p_kid" "uuid", "p_parent" "uuid", "p_hash" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."issue_device_code"("p_kid" "uuid", "p_parent" "uuid", "p_hash" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."issue_kid_code"("p_kid" "uuid", "p_by" "uuid", "p_hash" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."issue_kid_code"("p_kid" "uuid", "p_by" "uuid", "p_hash" "text") TO "service_role";



GRANT ALL ON TABLE "public"."v_attempt_history" TO "service_role";
GRANT SELECT ON TABLE "public"."v_attempt_history" TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_attempt_history"("p_kid" "uuid", "p_lesson" "uuid", "p_limit" integer, "p_before" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_attempt_history"("p_kid" "uuid", "p_lesson" "uuid", "p_limit" integer, "p_before" timestamp with time zone) TO "service_role";
GRANT ALL ON FUNCTION "public"."kid_attempt_history"("p_kid" "uuid", "p_lesson" "uuid", "p_limit" integer, "p_before" timestamp with time zone) TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_consent"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_consent"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_consent"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_has_access"("kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_has_access"("kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_labs"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_labs"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_labs"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_lesson_placements"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_lesson_placements"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_lesson_placements"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_lesson_progress"("p_kid" "uuid", "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_lesson_progress"("p_kid" "uuid", "p_subject" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."kid_lesson_progress"("p_kid" "uuid", "p_subject" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_mistake_chapters"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_mistakes"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_mistakes"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_mistakes"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_outline"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_outline"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_outline"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kid_rewards"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_rewards"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_rewards"("p_kid" "uuid") TO "service_role";



GRANT ALL ON TABLE "public"."lesson_placements" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."lesson_placements" TO "authenticated";



GRANT ALL ON TABLE "public"."v_section_progress" TO "service_role";
GRANT SELECT ON TABLE "public"."v_section_progress" TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_section_progress"("p_kid" "uuid", "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_section_progress"("p_kid" "uuid", "p_subject" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."kid_section_progress"("p_kid" "uuid", "p_subject" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_study_days"("p_kid" "uuid", "p_zone" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."subject_progress_of_kids"("p_kids" "uuid"[]) TO "service_role";



GRANT ALL ON TABLE "public"."v_subject_progress" TO "service_role";
GRANT SELECT ON TABLE "public"."v_subject_progress" TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_subject_progress"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_subject_progress"("p_kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."kid_subject_progress"("p_kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_time_spent"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_time_spent"("p_kid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_time_spent"("p_kid" "uuid") TO "service_role";



GRANT ALL ON TABLE "public"."v_unit_test_progress" TO "service_role";
GRANT SELECT ON TABLE "public"."v_unit_test_progress" TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kid_unit_test_progress"("p_kid" "uuid", "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kid_unit_test_progress"("p_kid" "uuid", "p_subject" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."kid_unit_test_progress"("p_kid" "uuid", "p_subject" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."kids_progress_summary"("p_class" "uuid", "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."kids_progress_summary"("p_class" "uuid", "p_subject" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."kids_progress_summary"("p_class" "uuid", "p_subject" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."kids_who_can_open"("p_lesson" "uuid") FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."lesson_completable"("p_lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_completable"("p_lesson" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."lesson_completable"("p_lesson" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_free_by_admin"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_free_by_admin"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_is_live"("lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_is_live"("lesson" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."lesson_is_live"("lesson" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."lesson_is_published"("p_lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_is_published"("p_lesson" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_missing_parts"("p_lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_missing_parts"("p_lesson" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_open_to"("user" "uuid", "lesson" "uuid", "shown" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_open_to"("user" "uuid", "lesson" "uuid", "shown" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."lesson_progress_of_kids"("p_kids" "uuid"[], "p_subject" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."lessons_of_questions"("p_questions" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."lessons_of_questions"("p_questions" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."listed_section_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."listed_section_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."listed_section_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."live_exam_section_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."live_exam_section_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."live_exam_section_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."live_section_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."live_section_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."live_section_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."mark_notifications_read"("p_ids" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."mark_notifications_read"("p_ids" "uuid"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."mark_notifications_read"("p_ids" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."may_have_kids"("p_role" "public"."app_role") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."may_have_kids"("p_role" "public"."app_role") TO "service_role";



REVOKE ALL ON FUNCTION "public"."missing_parts"("l" "public"."lessons") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."missing_parts"("l" "public"."lessons") TO "authenticated";
GRANT ALL ON FUNCTION "public"."missing_parts"("l" "public"."lessons") TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_access"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_access"() TO "service_role";
GRANT ALL ON FUNCTION "public"."my_access"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."my_daily_challenge"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_daily_challenge"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."my_daily_challenge"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_notification_prefs"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_notification_prefs"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."my_notification_prefs"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_notifications"("p_limit" integer, "p_before" timestamp with time zone, "p_kinds" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_notifications"("p_limit" integer, "p_before" timestamp with time zone, "p_kinds" "text"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."my_notifications"("p_limit" integer, "p_before" timestamp with time zone, "p_kinds" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_open_assessment_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_open_assessment_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."my_open_assessment_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_placement"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_placement"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."my_placement"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."my_session_replaced"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."my_session_replaced"() TO "service_role";
GRANT ALL ON FUNCTION "public"."my_session_replaced"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."note_account_change"("p_user" "uuid", "p_kind" "text", "p_data" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."note_account_change"("p_user" "uuid", "p_kind" "text", "p_data" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."notification_audience"("p_kind" "text", "p_entity" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."notification_audience"("p_kind" "text", "p_entity" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."notification_audience_list"("p_kind" "text", "p_entity" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."notification_audience_list"("p_kind" "text", "p_entity" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."notify_attachment_added"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."notify_attachment_added"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."notify_exam_result"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."notify_exam_result"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."notify_lesson_published"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."notify_lesson_published"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."open_mistakes"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."open_mistakes"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."pack_assessment_items"("p_pack" "jsonb", "p_kind" "text", "p_refs" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."pack_assessment_items"("p_pack" "jsonb", "p_kind" "text", "p_refs" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."pack_assessment_items"("p_pack" "jsonb", "p_kind" "text", "p_refs" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."panel_access"("p_touch" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."panel_access"("p_touch" boolean) TO "service_role";
GRANT ALL ON FUNCTION "public"."panel_access"("p_touch" boolean) TO "authenticated";



REVOKE ALL ON FUNCTION "public"."panel_idle_limit"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."panel_idle_limit"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."parent_keeps_role"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."parent_keeps_role"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."parent_second_step"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."parent_second_step"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."parent_session_proven"("p_parent" "uuid", "p_session" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."parent_session_proven"("p_parent" "uuid", "p_session" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_for_challenge"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_for_challenge"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_for_lesson"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_for_lesson"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_for_mistake"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_for_mistake"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_for_quiz"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_for_quiz"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_for_streak"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_for_streak"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."points_left"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."points_left"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."profiles_school_year"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."profiles_school_year"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."prune_lesson_placements"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."prune_lesson_placements"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."prune_old_rows"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."prune_old_rows"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."prune_second_steps"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."prune_second_steps"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."publish_content_lesson"("p_lesson_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."publish_content_lesson"("p_lesson_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."publish_unit_test"("p_assessment_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."publish_unit_test"("p_assessment_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."purge_auth_audit"("p_users" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."purge_auth_audit"("p_users" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."questions_met"("p_assessment" "uuid", "p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."questions_met"("p_assessment" "uuid", "p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."queue_storage_deletion"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."queue_storage_deletion"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."raise_notification_event"("p_kind" "text", "p_entity" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."raise_notification_event"("p_kind" "text", "p_entity" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."rate_limit_count"("p_key" "text", "p_window_s" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."rate_limit_count"("p_key" "text", "p_window_s" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."recompute_family_access"("parent" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."recompute_family_access"("parent" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."record_answers"("p_attempt" "uuid", "p_answers" "jsonb", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."record_answers"("p_attempt" "uuid", "p_answers" "jsonb", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."record_consent_text"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."record_consent_text"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."record_lesson_progress"("p_kid" "uuid", "p_lesson" "uuid", "p_watched_s" integer, "p_watched_pct" numeric, "p_position_s" integer, "p_completed_at" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."record_lesson_progress"("p_kid" "uuid", "p_lesson" "uuid", "p_watched_s" integer, "p_watched_pct" numeric, "p_position_s" integer, "p_completed_at" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."record_new_kid"("p_kid" "uuid", "p_by" "uuid", "p_school_year" integer, "p_version" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."record_new_kid"("p_kid" "uuid", "p_by" "uuid", "p_school_year" integer, "p_version" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."refuse_consent_text_change"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."refuse_consent_text_change"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."register_push_token"("p_token" "text", "p_platform" "public"."push_platform") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."register_push_token"("p_token" "text", "p_platform" "public"."push_platform") TO "authenticated";
GRANT ALL ON FUNCTION "public"."register_push_token"("p_token" "text", "p_platform" "public"."push_platform") TO "service_role";



REVOKE ALL ON FUNCTION "public"."release_rate_limit"("p_key" "text", "p_window_s" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."release_rate_limit"("p_key" "text", "p_window_s" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."remember_family_trials"("p_parent" "uuid", "p_memory" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."remember_family_trials"("p_parent" "uuid", "p_memory" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."remember_hidden_content"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."remember_hidden_content"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean) TO "authenticated";
GRANT ALL ON FUNCTION "public"."remove_gift"("p_kid" "uuid", "p_streak" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."remove_second_step"("p_user" "uuid", "p_method" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."remove_second_step"("p_user" "uuid", "p_method" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."reorder_content"("p_kind" "text", "p_ids" "uuid"[], "p_parent" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reorder_content"("p_kind" "text", "p_ids" "uuid"[], "p_parent" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."reorder_content"("p_kind" "text", "p_ids" "uuid"[], "p_parent" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."require_admin"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."require_admin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."require_admin"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."reset_second_step"("p_user" "uuid", "p_admin" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reset_second_step"("p_user" "uuid", "p_admin" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."restore_content_lesson"("p_lesson_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."restore_content_lesson"("p_lesson_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."restore_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."restore_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."restore_kid_code"("p_code" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."restore_kid_code"("p_code" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."restore_unit_test"("p_assessment_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."restore_unit_test"("p_assessment_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."revoke_sessions"("p_user" "uuid", "p_keep" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."revoke_sessions"("p_user" "uuid", "p_keep" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_assessment"("p_assessment" "jsonb", "p_questions" "jsonb", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_assessment"("p_assessment" "jsonb", "p_questions" "jsonb", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) TO "authenticated";
GRANT ALL ON FUNCTION "public"."save_assessment"("p_assessment" "jsonb", "p_questions" "jsonb", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_email_code"("p_address" "text", "p_code_hash" "text", "p_expires_at" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_email_code"("p_address" "text", "p_code_hash" "text", "p_expires_at" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_exam_draft"("p_attempt" "uuid", "p_answers" "jsonb", "p_at" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_exam_draft"("p_attempt" "uuid", "p_answers" "jsonb", "p_at" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."save_lab_progress"("p_slug" "text", "p_done" integer, "p_total" integer, "p_tasks" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_pack_assessments"("p_lesson" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_pack_assessments"("p_lesson" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."save_pack_assessments"("p_lesson" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_pack_questions"("p_pack" "jsonb", "p_refs" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_pack_questions"("p_pack" "jsonb", "p_refs" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."save_pack_questions"("p_pack" "jsonb", "p_refs" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_question"("p_question" "jsonb", "p_answer_key" "jsonb", "p_solution_md" "text", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_question"("p_question" "jsonb", "p_answer_key" "jsonb", "p_solution_md" "text", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) TO "authenticated";
GRANT ALL ON FUNCTION "public"."save_question"("p_question" "jsonb", "p_answer_key" "jsonb", "p_solution_md" "text", "p_id" "uuid", "p_expected_updated_at" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."save_watch"("p_kid" "uuid", "p_lesson" "uuid", "p_ranges" "jsonb", "p_position_s" integer, "p_rate" numeric, "p_slack_s" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."save_watch"("p_kid" "uuid", "p_lesson" "uuid", "p_ranges" "jsonb", "p_position_s" integer, "p_rate" numeric, "p_slack_s" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."score_attempt"("p_attempt" "uuid", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."score_attempt"("p_attempt" "uuid", "p_close" "public"."attempt_status", "p_at" timestamp with time zone, "p_void" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."second_step_locked"("p_user" "uuid", "p_method" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."second_step_locked"("p_user" "uuid", "p_method" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."second_step_try"("p_user" "uuid", "p_method" "text", "p_valid" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."second_step_try"("p_user" "uuid", "p_method" "text", "p_valid" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_exam_is_live"("p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_exam_is_live"("p_section" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."section_exam_is_live"("p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_is_free"("p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_is_free"("p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_is_live"("section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_is_live"("section" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."section_is_live"("section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_is_published"("p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_is_published"("p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_lesson_ids"("p_section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_lesson_ids"("p_section" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."section_open_to"("user" "uuid", "section" "uuid", "shown" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."section_open_to"("user" "uuid", "section" "uuid", "shown" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."session_proved_email"("p_user" "uuid", "p_session" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."session_proved_email"("p_user" "uuid", "p_session" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."session_strength"("p_user" "uuid", "p_session" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."session_strength"("p_user" "uuid", "p_session" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_consent_hash"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_consent_hash"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_ever_published"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_ever_published"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_exam_defaults"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_exam_defaults"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_exam_plan"("p_date" "date", "p_book" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_gift"("p_kid" "uuid", "p_title" "text", "p_points" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."set_lesson_published_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_lesson_published_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_lesson_published_at"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_notification_prefs"("p_push" boolean, "p_weekly_email" boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_notification_prefs"("p_push" boolean, "p_weekly_email" boolean) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_notification_prefs"("p_push" boolean, "p_weekly_email" boolean) TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_recap_covers"("p_recap" "uuid", "p_lessons" "uuid"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_recap_covers"("p_recap" "uuid", "p_lessons" "uuid"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_streak_gift"("p_kid" "uuid", "p_title" "text", "p_days" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_study_reminder"("p_kid" "uuid", "p_days" integer[], "p_minute" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_unit_test_lessons"("p_unit_key" "text", "p_lessons" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_unit_test_lessons"("p_unit_key" "text", "p_lessons" "jsonb") TO "service_role";



GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_weekly_goal"("p_goal" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_weekly_goal"("p_goal" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_weekly_goal"("p_goal" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."setting_int"("p_key" "text", "p_default" integer, "p_min" integer, "p_max" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."setting_int"("p_key" "text", "p_default" integer, "p_min" integer, "p_max" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."storage_cleanup_batch"("p_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."storage_cleanup_batch"("p_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."storage_cleanup_done"("p_buckets" "text"[], "p_paths" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."storage_cleanup_done"("p_buckets" "text"[], "p_paths" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."storage_cleanup_failed"("p_buckets" "text"[], "p_paths" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."storage_cleanup_failed"("p_buckets" "text"[], "p_paths" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."storage_path_in_use"("p_bucket" "text", "p_path" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."storage_path_in_use"("p_bucket" "text", "p_path" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."streak_to"("p_kid" "uuid", "p_last" "date") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."streak_to"("p_kid" "uuid", "p_last" "date") TO "service_role";



REVOKE ALL ON FUNCTION "public"."streak_with_today"("p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."streak_with_today"("p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."strong_session"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."strong_session"() TO "service_role";
GRANT ALL ON FUNCTION "public"."strong_session"() TO "authenticated";



REVOKE ALL ON FUNCTION "public"."study_days_of"("p_kid" "uuid", "p_zone" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."study_days_of"("p_kid" "uuid", "p_zone" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."study_zone"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."study_zone"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."sync_lesson_pack"("p_lesson_id" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."sync_lesson_pack"("p_lesson_id" "uuid", "p_pack" "jsonb", "p_refs" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."sync_unit_test"("p_unit_key" "text", "p_section_id" "uuid", "p_test" "jsonb", "p_items" "jsonb", "p_test_hash" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."sync_unit_test"("p_unit_key" "text", "p_section_id" "uuid", "p_test" "jsonb", "p_items" "jsonb", "p_test_hash" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."teachers_on"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."teachers_on"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."teachers_on"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."teaches_class"("class" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."teaches_class"("class" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."teaches_class"("class" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."teaches_kid"("kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."teaches_kid"("kid" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."teaches_kid"("kid" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."tell_parent_of_kid"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."tell_parent_of_kid"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."try_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."try_email_code"("p_address" "text", "p_code_hash" "text", "p_try" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."unread_notification_count"("p_kinds" "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."unread_notification_count"("p_kinds" "text"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."unread_notification_count"("p_kinds" "text"[]) TO "service_role";



REVOKE ALL ON FUNCTION "public"."unregister_push_token"("p_token" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."unregister_push_token"("p_token" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."unregister_push_token"("p_token" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."use_kid_code"("p_code" "uuid", "p_kid" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."use_kid_code"("p_code" "uuid", "p_kid" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."use_totp_step"("p_user" "uuid", "p_step" bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."use_totp_step"("p_user" "uuid", "p_step" bigint) TO "service_role";



REVOKE ALL ON FUNCTION "public"."video_upload_waits"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."video_upload_waits"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."visible_kid_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."visible_kid_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."visible_kid_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_apply"("p_provider" "text", "p_event_id" "text", "p_environment" "text", "p_txn" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_apply"("p_provider" "text", "p_event_id" "text", "p_environment" "text", "p_txn" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_failed"("p_provider" "text", "p_txn" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_failed"("p_provider" "text", "p_txn" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_interval"("p_plan" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_interval"("p_plan" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_paid_intent"("p_provider" "text", "p_environment" "text", "p_txn" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_paid_intent"("p_provider" "text", "p_environment" "text", "p_txn" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_refunded"("p_provider" "text", "p_parent" "uuid", "p_txn" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_refunded"("p_provider" "text", "p_parent" "uuid", "p_txn" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_renewed"("p_provider" "text", "p_txn" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_renewed"("p_provider" "text", "p_txn" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."web_billing_schedule"("p_parent" "uuid", "p_subscription" "uuid", "p_action" "text", "p_plan" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."web_billing_schedule"("p_parent" "uuid", "p_subscription" "uuid", "p_action" "text", "p_plan" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."weekly_kid_summary"("p_kids" "uuid"[], "p_since" timestamp with time zone, "p_until" timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."weekly_kid_summary"("p_kids" "uuid"[], "p_since" timestamp with time zone, "p_until" timestamp with time zone) TO "service_role";



REVOKE ALL ON FUNCTION "public"."weekly_report_candidates"("p_week" "date", "p_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."weekly_report_candidates"("p_week" "date", "p_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."withdraw_content_lesson"("p_lesson_id" "uuid", "p_reason" "text", "p_on" "date") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."withdraw_content_lesson"("p_lesson_id" "uuid", "p_reason" "text", "p_on" "date") TO "service_role";



REVOKE ALL ON FUNCTION "public"."withdraw_unit_test"("p_assessment_id" "uuid", "p_reason" "text", "p_on" "date") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."withdraw_unit_test"("p_assessment_id" "uuid", "p_reason" "text", "p_on" "date") TO "service_role";



REVOKE ALL ON FUNCTION "public"."withdrawn_lesson_ids"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."withdrawn_lesson_ids"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."withdrawn_lesson_ids"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."year_allows_lesson"("user" "uuid", "lesson" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."year_allows_lesson"("user" "uuid", "lesson" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."year_allows_lesson"("user" "uuid", "lesson" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."year_allows_section"("user" "uuid", "section" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."year_allows_section"("user" "uuid", "section" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."year_allows_section"("user" "uuid", "section" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") TO "service_role";
GRANT ALL ON FUNCTION "public"."year_allows_subject"("user" "uuid", "subject" "uuid") TO "authenticated";



GRANT ALL ON TABLE "public"."app_settings" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."app_settings" TO "authenticated";



GRANT ALL ON TABLE "public"."assessment_questions" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."assessment_questions" TO "authenticated";



GRANT ALL ON TABLE "public"."attachments" TO "service_role";
GRANT SELECT,DELETE ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("lesson_id") ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("class_id") ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("kid_id") ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("kind") ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("url") ON TABLE "public"."attachments" TO "authenticated";



GRANT INSERT("note") ON TABLE "public"."attachments" TO "authenticated";



GRANT ALL ON TABLE "public"."attempt_answers" TO "service_role";



GRANT SELECT("attempt_id") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT SELECT("question_id") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT SELECT("answer") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT SELECT("is_correct") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT SELECT("marks_awarded") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT SELECT("answered_at") ON TABLE "public"."attempt_answers" TO "authenticated";



GRANT ALL ON TABLE "public"."audit_log" TO "service_role";
GRANT SELECT ON TABLE "public"."audit_log" TO "authenticated";



GRANT ALL ON TABLE "public"."billing_events" TO "service_role";



GRANT ALL ON TABLE "public"."billing_intents" TO "service_role";



GRANT ALL ON TABLE "public"."billing_payments" TO "service_role";
GRANT SELECT ON TABLE "public"."billing_payments" TO "authenticated";



GRANT ALL ON TABLE "public"."class_members" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."class_members" TO "authenticated";



GRANT ALL ON TABLE "public"."classes" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."classes" TO "authenticated";



GRANT ALL ON TABLE "public"."consent_texts" TO "service_role";
GRANT SELECT ON TABLE "public"."consent_texts" TO "authenticated";



GRANT ALL ON TABLE "public"."consents" TO "service_role";



GRANT SELECT("id") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("parent_id") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("kid_id") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("text_version") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("accepted_at") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("text_sha256") ON TABLE "public"."consents" TO "authenticated";



GRANT SELECT("method") ON TABLE "public"."consents" TO "authenticated";



GRANT ALL ON TABLE "public"."content_narration_sources" TO "service_role";



GRANT ALL ON TABLE "public"."content_publish_tokens" TO "service_role";



GRANT ALL ON TABLE "public"."content_sources" TO "service_role";



GRANT ALL ON TABLE "public"."content_unit_tests" TO "service_role";



GRANT ALL ON TABLE "public"."device_codes" TO "service_role";



GRANT ALL ON TABLE "public"."email_changes" TO "service_role";



GRANT ALL ON TABLE "public"."email_codes" TO "service_role";



GRANT ALL ON TABLE "public"."entitlements" TO "service_role";
GRANT SELECT ON TABLE "public"."entitlements" TO "authenticated";



GRANT ALL ON TABLE "public"."exam_drafts" TO "service_role";



GRANT ALL ON TABLE "public"."family_billing" TO "service_role";
GRANT SELECT ON TABLE "public"."family_billing" TO "authenticated";



GRANT ALL ON TABLE "public"."gifts" TO "service_role";



GRANT ALL ON TABLE "public"."kid_sessions" TO "service_role";
GRANT SELECT ON TABLE "public"."kid_sessions" TO "authenticated";



GRANT ALL ON TABLE "public"."lab_progress" TO "service_role";



GRANT ALL ON TABLE "public"."lesson_recap_covers" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."lesson_recap_covers" TO "authenticated";



GRANT ALL ON TABLE "public"."notification_prefs" TO "service_role";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."notification_prefs" TO "authenticated";



GRANT ALL ON TABLE "public"."notifications" TO "service_role";
GRANT SELECT ON TABLE "public"."notifications" TO "authenticated";



GRANT UPDATE("read_at") ON TABLE "public"."notifications" TO "authenticated";



GRANT ALL ON TABLE "public"."panel_sessions" TO "service_role";



GRANT ALL ON TABLE "public"."parent_sessions" TO "service_role";



GRANT ALL ON TABLE "public"."password_resets" TO "service_role";



GRANT ALL ON TABLE "public"."placement_questions" TO "service_role";



GRANT ALL ON TABLE "public"."plans" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."plans" TO "authenticated";



GRANT ALL ON TABLE "public"."point_events" TO "service_role";



GRANT ALL ON TABLE "public"."practice_answers" TO "service_role";



GRANT ALL ON TABLE "public"."push_tickets" TO "service_role";



GRANT ALL ON TABLE "public"."push_tokens" TO "service_role";
GRANT SELECT,DELETE ON TABLE "public"."push_tokens" TO "authenticated";



GRANT ALL ON TABLE "public"."question_help" TO "service_role";



GRANT ALL ON TABLE "public"."question_keys" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."question_keys" TO "authenticated";



GRANT ALL ON TABLE "public"."question_lessons" TO "service_role";



GRANT ALL ON TABLE "public"."questions" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."questions" TO "authenticated";



GRANT ALL ON TABLE "public"."rate_limits" TO "service_role";



GRANT ALL ON TABLE "public"."saved_lessons" TO "service_role";
GRANT SELECT,DELETE ON TABLE "public"."saved_lessons" TO "authenticated";



GRANT INSERT("lesson_id") ON TABLE "public"."saved_lessons" TO "authenticated";



GRANT ALL ON TABLE "public"."storage_deletions" TO "service_role";



GRANT ALL ON TABLE "public"."study_plans" TO "service_role";
GRANT SELECT ON TABLE "public"."study_plans" TO "authenticated";



GRANT ALL ON TABLE "public"."subscriptions" TO "service_role";
GRANT SELECT ON TABLE "public"."subscriptions" TO "authenticated";



GRANT ALL ON TABLE "public"."totp_steps" TO "service_role";



GRANT ALL ON TABLE "public"."trial_memory" TO "service_role";



GRANT ALL ON TABLE "public"."v_lesson_grades" TO "service_role";
GRANT SELECT ON TABLE "public"."v_lesson_grades" TO "authenticated";



GRANT ALL ON TABLE "public"."verified_sessions" TO "service_role";



GRANT ALL ON TABLE "public"."weekly_reports" TO "service_role";



GRANT ALL ON TABLE "public"."whatsapp_steps" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







