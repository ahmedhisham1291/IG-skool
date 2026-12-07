-- W18 client calls for push tokens, the inbox and preferences (supabase.rpc). Each raises 42501
-- on a weak session or without a user, so a screen can tell "not allowed" from "nothing yet".

create function public.assert_strong_user()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or not public.strong_session() then
    raise exception 'a signed-in, strong session is needed' using errcode = '42501';
  end if;
  return v_user;
end;
$$;

-- Registers this device's Expo push token for the caller. A token belongs to one user: it is
-- taken from anyone else who had it (a shared device). A kid has one signed-in device, so a kid's
-- other tokens are removed. Others keep at most 10 tokens; the oldest go first.
create function public.register_push_token(p_token text, p_platform public.push_platform)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
begin
  if p_token is null or p_token !~ '^Expo(nent)?PushToken\[[A-Za-z0-9_-]{1,200}\]$' then
    raise exception 'not an Expo push token' using errcode = '22023';
  end if;
  if p_platform is null then
    raise exception 'platform is required' using errcode = '22023';
  end if;
  delete from public.push_tokens t where t.token = p_token and t.user_id <> v_user;
  if public.current_app_role() = 'kid' then
    delete from public.push_tokens t where t.user_id = v_user and t.token <> p_token;
  end if;
  insert into public.push_tokens (user_id, token, platform)
  values (v_user, p_token, p_platform)
  on conflict (user_id, token) do update set platform = excluded.platform, updated_at = now();
  delete from public.push_tokens t
  where t.user_id = v_user
    and t.token not in (
      select x.token from public.push_tokens x where x.user_id = v_user
      order by x.updated_at desc limit 10);
end;
$$;

-- Removes the caller's token (call before signing out, or when push is turned off on the device).
-- Works on a weak session too, so a device that lost its session can still stop its pushes.
create function public.unregister_push_token(p_token text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_count integer;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from public.push_tokens t where t.user_id = v_user and t.token = p_token;
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- The caller's inbox, newest first. Page back with p_before = created_at of the last row.
create function public.my_notifications(p_limit integer default 30, p_before timestamptz default null)
returns table (
  id uuid, kind text, title text, body text, data jsonb, read_at timestamptz, created_at timestamptz
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
begin
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'p_limit must be between 1 and 100' using errcode = '22023';
  end if;
  return query
    select n.id, n.kind, n.title, n.body, n.data, n.read_at, n.created_at
    from public.notifications n
    where n.user_id = v_user and (p_before is null or n.created_at < p_before)
    order by n.created_at desc, n.id desc
    limit p_limit;
end;
$$;

create function public.unread_notification_count()
returns integer
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
begin
  return (select count(*)::integer from public.notifications n where n.user_id = v_user and n.read_at is null);
end;
$$;

-- Marks the given notifications read, or all of them when p_ids is null. Returns how many changed.
create function public.mark_notifications_read(p_ids uuid[] default null)
returns integer
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_user uuid := public.assert_strong_user();
  v_count integer;
begin
  if p_ids is not null and cardinality(p_ids) > 200 then
    raise exception 'at most 200 ids' using errcode = '22023';
  end if;
  update public.notifications n
  set read_at = now()
  where n.user_id = v_user and n.read_at is null and (p_ids is null or n.id = any (p_ids));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- The caller's preferences; defaults (both on) until they are first saved.
create function public.my_notification_prefs()
returns table (push boolean, weekly_email boolean)
language plpgsql
stable
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
begin
  return query
    select coalesce(np.push, true), coalesce(np.weekly_email, true)
    from (select 1) one
    left join public.notification_prefs np on np.user_id = v_user;
end;
$$;

-- Saves the preferences; a null argument keeps the current value. Returns the saved values.
create function public.set_notification_prefs(p_push boolean default null, p_weekly_email boolean default null)
returns table (push boolean, weekly_email boolean)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := public.assert_strong_user();
begin
  insert into public.notification_prefs as np (user_id, push, weekly_email)
  values (v_user, coalesce(p_push, true), coalesce(p_weekly_email, true))
  on conflict (user_id) do update
    set push = coalesce(p_push, np.push), weekly_email = coalesce(p_weekly_email, np.weekly_email);
  return query select np.push, np.weekly_email from public.notification_prefs np where np.user_id = v_user;
end;
$$;

revoke all on function
  public.assert_strong_user(),
  public.register_push_token(text, public.push_platform),
  public.unregister_push_token(text),
  public.my_notifications(integer, timestamptz),
  public.unread_notification_count(),
  public.mark_notifications_read(uuid[]),
  public.my_notification_prefs(),
  public.set_notification_prefs(boolean, boolean)
from public, anon;

grant execute on function
  public.assert_strong_user(),
  public.register_push_token(text, public.push_platform),
  public.unregister_push_token(text),
  public.my_notifications(integer, timestamptz),
  public.unread_notification_count(),
  public.mark_notifications_read(uuid[]),
  public.my_notification_prefs(),
  public.set_notification_prefs(boolean, boolean)
to authenticated;
