-- Sign-in by WhatsApp number, recovery by either channel and the notices of an account change
-- (docs/adr/0131). The tables and helpers are reached by the functions only. While
-- feature.whatsapp_codes is off nobody is told of a change, but every changed password is
-- already written to audit_log.

-- Tickets of a reset proven by a WhatsApp code: the code is spent when it is checked, so the new
-- password comes with this. One per account; the hash is SHA-256 of 32 random bytes.
create table public.password_resets (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  ticket_hash text not null unique check (ticket_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null
);
comment on table public.password_resets is
  'A WhatsApp code was right: one new password may be set with the ticket. Functions only.';

-- A new email of an account, waiting for the 6-digit code sent to it. The hash is keyed.
create table public.email_changes (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  new_email text not null check (char_length(new_email) between 3 and 254),
  code_hash text not null check (code_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null
);
comment on table public.email_changes is
  'A new email waiting for its code; the account keeps the old one until then. Functions only.';

alter table public.password_resets enable row level security;
alter table public.email_changes enable row level security;
revoke all on public.password_resets, public.email_changes from anon, authenticated;
create policy strong_session on public.password_resets as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.email_changes as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The active parent whose verified number this is. Staff sign in by email only.
create function public.find_parent_by_phone(p_phone text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.id
  from public.whatsapp_steps w
  join public.profiles p on p.id = w.user_id
  where w.phone_e164 = p_phone and w.verified_at is not null
    and p.role = 'parent' and p.deactivated_at is null
$$;

-- Whether this session began, in the last hour, with a code sent to the account's email (Auth
-- records the method `otp`): the proof behind replacing a lost WhatsApp number.
create function public.session_proved_email(p_user uuid, p_session uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.sessions s
    join auth.mfa_amr_claims a on a.session_id = s.id
    where s.id = p_session and s.user_id = p_user
      and a.authentication_method = 'otp'
      and s.created_at > now() - interval '1 hour'
  )
$$;

-- Notices of an account change ----------------------------------------------------------------

alter table public.notification_events drop constraint notification_events_kind_check;
alter table public.notification_events add constraint notification_events_kind_check check (
  kind in ('lesson_published', 'attachment_added', 'exam_result', 'kid_signed_in', 'kid_added', 'kid_code_made',
    'password_changed', 'number_changed', 'email_changed'));

-- Writes the change to audit_log and, while WhatsApp is switched on, raises its notice
-- (send-notification: inbox, push and email). The event names the audit row, so every change is
-- its own event. No number, address or password is written.
create function public.note_account_change(p_user uuid, p_kind text, p_data jsonb default '{}')
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_audit uuid;
begin
  if p_kind not in ('password_changed', 'number_changed', 'email_changed') then
    raise exception 'unknown change' using errcode = '22023';
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (p_user, 'account.' || p_kind, 'profiles', p_user::text, p_data)
  returning id into v_audit;
  if exists (
    select 1 from public.app_settings s
    where s.key = 'feature.whatsapp_codes' and s.value = 'true'::jsonb
  ) then
    perform public.raise_notification_event(p_kind, v_audit);
  end if;
end;
$$;

-- Every way to a new password ends here (a reset by email, by WhatsApp, a change by the owner).
-- The first password of an account still being set up (sign-up, an invite) is no change. An account
-- with a second step is in use: its first password, added to an Apple or Google sign-in by a reset,
-- is told like any other. A notice that cannot be written never costs the person their password.
create or replace function public.clear_password_lock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r
  where r.key in ('auth-lock:password:' || new.id::text, 'auth-fail:password:' || new.id::text);
  if coalesce(old.encrypted_password, '') <> ''
    or exists (
      select 1 from public.whatsapp_steps w where w.user_id = new.id and w.verified_at is not null
    )
    or exists (
      select 1 from public.totp_steps t where t.user_id = new.id and t.confirmed_at is not null
    )
  then
    begin
      perform public.note_account_change(new.id, 'password_changed');
    exception when others then
      raise warning 'note_account_change failed: %', sqlstate;
    end;
  end if;
  return null;
end;
$$;
comment on function public.clear_password_lock() is
  'A new password lifts the password lock (adr 0050) and is told to its owner (docs/adr/0131).';

-- Who a notification is for: as before, and for an account change the person themself.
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
  where p_kind in ('password_changed', 'number_changed', 'email_changed')
    and a.id = p_entity and a.action = 'account.' || p_kind;
$$;

-- The daily clean-up of the second step also forgets tickets and changes nobody finished.
create or replace function public.prune_second_steps()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.verified_sessions v
  where not exists (select 1 from auth.sessions s where s.id = v.session_id);
  update public.whatsapp_steps w
  set pending_phone_e164 = null, pending_expires_at = null, updated_at = now()
  where w.pending_expires_at < now();
  delete from public.whatsapp_steps w where w.verified_at is null and w.pending_phone_e164 is null;
  update public.totp_steps t
  set pending_secret_enc = null, pending_expires_at = null, updated_at = now()
  where t.pending_expires_at < now();
  delete from public.totp_steps t where t.confirmed_at is null and t.pending_secret_enc is null;
  delete from public.password_resets r where r.expires_at < now();
  delete from public.email_changes e where e.expires_at < now();
$$;

revoke all on function
  public.find_parent_by_phone(text),
  public.session_proved_email(uuid, uuid),
  public.note_account_change(uuid, text, jsonb)
from public, anon, authenticated;
grant execute on function
  public.find_parent_by_phone(text),
  public.session_proved_email(uuid, uuid),
  public.note_account_change(uuid, text, jsonb)
to service_role;
