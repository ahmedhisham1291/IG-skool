-- Review 26 Dec night, B-25: with feature.teachers off (docs/adr/0124) the restrictive policies of
-- 20261226200000 refused inserts only. An admin's session could still put another kid into an
-- existing membership, or give a class another teacher, by an update. Both are now refused while
-- the switch is off. Renaming a class, taking its teacher off, and deleting still work.

-- The switch, read in one place. It runs with the caller's rights: the key is public.
create function public.teachers_on()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (select s.value = 'true'::jsonb from public.app_settings s where s.key = 'feature.teachers'), false)
$$;
revoke all on function public.teachers_on() from public, anon;
grant execute on function public.teachers_on() to authenticated, service_role;

alter policy "classes: insert while teachers are on" on public.classes
  with check ((select public.teachers_on()));
alter policy "class_members: insert while teachers are on" on public.class_members
  with check ((select public.teachers_on()));
-- `using (true)`: the update is refused with an error, not skipped without a word.
create policy "class_members: update while teachers are on" on public.class_members
  as restrictive for update to authenticated
  using (true)
  with check ((select public.teachers_on()));

-- A policy cannot compare the old teacher with the new one, so the trigger does. As in
-- 20261207230000 but for the first test.
create or replace function public.check_class_roles()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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

-- An updated membership is recorded with the kid and the class it had before. As in
-- 20261207230000 but for the data of a member row.
create or replace function public.audit_class_change()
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
