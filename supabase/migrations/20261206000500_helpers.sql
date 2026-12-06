-- W02 SQL helpers for access rules. All are security definer with an empty search_path,
-- so policies can call them without recursing through RLS.

-- The caller's role, or null when signed out, without a profile, or deactivated.
create function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid()) and p.deactivated_at is null
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = 'admin', false)
$$;

-- True for editors and admins: both manage content.
create function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('editor', 'admin'), false)
$$;

create function public.is_parent_of(kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = 'parent', false)
    and exists (
      select 1 from public.profiles k
      where k.id = kid and k.role = 'kid' and k.parent_id = (select auth.uid())
    )
$$;

create function public.teaches_class(class uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = 'teacher', false)
    and exists (select 1 from public.classes c where c.id = class and c.teacher_id = (select auth.uid()))
$$;

create function public.teaches_kid(kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = 'teacher', false)
    and exists (
      select 1
      from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where cm.kid_id = kid and c.teacher_id = (select auth.uid())
    )
$$;

-- The caller is a kid in the class, or the parent of one.
create function public.in_class(class uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.class_members cm
    where cm.class_id = class
      and ((cm.kid_id = (select auth.uid()) and public.current_app_role() = 'kid') or public.is_parent_of(cm.kid_id))
  )
$$;

-- The kid themselves, their parent, their teacher, or an admin.
create function public.can_see_kid(kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (kid = (select auth.uid()) and coalesce(public.current_app_role() = 'kid', false))
    or public.is_parent_of(kid)
    or public.teaches_kid(kid)
    or public.is_admin()
$$;

create function public.can_see_attempt(attempt uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.attempts a where a.id = attempt and public.can_see_kid(a.kid_id))
$$;

-- A lesson is live when it, its section and its subject are all published.
create function public.lesson_is_live(lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lessons l
    join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id
    where l.id = lesson and l.status = 'published' and s.published and su.published
  )
$$;

-- The one check for session strength (see "Accounts and sign-in" in CLAUDE.md):
-- adults need an aal2 session; a kid needs the session registered in kid_sessions.
create function public.strong_session()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r public.app_role := public.current_app_role();
  claims jsonb := coalesce(auth.jwt(), '{}'::jsonb);
begin
  if r is null then
    return false;
  end if;
  if r = 'kid' then
    return exists (
      select 1 from public.kid_sessions ks
      where ks.kid_id = (select auth.uid())
        and ks.session_id::text = coalesce(claims ->> 'session_id', '')
    );
  end if;
  return coalesce(claims ->> 'aal', '') = 'aal2';
end;
$$;

-- Lesson access for playback-token and start-attempt. Editors and admins may preview
-- anything; everyone else needs a live lesson and the free period (plans are unused).
create function public.can_access_lesson("user" uuid, lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = can_access_lesson."user" and p.deactivated_at is null
      and (
        p.role in ('editor', 'admin')
        or (
          public.lesson_is_live(can_access_lesson.lesson)
          and coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false)
        )
      )
  )
  and exists (select 1 from public.lessons l where l.id = can_access_lesson.lesson)
$$;

-- Fixed-window rate limit. Counts this call and returns true while the count is within max.
create function public.check_rate_limit(key text, max integer, window_s integer)
returns boolean
language sql
volatile
security definer
set search_path = ''
as $$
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

-- Policy helpers: signed-in users only. Function-only helpers: service role only.
revoke all on function
  public.current_app_role(), public.is_admin(), public.is_editor(), public.is_parent_of(uuid),
  public.teaches_class(uuid), public.teaches_kid(uuid), public.in_class(uuid), public.can_see_kid(uuid),
  public.can_see_attempt(uuid), public.lesson_is_live(uuid), public.strong_session(),
  public.can_access_lesson(uuid, uuid), public.check_rate_limit(text, integer, integer)
from public, anon, authenticated;

grant execute on function
  public.current_app_role(), public.is_admin(), public.is_editor(), public.is_parent_of(uuid),
  public.teaches_class(uuid), public.teaches_kid(uuid), public.in_class(uuid), public.can_see_kid(uuid),
  public.can_see_attempt(uuid), public.lesson_is_live(uuid), public.strong_session()
to authenticated, service_role;

grant execute on function public.can_access_lesson(uuid, uuid), public.check_rate_limit(text, integer, integer)
to service_role;
