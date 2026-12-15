-- W141 (docs/adr/0085): the free week and the family limit. Nothing changes for users while
-- app_settings.free_period is true: the free week is recorded but every lesson is open anyway,
-- and family.max_kids starts at 8, the limit of today.
--
-- 1. family.max_kids: the family kid limit as a setting (1 to 8), read by check_family_kid_limit().
-- 2. family_billing_state(): a family's billing facts in one read (billing-state, create-kid).
-- 3. grant_free_week(): create-kid gives a new kid its free week while the family has one left
--    (3 for life, kept when a kid is deleted; a deleted family's count comes back from
--    trial_memory when the new parent matches one of its keyed hashes).
-- 4. remember_family_trials(): delete-family keeps the count under keyed hashes for 12 months.
-- All three functions: service role only.

insert into public.app_settings (key, value, is_public) values ('family.max_kids', '8'::jsonb, true)
on conflict (key) do nothing;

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
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 1 and 8
       or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric) then
      raise exception 'family.max_kids must be a whole number from 1 to 8' using errcode = '23514';
    end if;
    new.is_public := true;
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

-- The limit of a family; 8 (MAX_KIDS_PER_FAMILY in packages/shared) while the setting is missing.
create function public.family_max_kids()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select (s.value #>> '{}')::integer from public.app_settings s
     where s.key = 'family.max_kids' and jsonb_typeof(s.value) = 'number'),
    8)
$$;
revoke all on function public.family_max_kids() from public, anon, authenticated;
grant execute on function public.family_max_kids() to service_role;

create or replace function public.check_family_kid_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer := public.family_max_kids();
begin
  if new.role <> 'kid' or new.parent_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.parent_id is not distinct from old.parent_id
     and new.role = old.role then
    return new;
  end if;
  perform 1 from public.profiles p where p.id = new.parent_id for update;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;

-- A family's facts: the switch, the limit, free weeks used, the live subscription and each kid
-- (creation order) with its free week end and current access. No prices.
create function public.family_billing_state(p_parent uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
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
comment on function public.family_billing_state(uuid) is
  'A family''s billing facts for billing-state and create-kid (adr 0085). Null for a non-parent. Service role only.';
revoke all on function public.family_billing_state(uuid) from public, anon, authenticated;
grant execute on function public.family_billing_state(uuid) to service_role;

-- Gives a new kid its free week while the family has one left. A family seen for the first time
-- starts from the most used of any unexpired trial_memory hash it matches. Returns the end of the
-- free week, or null when none is left.
create function public.grant_free_week(p_parent uuid, p_kid uuid, p_memory text[] default '{}')
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_used smallint;
  v_until timestamptz := now() + interval '7 days';
begin
  if not exists (
    select 1 from public.profiles k
    join public.profiles p on p.id = k.parent_id and p.role = 'parent'
    where k.id = p_kid and k.role = 'kid' and k.parent_id = p_parent
  ) then
    raise exception 'not a kid of this parent' using errcode = '22023';
  end if;
  insert into public.family_billing (parent_id, trials_used)
  values (p_parent, coalesce((
    select max(m.used) from public.trial_memory m
    where m.hash = any(coalesce(p_memory, '{}')) and m.expires_at > now()), 0))
  on conflict (parent_id) do nothing;
  select f.trials_used into v_used from public.family_billing f where f.parent_id = p_parent for update;
  if v_used >= 3 or exists (select 1 from public.entitlements e where e.user_id = p_kid and e.kind = 'trial') then
    return null;
  end if;
  update public.family_billing set trials_used = v_used + 1 where parent_id = p_parent;
  insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
  values (p_kid, null, 'free_week', 'trial', now(), v_until);
  return v_until;
end;
$$;
comment on function public.grant_free_week(uuid, uuid, text[]) is
  'create-kid: the kid''s free week while the family has used fewer than 3 (adr 0085). Service role only.';
revoke all on function public.grant_free_week(uuid, uuid, text[]) from public, anon, authenticated;
grant execute on function public.grant_free_week(uuid, uuid, text[]) to service_role;

-- delete-family, before the family goes: keeps its free weeks used under each keyed hash for 12
-- months (the higher count wins), and drops expired hashes. Nothing is kept for a family that
-- used none.
create function public.remember_family_trials(p_parent uuid, p_memory text[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_used smallint := coalesce((select f.trials_used from public.family_billing f where f.parent_id = p_parent), 0);
  v_count integer := 0;
begin
  delete from public.trial_memory m where m.expires_at <= now();
  if v_used = 0 then
    return 0;
  end if;
  insert into public.trial_memory (hash, used, expires_at)
  select distinct h, v_used, now() + interval '12 months'
  from unnest(coalesce(p_memory, '{}')) as h
  where h ~ '^[0-9a-f]{64}$'
  on conflict (hash) do update
    set used = greatest(public.trial_memory.used, excluded.used), expires_at = excluded.expires_at;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
comment on function public.remember_family_trials(uuid, text[]) is
  'delete-family: keeps the family''s free weeks used under keyed hashes for 12 months (adr 0085). Service role only.';
revoke all on function public.remember_family_trials(uuid, text[]) from public, anon, authenticated;
grant execute on function public.remember_family_trials(uuid, text[]) to service_role;
