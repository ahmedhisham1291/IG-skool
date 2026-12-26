-- Parents sign in with email and password only, and have one live session in total, on the phone
-- app or on the website (docs/adr/0132). session_strength() stays the one check: for a parent it
-- now asks two things, that the session is proven and that it is the parent's one session.

-- The second step of parents: off for the launch (the owner's decision). A missing or odd value
-- reads as on, so losing the row never opens an account. A value already set is kept.
insert into public.app_settings (key, value, is_public)
values ('feature.parent_second_step', 'false'::jsonb, true)
on conflict (key) do nothing;

create function public.parent_second_step()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select s.value <> 'false'::jsonb from public.app_settings s where s.key = 'feature.parent_second_step'),
    true)
$$;

-- The one session of each parent. The devices are kept as hashes, one for the app and one for the
-- website, so that only a device not seen before is told to the parent.
create table public.parent_sessions (
  parent_id uuid primary key references public.profiles (id) on delete cascade,
  device_id text not null check (char_length(device_id) between 1 and 200),
  session_id uuid not null,
  platform text not null check (platform in ('app', 'web')),
  started_at timestamptz not null default now(),
  app_device text check (char_length(app_device) between 1 and 200),
  web_device text check (char_length(web_device) between 1 and 200)
);
comment on table public.parent_sessions is
  'The one live session of each parent, app and website together. Written by parent-session only.';
alter table public.parent_sessions enable row level security;
revoke all on public.parent_sessions from anon, authenticated;
grant all on public.parent_sessions to service_role;
create policy strong_session on public.parent_sessions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Parents who are signed in now stay signed in, each on their newest verified session.
insert into public.parent_sessions (parent_id, device_id, session_id, platform)
select distinct on (v.user_id) v.user_id, 'before-one-session', v.session_id,
  case when exists (select 1 from public.panel_sessions ps where ps.session_id = v.session_id)
    then 'web' else 'app' end
from public.verified_sessions v
join public.profiles p on p.id = v.user_id and p.role = 'parent'
join auth.sessions s on s.id = v.session_id and s.user_id = v.user_id
order by v.user_id, s.created_at desc, s.id desc;

-- Whether a parent's session proved who it is: the second step while parents have one, else the
-- password (or a code by email) of an account whose email is confirmed.
create function public.parent_session_proven(p_parent uuid, p_session uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.parent_second_step() then exists (
    select 1 from public.verified_sessions v where v.session_id = p_session and v.user_id = p_parent
  ) else exists (
    select 1 from auth.users u where u.id = p_parent and u.email_confirmed_at is not null
  ) end
$$;

create or replace function public.session_strength(p_user uuid, p_session uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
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
comment on function public.session_strength(uuid, uuid) is
  'null: no live session of an active user (signed out, revoked, past its time box, or a panel session idle past panel_idle_limit()); strong: a registered kid session, a parent''s one proven session (docs/adr/0132) or a verified staff session; else weak.';
comment on function public.strong_session() is
  'True for a live session that is in verified_sessions for staff, the one of parent_sessions and proven for a parent, or registered in kid_sessions for a kid. The aal claim is not used.';

-- Makes a proven session the parent's one session and ends every older one, wherever it was. Two
-- sign-ins at once take the parent's row in turn, and the newer session wins whichever comes
-- first. False, and the session ends, when it is not proven, not live or older than the one there.
create function public.claim_parent_session(p_parent uuid, p_session uuid, p_device text, p_platform text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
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
comment on function public.claim_parent_session(uuid, uuid, text, text) is
  'parent-session: the parent''s one live session, app and website together; older ones end at once (docs/adr/0132).';

-- Whether the caller's session ended because the account was opened somewhere else: what the old
-- device or browser asks before it says so. Its token still answers for itself until it runs out.
create function public.my_session_replaced()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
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

-- The web guard learns two things more: whether this person has a second step to pass, and whether
-- the session was replaced.
drop function public.panel_access(boolean);
drop function public.my_access();
create function public.my_access()
returns table (
  role public.app_role, strong boolean, has_second_step boolean,
  second_step_required boolean, replaced boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.role,
    public.strong_session(),
    exists (select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null)
      or exists (select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null),
    p.role <> 'parent' or public.parent_second_step(),
    public.my_session_replaced()
  from public.profiles p
  where p.id = (select auth.uid()) and p.deactivated_at is null
$$;
create function public.panel_access(p_touch boolean default true)
returns table (
  role public.app_role, strong boolean, has_second_step boolean, idle_expired boolean,
  idle_limit_s integer, second_step_required boolean, replaced boolean
)
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
comment on function public.panel_access(boolean) is
  'The web panel guard: role, strength, second step, whether one is required, whether the session was replaced, and idle_expired for this session (refreshes it at most once a minute, never past panel_idle_limit()).';


revoke all on function
  public.parent_second_step(),
  public.parent_session_proven(uuid, uuid),
  public.claim_parent_session(uuid, uuid, text, text),
  public.my_session_replaced(),
  public.my_access(),
  public.panel_access(boolean)
from public, anon, authenticated;
grant execute on function
  public.parent_second_step(),
  public.parent_session_proven(uuid, uuid),
  public.claim_parent_session(uuid, uuid, text, text)
to service_role;
grant execute on function
  public.my_session_replaced(),
  public.my_access(),
  public.panel_access(boolean)
to authenticated, service_role;

-- The notice of a sign-in on a new device ------------------------------------------------------

alter table public.notification_events drop constraint notification_events_kind_check;
alter table public.notification_events add constraint notification_events_kind_check check (
  kind in ('lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in', 'kid_added', 'kid_code_made',
    'password_changed', 'number_changed', 'email_changed', 'new_device'));

-- As before, with the new notice among those that go to the person themself.
create or replace function public.notification_audience(p_kind text, p_entity uuid) returns table(user_id uuid, recipient text, kid_id uuid, kid_first_name text)
language sql stable security definer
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
