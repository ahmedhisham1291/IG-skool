-- W204, docs/adr/0117: every chapter and every one-topic lesson of the map is shown, the empty ones
-- as "coming soon". The owner (20 Dec 2026): "Chapter by chapter, I need you to show everything.
-- And keep it empty, and we will fill it chapter by chapter."
--
-- An empty lesson is a published one-topic lesson that cannot be completed yet: no ready video and
-- no published quiz (lesson_completable(), unchanged). Counts, chapter exam locks, grades and the
-- weekly report already count completable lessons only (20261220140000), so nothing there changes.
--
-- 1. lessons.completable: a computed field (PostgREST) over lesson_completable(), so the apps read
--    the one rule instead of repeating it. Runs as the caller: RLS on lessons decides which rows.
-- 2. No "new lesson" notification for a lesson with nothing to do: notification_audience() names
--    no one for a lesson_published event of a lesson that is not completable when it is sent.
--    Everything else of the function is as in 20261209110000.
-- 3. The main books' chapters take the books' own titles, commas included; the units made from
--    folder names are renamed in place so the publishing run finds them by their new titles and
--    every lesson, unit test and kid's progress stays where it is.

create function public.completable(l public.lessons)
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.lesson_completable(l.id)
$$;
revoke all on function public.completable(public.lessons) from public, anon;
grant execute on function public.completable(public.lessons) to authenticated, service_role;
comment on function public.completable(public.lessons) is
  'Computed field lessons.completable: whether the lesson has something to complete (lesson_completable). False for a coming-soon lesson and a recap item (W204, adr 0117).';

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
  where p_kind = 'kid_signed_in' and d.id = p_entity and d.used_at is not null;
$$;

update public.sections s set title = r.new_title
from (values
  ('Learner 7', 'Expressions formulae and equations', 'Expressions, formulae and equations'),
  ('Learner 7', 'Shapes area and volume', 'Shapes, area and volume'),
  ('Learner 8', 'Expressions formulae and equations', 'Expressions, formulae and equations'),
  ('Learner 8', 'Distance area and volume', 'Distance, area and volume')
) as r(book, old_title, new_title)
where s.book = r.book and s.title = r.old_title
  and not exists (
    select 1 from public.sections o
    where o.subject_id = s.subject_id and o.book = r.book and o.title = r.new_title
  );
