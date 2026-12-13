-- Review 13 Dec (C-3): the web panel's sign-out after 30 idle minutes is kept on the server
-- (docs/adr/0049). It rested on a plain cookie the browser could set to "now".
--
-- panel_sessions holds one row per session the panel has seen, written only by panel_access(),
-- which the panel's route guard calls on every request. A row seen within the limit is refreshed
-- (at most one write a minute); a row older than the limit is never refreshed again, and
-- session_strength() then answers null for that session, so its tokens are as good as signed out
-- through the REST API and the functions too. Sessions the panel never saw (the phone app) have no
-- row and are not affected. A row goes with its Auth session (sign-out, revocation, user deletion).

-- The limit, in one place. Not an argument: no caller chooses it. apps/web keeps IDLE_TIMEOUT_MS
-- equal to it (a test reads this file).
create function public.panel_idle_limit()
returns interval
language sql
immutable
set search_path = ''
as $$
  select interval '30 minutes'
$$;

create table public.panel_sessions (
  session_id uuid primary key references auth.sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now()
);
create index panel_sessions_user_id_idx on public.panel_sessions (user_id);
comment on table public.panel_sessions is
  'Web panel sessions and their last activity. Written only by panel_access(); past panel_idle_limit() a session is dead.';

alter table public.panel_sessions enable row level security;
revoke all on public.panel_sessions from anon, authenticated;
create policy strong_session on public.panel_sessions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The one rule (adr 0026) gains one primary-key probe: a panel session idle past the limit is not
-- a live session. Otherwise unchanged.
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
  'null: no live session of an active user (signed out, revoked, past its time box, or a panel session idle past panel_idle_limit()); strong: registered kid session or verified adult session; else weak.';

-- The panel's route guard, in its one database call per request: my_access() plus whether this
-- session is idle past the limit, and the limit for the page's own timer. The first call of a
-- session makes its row; p_touch false (a prefetch, not the user) reads without refreshing.
create function public.panel_access(p_touch boolean default true)
returns table (
  role public.app_role,
  strong boolean,
  has_second_step boolean,
  idle_expired boolean,
  idle_limit_s integer
)
language plpgsql
volatile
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
    extract(epoch from public.panel_idle_limit())::integer
  from public.my_access() a;
end;
$$;
comment on function public.panel_access(boolean) is
  'The web panel guard: role, strength, second step, and idle_expired for this session (refreshes it at most once a minute, never past panel_idle_limit()).';

revoke all on function public.panel_idle_limit(), public.panel_access(boolean)
from public, anon, authenticated;
grant execute on function public.panel_access(boolean) to authenticated;
