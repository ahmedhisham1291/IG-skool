-- W15 classes: the admin's search for kids, role checks on classes and members, and every
-- change of a class or its members in audit_log.
--
-- Admins write classes and class_members directly under RLS (W02 policies). Signed-in users
-- have no write grant on audit_log, so triggers record the changes with the actor from the
-- session, as for content (docs/adr/0012).

-- Kids for the "add students" search of a class: by username (prefix, case ignored) or by the
-- parent's email (exact, case ignored; parents' emails live in auth.users, which no client
-- reads). Admins with a strong session only. Returns at most 20 active kids.
create function public.admin_find_kids(p_query text)
returns table (kid_id uuid, username text, display_name text, parent_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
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

comment on function public.admin_find_kids(text) is
  'Admins: kids by username prefix or by the parent''s exact email, for class membership (W15).';
revoke all on function public.admin_find_kids(text) from public, anon, authenticated;
grant execute on function public.admin_find_kids(text) to authenticated, service_role;

-- A class is taught by a teacher, and its members are kids. Any other role is refused.
create function public.check_class_roles()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'classes' then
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

revoke execute on function public.check_class_roles() from public, anon, authenticated;

create trigger classes_check_roles before insert or update of teacher_id on public.classes
  for each row execute function public.check_class_roles();
create trigger class_members_check_roles before insert or update of kid_id on public.class_members
  for each row execute function public.check_class_roles();

-- Every change of a class or its members in audit_log. data holds the class name, the teacher
-- or the kid: ids only, no personal data.
create function public.audit_class_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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
      jsonb_build_object('kid_id', v_row ->> 'kid_id')
    );
  end if;
  return null;
end;
$$;

comment on function public.audit_class_change() is
  'Writes each change of classes and class_members to audit_log (W15).';
revoke execute on function public.audit_class_change() from public, anon, authenticated;

create trigger classes_audit after insert or update or delete on public.classes
  for each row execute function public.audit_class_change();
create trigger class_members_audit after insert or update or delete on public.class_members
  for each row execute function public.audit_class_change();
