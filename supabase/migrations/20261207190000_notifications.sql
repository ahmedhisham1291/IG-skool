-- W18 notifications: where notifications are raised, how they are delivered, the client calls
-- for push tokens, the inbox and preferences, and the schedules.
--
-- Where each notification is raised
--   Lessons are published and attachments added by staff through RLS writes, and exam results
--   are closed by the submit-attempt Edge Function. Each of these writes fires a trigger that
--   records one row in `notification_events` (the outbox), once per entity:
--     lesson_published  lessons, status becomes 'published' (the first time only)
--     attachment_added  attachments, insert
--     exam_result       attempts of an exam, status becomes 'submitted' (expired ones are not)
--   The send-notification Edge Function (service role, called by pg_cron every minute while
--   there is work) claims the events, finds the audience with notification_audience(), writes
--   the `notifications` rows (so notifications are written only by an Edge Function), and
--   pushes them through Expo to users whose `notification_prefs.push` is not false. It then
--   reads the push receipts after 15 minutes and removes tokens Expo reports as dead.
--
-- Audience
--   lesson_published  every active kid who can open the lesson (can_access_lesson()).
--   attachment_added  for one kid: that kid and their parent; for a class: its kids; for the
--                     whole lesson: every kid who can open the lesson. Never for a draft lesson.
--   exam_result       the kid and their parent.
--
-- Weekly report
--   weekly-report is called by pg_cron every 10 minutes on Sundays between 15:00 and 18:59 UTC;
--   the function itself only works between 18:00 and 20:59 Africa/Cairo (Egypt changes its
--   offset in summer, so a fixed UTC time would be wrong half of the year). `weekly_reports`
--   records each parent's report once per week.
--
-- Schedules call the functions with the `cron_secret` and `project_url` secrets from Vault
-- (docs/SETUP.md). While those secrets are missing the schedules do nothing.

-- Inbox: a key that makes every raise idempotent, and a fast unread count. -----------------------
alter table public.notifications add column dedupe_key text check (char_length(dedupe_key) <= 200);
create unique index notifications_user_dedupe_key on public.notifications (user_id, dedupe_key);
create index notifications_unread_idx on public.notifications (user_id) where read_at is null;

-- Outbox. -------------------------------------------------------------------------------------------
create table public.notification_events (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('lesson_published', 'attachment_added', 'exam_result')),
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  tries integer not null default 0,
  processed_at timestamptz,
  -- A short technical reason, never personal data.
  last_error text check (char_length(last_error) <= 300),
  unique (kind, entity_id)
);
create index notification_events_pending_idx on public.notification_events (created_at)
  where processed_at is null;

-- Expo push tickets waiting for their receipts (Expo keeps receipts for 24 hours). --------------
create table public.push_tickets (
  ticket_id text primary key check (char_length(ticket_id) between 1 and 200),
  user_id uuid not null references public.profiles (id) on delete cascade,
  token text not null,
  created_at timestamptz not null default now()
);
create index push_tickets_created_idx on public.push_tickets (created_at);
create index push_tickets_user_idx on public.push_tickets (user_id);

-- One weekly report per parent and week (the Sunday it is sent, Cairo date). -----------------------
create table public.weekly_reports (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  week_ending date not null,
  sent_at timestamptz not null default now(),
  kids integer not null default 0 check (kids >= 0),
  primary key (parent_id, week_ending)
);

-- Server-only tables: RLS on with no permissive policy, no client privileges, and the restrictive
-- strong_session() policy every table carries (supabase/tests/010_schema.test.sql).
alter table public.notification_events enable row level security;
alter table public.push_tickets enable row level security;
alter table public.weekly_reports enable row level security;
revoke all on public.notification_events, public.push_tickets, public.weekly_reports from anon, authenticated;
create policy strong_session on public.notification_events as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.push_tickets as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.weekly_reports as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Raising events. ------------------------------------------------------------------------------------
create function public.raise_notification_event(p_kind text, p_entity uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.notification_events (kind, entity_id)
  values (p_kind, p_entity)
  on conflict (kind, entity_id) do nothing;
$$;

create function public.notify_lesson_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    perform public.raise_notification_event('lesson_published', new.id);
  end if;
  return null;
end;
$$;
create trigger lessons_notify after insert or update of status on public.lessons
  for each row execute function public.notify_lesson_published();

create function public.notify_attachment_added()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.raise_notification_event('attachment_added', new.id);
  return null;
end;
$$;
create trigger attachments_notify after insert on public.attachments
  for each row execute function public.notify_attachment_added();

create function public.notify_exam_result()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'submitted'
     and (tg_op = 'INSERT' or old.status is distinct from 'submitted')
     and exists (select 1 from public.assessments s where s.id = new.assessment_id and s.kind = 'exam')
  then
    perform public.raise_notification_event('exam_result', new.id);
  end if;
  return null;
end;
$$;
create trigger attempts_notify after insert or update of status on public.attempts
  for each row execute function public.notify_exam_result();

-- Server functions (service role only). ------------------------------------------------------------

-- Claims up to p_limit pending events. An event claimed more than 5 minutes ago and not finished
-- is claimed again; after 5 tries it is left for a human (send-notification marks it processed).
create function public.claim_notification_events(p_limit integer default 50)
returns setof public.notification_events
language sql
volatile
security definer
set search_path = ''
as $$
  update public.notification_events e
  set claimed_at = now(), tries = e.tries + 1
  where e.id in (
    select x.id from public.notification_events x
    where x.processed_at is null and x.tries < 5
      and (x.claimed_at is null or x.claimed_at < now() - interval '5 minutes')
    order by x.created_at
    limit least(greatest(coalesce(p_limit, 50), 1), 500)
    for update skip locked
  )
  returning e.*;
$$;

-- Who receives an event: one row per recipient, with the kid it is about. Only active people.
create function public.notification_audience(p_kind text, p_entity uuid)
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
  where kids.with_parent;
$$;

-- Parents due a weekly report: active, with an active kid, weekly email not turned off, and no
-- report yet for the week.
create function public.weekly_report_candidates(p_week date, p_limit integer default 100)
returns table (parent_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id
  from public.profiles p
  where p.role = 'parent' and p.deactivated_at is null
    and coalesce((select np.weekly_email from public.notification_prefs np where np.user_id = p.id), true)
    and exists (
      select 1 from public.profiles k
      where k.parent_id = p.id and k.role = 'kid' and k.deactivated_at is null)
    and not exists (
      select 1 from public.weekly_reports w where w.parent_id = p.id and w.week_ending = p_week)
  order by p.id
  limit least(greatest(coalesce(p_limit, 100), 1), 500);
$$;

-- Permissions. ----------------------------------------------------------------------------------
revoke all on function
  public.raise_notification_event(text, uuid),
  public.notify_lesson_published(), public.notify_attachment_added(), public.notify_exam_result(),
  public.claim_notification_events(integer),
  public.notification_audience(text, uuid),
  public.weekly_report_candidates(date, integer)
from public, anon, authenticated;

grant execute on function
  public.claim_notification_events(integer),
  public.notification_audience(text, uuid),
  public.weekly_report_candidates(date, integer)
to service_role;
