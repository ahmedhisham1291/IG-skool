-- Finding B-27: the audience of a new lesson, and of a file on a whole lesson, asked
-- can_access_lesson() for every kid, and the caller asked for the whole list again for every page
-- of 1,000. The lesson's part is the same for every kid: it is now answered once, and the caller
-- takes the list in one answer. Who is told is unchanged (docs/adr/0079, addendum).

-- The set form of can_access_lesson() for kids. content_open_for(null) asks for nobody in
-- particular, so it is true only while the content is open to everyone; for one kid the rest of
-- that rule is kid_has_access(). year_allows_lesson() decides nothing without a signed-in caller
-- (docs/adr/0112), and there is none here. supabase/tests/362 keeps the two forms one.
create function public.kids_who_can_open(p_lesson uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select k.id
  from public.profiles k
  where k.role = 'kid' and k.deactivated_at is null
    and (select public.lesson_is_live(p_lesson))
    and ((select public.content_open_for(null)
        or exists (select 1 from public.lessons l where l.id = p_lesson and l.is_free))
      or public.kid_has_access(k.id))
$$;

comment on function public.kids_who_can_open(uuid) is 'Every active kid can_access_lesson() says yes to for this lesson, the lesson''s part of the rule asked once. For notification_audience(): it names other families'' kids, so no client may call it.';
revoke all on function public.kids_who_can_open(uuid) from public, anon, authenticated, service_role;

create or replace function public.notification_audience(p_kind text, p_entity uuid)
returns table (user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql
stable
security definer
set search_path = ''
as $$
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

-- The whole audience as one JSON value: the Data API cuts rows at max_rows and an answer in pages
-- runs the function once per page, but one value is one run and one moment, never a part.
create function public.notification_audience_list(p_kind text, p_entity uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(a) order by a.user_id, a.recipient, a.kid_id), '[]'::jsonb)
  from public.notification_audience(p_kind, p_entity) a
$$;

comment on function public.notification_audience_list(text, uuid) is 'notification_audience() as one JSON array in a fixed order, for send-notification: whole or an error, never cut at max_rows (docs/adr/0079, addendum).';
revoke all on function public.notification_audience_list(text, uuid) from public, anon, authenticated;
grant execute on function public.notification_audience_list(text, uuid) to service_role;
