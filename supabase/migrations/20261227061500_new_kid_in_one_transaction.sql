-- A-38 (adr 0130): a kid account and its guardian consent are one transaction. Until now
-- create-kid asked Auth for the user and then called record_new_kid(); an answer of Auth lost in
-- between, with a clean-up that failed too, left a kid that no consent covered. Now the functions
-- send what record_new_kid() needs inside the app_metadata of the new user (`new_kid`), and the
-- triggers that make the profile store it all inside the transaction in which Auth makes the user:
-- the year, the consent, the audit row, the parent's notice and the family's paid places.
-- Only the service role can write app_metadata.

create function public.finish_new_kid(p_kid uuid, p_details jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
comment on function public.finish_new_kid(uuid, jsonb) is
  'The triggers on auth.users: stores the consent and the rest of a new kid in the transaction that makes it (adr 0130).';
revoke all on function public.finish_new_kid(uuid, jsonb) from public, anon, authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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

create or replace function public.handle_user_app_metadata()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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

-- The kids such a call may have left behind, removed once: no consent row, and no trace that
-- anybody ever used the account. Whatever has a trace stays, because it may be a real child's.
do $$
declare
  v_kid record;
begin
  for v_kid in
    select k.id, k.parent_id, p.role as parent_role
    from public.profiles k
    join auth.users u on u.id = k.id
    left join public.profiles p on p.id = k.parent_id
    where k.role = 'kid'
      and k.created_at < now() - interval '1 hour'
      and u.email ~ '^kid-[0-9a-f]{32}@kids\.igskool\.invalid$'
      and u.last_sign_in_at is null
      and not exists (select 1 from public.consents c where c.kid_id = k.id)
      and not exists (select 1 from public.audit_log a where a.entity_id = k.id::text or a.actor_id = k.id)
      and not exists (select 1 from public.device_codes d where d.kid_id = k.id)
      and not exists (select 1 from public.kid_sessions s where s.kid_id = k.id)
      and not exists (select 1 from auth.sessions s where s.user_id = k.id)
      and not exists (select 1 from public.class_members m where m.kid_id = k.id)
      and not exists (select 1 from public.lesson_progress l where l.kid_id = k.id)
      and not exists (select 1 from public.attempts t where t.kid_id = k.id)
  loop
    delete from auth.users u where u.id = v_kid.id;
    insert into public.audit_log (actor_id, action, entity, entity_id, data)
    values (null, 'kid.remove_without_consent', 'profiles', v_kid.id::text,
      jsonb_build_object('parent_id', v_kid.parent_id));
    if v_kid.parent_role = 'parent' then
      perform public.recompute_family_access(v_kid.parent_id);
    end if;
  end loop;
end;
$$;
