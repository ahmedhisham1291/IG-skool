-- W242 (docs/adr/0127): a parent can add up to 10 kids (owner, 26 December 2026; it was 8).
-- family.max_kids may now be 1 to 10 and is 10 when missing. A value an admin set to anything
-- but the old default stays. No kid, parent or lesson changes.

create or replace function public.check_app_setting()
returns trigger
language plpgsql
set search_path = ''
as $$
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

create or replace function public.family_max_kids()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select (s.value #>> '{}')::integer from public.app_settings s
     where s.key = 'family.max_kids' and jsonb_typeof(s.value) = 'number'),
    10)
$$;

update public.app_settings set value = '10'::jsonb where key = 'family.max_kids' and value = '8'::jsonb;

-- The free week is cancelled (owner, 26 December 2026): free lessons replace it. No row changes:
-- a free week already given runs to its own end, and the old counts stay as they are.
-- grant_free_week() and remember_family_trials() are still called by the functions deployed
-- before this migration, for the minutes until the new ones are up: they answer "none" and write
-- nothing. A later migration drops them. revoke_free_week() has nothing left to give back.
create or replace function public.grant_free_week(p_parent uuid, p_kid uuid, p_memory text[] default '{}')
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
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
comment on function public.grant_free_week(uuid, uuid, text[]) is
  'Cancelled (adr 0127): gives nothing, only settles the family''s paid places. Service role only.';

create or replace function public.remember_family_trials(p_parent uuid, p_memory text[])
returns integer
language sql
security definer
set search_path = ''
as $$ select 0 $$;
comment on function public.remember_family_trials(uuid, text[]) is
  'Cancelled (adr 0127): remembers nothing. Service role only.';

drop function public.revoke_free_week(uuid, uuid);
