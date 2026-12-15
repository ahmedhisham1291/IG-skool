-- Review 15 Dec morning, second reading of the SQL (B-8 to B-12). Each function is copied whole
-- from its newest definition and changed only where noted; create or replace keeps its grants.

-- B-8: admin_people (20261208090000) listed second steps from auth.mfa_factors, which has been
-- empty since Supabase MFA was switched off (W28), so the panel never offered "Reset second step".
-- The steps are now read from our own tables, in the words the panel knows: 'phone' for a verified
-- WhatsApp number, 'totp' for a confirmed authenticator app. A pending set-up that was never
-- confirmed is not listed; no number or secret leaves the function.
create or replace function public.admin_people(
  p_search text default null,
  p_role public.app_role default null,
  p_id uuid default null,
  p_parent uuid default null,
  p_limit integer default 25,
  p_offset integer default 0
)
returns table (
  id uuid,
  role public.app_role,
  display_name text,
  username text,
  parent_id uuid,
  parent_name text,
  deactivated_at timestamptz,
  created_at timestamptz,
  email text,
  last_sign_in_at timestamptz,
  invite_pending boolean,
  second_steps text[],
  kid_count integer,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_search text := nullif(lower(btrim(left(coalesce(p_search, ''), 100))), '');
begin
  perform public.require_admin();
  return query
  select
    p.id,
    p.role,
    p.display_name,
    p.username,
    p.parent_id,
    parent.display_name,
    p.deactivated_at,
    p.created_at,
    case when p.role = 'kid' then null else u.email::text end,
    u.last_sign_in_at,
    (u.invited_at is not null and u.last_sign_in_at is null),
    array_remove(array[
      case when exists (
        select 1 from public.whatsapp_steps w where w.user_id = p.id and w.verified_at is not null
      ) then 'phone' end,
      case when exists (
        select 1 from public.totp_steps t where t.user_id = p.id and t.confirmed_at is not null
      ) then 'totp' end
    ], null),
    (select count(*)::integer from public.profiles k where k.parent_id = p.id),
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.profiles parent on parent.id = p.parent_id
  where (p_id is null or p.id = p_id)
    and (p_parent is null or p.parent_id = p_parent)
    and (p_role is null or p.role = p_role)
    and (
      v_search is null
      or strpos(lower(coalesce(p.display_name, '')), v_search) > 0
      or strpos(lower(coalesce(p.username, '')), v_search) > 0
      or (p.role <> 'kid' and strpos(lower(coalesce(u.email::text, '')), v_search) > 0)
    )
  order by lower(coalesce(p.display_name, p.username, '')), p.id
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- B-9: the daily prune (20261213110200) also deletes kid sign-in codes a day after they expire
-- (until now only issue_device_code() did, when some parent made a new code), and Auth's own audit
-- trail after 90 days, which housekeeping_if_due() scanned every 10 minutes without an index.
create or replace function public.prune_old_rows()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_notifications bigint;
  v_events bigint;
  v_tickets bigint;
  v_audit bigint;
  v_codes bigint;
  v_auth_audit bigint;
begin
  delete from public.notifications n
  where n.created_at < now() - make_interval(days => public.setting_int('retention.notifications_days', 180, 30, 3650));
  get diagnostics v_notifications = row_count;

  delete from public.notification_events e
  where e.processed_at is not null
    and e.processed_at < now() - make_interval(days => public.setting_int('retention.notification_events_days', 90, 7, 3650));
  get diagnostics v_events = row_count;

  delete from public.push_tickets t
  where t.created_at < now() - make_interval(days => public.setting_int('retention.push_tickets_days', 2, 1, 365));
  get diagnostics v_tickets = row_count;

  delete from public.audit_log a
  where a.created_at < now() - make_interval(days => public.setting_int('retention.audit_log_days', 730, 365, 3650));
  get diagnostics v_audit = row_count;

  delete from public.device_codes d where d.expires_at < now() - interval '1 day';
  get diagnostics v_codes = row_count;

  delete from auth.audit_log_entries e where e.created_at < now() - interval '90 days';
  get diagnostics v_auth_audit = row_count;

  return jsonb_build_object(
    'notifications', v_notifications,
    'notification_events', v_events,
    'push_tickets', v_tickets,
    'audit_log', v_audit,
    'device_codes', v_codes,
    'auth_audit_log', v_auth_audit
  );
end;
$$;

-- housekeeping_if_due (20261210100000) without the auth.audit_log_entries delete, now daily above.
create or replace function public.housekeeping_if_due()
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r where r.window_start < now() - interval '2 days';
  if exists (select 1 from public.storage_deletions)
     or exists (
       select 1 from storage.objects o
       where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
         and o.created_at < now() - interval '1 day'
         and not public.storage_path_in_use(o.bucket_id, o.name))
  then
    return public.invoke_scheduled_function('storage-cleanup');
  end if;
  return null;
end;
$$;

-- B-10: sync_unit_test (20261214170000) locked content_unit_tests before the assessment, while a
-- staff hide locks the assessment and then (trigger assessments_remember_hidden) the
-- content_unit_tests row: an import beside a hide could deadlock. It now locks the assessment
-- first, in the statement that reads it (and takes `published` from that read), then the
-- content_unit_tests row, as publish_unit_test does (20261215090300). A unit imported for the
-- first time has no assessment and behaves as before. If the unit's recorded exam changed between
-- the two reads (only another import of the same unit can do that), the call fails with 40001 and
-- the next publishing run imports it again.
create or replace function public.sync_unit_test(
  p_unit_key text,
  p_section_id uuid,
  p_test jsonb,
  p_items jsonb,
  p_test_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_recorded uuid := (select u.assessment_id from public.content_unit_tests u where u.unit_key = p_unit_key);
  v_known public.content_unit_tests;
  v_refs jsonb;
  v_items jsonb;
  v_existing public.assessments;
  v_saved jsonb;
begin
  select a.* into v_existing from public.assessments a where a.id = v_recorded
  for update;
  select u.* into v_known from public.content_unit_tests u where u.unit_key = p_unit_key for update;
  if v_known.assessment_id is distinct from v_recorded then
    raise exception 'the unit test changed while it was imported' using errcode = '40001';
  end if;

  v_refs := public.save_pack_questions(
    jsonb_build_object('questions', coalesce(p_test -> 'questions', '[]'::jsonb)),
    coalesce(v_known.question_refs, '{}'::jsonb)
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', t.qid,
    'marks', coalesce((t.item ->> 'marks')::integer, (select q.marks from public.questions q where q.id = t.qid))
  ) order by t.ord), '[]'::jsonb)
  into v_items
  from (
    select i.item, i.ord, coalesce(i.item ->> 'question_id', v_refs ->> (i.item ->> 'own_ref'))::uuid as qid
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
  ) t;
  if jsonb_array_length(v_items) = 0 or exists (
    select 1 from jsonb_array_elements(v_items) x
    where x ->> 'question_id' is null or x ->> 'marks' is null
      or not exists (select 1 from public.questions q where q.id = (x ->> 'question_id')::uuid)
  ) then
    raise exception 'a unit test item names no question' using errcode = '22023';
  end if;

  if v_existing.id is not null and (
    v_existing.kind <> 'exam' or v_existing.lesson_id is not null
    or v_existing.section_id is distinct from p_section_id
  ) then
    raise exception 'the recorded unit test is not an exam of this section' using errcode = '23514';
  end if;

  v_saved := public.save_assessment(
    jsonb_build_object(
      'kind', 'exam',
      'title', p_test ->> 'title',
      'section_id', p_section_id,
      'time_limit_s', coalesce(p_test -> 'time_limit_s', to_jsonb(v_existing.time_limit_s)),
      'max_attempts', coalesce(p_test -> 'max_attempts', to_jsonb(v_existing.max_attempts)),
      'published', coalesce(v_existing.published, false)
    ),
    v_items,
    v_existing.id
  );
  insert into public.content_unit_tests (unit_key, assessment_id, test_hash, question_refs)
  values (p_unit_key, (v_saved ->> 'id')::uuid, p_test_hash, v_refs)
  on conflict (unit_key) do update set
    assessment_id = excluded.assessment_id,
    test_hash = excluded.test_hash,
    question_refs = excluded.question_refs;
  return jsonb_build_object('assessment_id', v_saved ->> 'id', 'created', v_existing.id is null);
end;
$$;

-- B-11: v_unit_test_progress (20261214170100) kept every privilege that default privileges give
-- `authenticated` on a new relation; signed-in users only read it.
revoke all on public.v_unit_test_progress from authenticated;
grant select on public.v_unit_test_progress to authenticated;

-- B-12: audit_plan_change (20261215090000) recorded an update of plans only when the store product,
-- the price, the active flag or the level changed. Every column an admin can change is now
-- compared and recorded, so a monthly plan made yearly at the same price is seen.
create or replace function public.audit_plan_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  if tg_op <> 'INSERT' then
    v_old := jsonb_build_object(
      'code', old.code, 'title', old.title, 'store_product_id', old.store_product_id,
      'price_cents', old.price_cents, 'currency', old.currency,
      'billing_interval', old.billing_interval, 'active', old.active, 'level', old.level,
      'provider', old.provider);
  end if;
  if tg_op <> 'DELETE' then
    v_new := jsonb_build_object(
      'code', new.code, 'title', new.title, 'store_product_id', new.store_product_id,
      'price_cents', new.price_cents, 'currency', new.currency,
      'billing_interval', new.billing_interval, 'active', new.active, 'level', new.level,
      'provider', new.provider);
  end if;
  if tg_op = 'UPDATE' and v_new = v_old then
    return null;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(), 'plans.' || lower(tg_op), 'plans', coalesce(new.id, old.id)::text,
    jsonb_strip_nulls(jsonb_build_object(
      'code', coalesce(new.code, old.code),
      'old', v_old,
      'new', v_new
    ))
  );
  return null;
end;
$$;
