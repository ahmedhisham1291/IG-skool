-- W20 stored files are removed with their rows. Files of a deleted lesson, class, kid or family
-- (attachments, caption files, question images) and uploads that were never attached used to
-- stay in the buckets for ever (docs/SECURITY_REVIEW.md, F-04).
--
-- Files can only be deleted through the Storage API, so the database marks them and the
-- `storage-cleanup` function removes them:
--   * a trigger queues the file of a deleted attachment, a replaced or deleted question image and
--     a removed caption track in storage_deletions, cascades included (a lesson, a class, a kid);
--   * storage_cleanup_batch() lists queued files and files older than a day that no row uses
--     (an upload that was never attached); a file still in use is never listed;
--   * pg_cron checks every 10 minutes and calls storage-cleanup only when there is work.
-- Old rate-limit windows (they name user ids) and Auth's own audit entries are pruned here too.

create table public.storage_deletions (
  bucket text not null check (bucket in ('attachments', 'question-images', 'captions')),
  path text not null check (char_length(path) between 1 and 400),
  queued_at timestamptz not null default now(),
  primary key (bucket, path)
);
comment on table public.storage_deletions is
  'Files whose rows were deleted, waiting for storage-cleanup. Service role only.';

alter table public.storage_deletions enable row level security;
revoke all on public.storage_deletions from anon, authenticated;
create policy strong_session on public.storage_deletions as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Queueing ------------------------------------------------------------------------------------

create function public.queue_storage_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'attachments' then
    insert into public.storage_deletions (bucket, path)
    select 'attachments', old.storage_path where old.storage_path is not null
    on conflict do nothing;
  elsif tg_table_name = 'questions' then
    insert into public.storage_deletions (bucket, path)
    select 'question-images', old.image_path
    where old.image_path is not null
      and (tg_op = 'DELETE' or old.image_path is distinct from new.image_path)
    on conflict do nothing;
  elsif tg_table_name = 'lesson_videos' then
    insert into public.storage_deletions (bucket, path)
    select 'captions', t ->> 'storage_path'
    from jsonb_array_elements(old.text_tracks) t
    where coalesce(t ->> 'storage_path', '') <> ''
      and (tg_op = 'DELETE' or not new.text_tracks @> jsonb_build_array(jsonb_build_object('storage_path', t ->> 'storage_path')))
    on conflict do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.queue_storage_deletion() from public, anon, authenticated;

create trigger attachments_queue_file after delete on public.attachments
  for each row execute function public.queue_storage_deletion();
create trigger questions_queue_image after delete or update of image_path on public.questions
  for each row execute function public.queue_storage_deletion();
create trigger lesson_videos_queue_captions after delete or update of text_tracks on public.lesson_videos
  for each row execute function public.queue_storage_deletion();

-- Listing ------------------------------------------------------------------------------------

-- True while a row still points at the file.
create function public.storage_path_in_use(p_bucket text, p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_bucket
    when 'attachments' then exists (select 1 from public.attachments a where a.storage_path = p_path)
    when 'question-images' then exists (select 1 from public.questions q where q.image_path = p_path)
    when 'captions' then exists (
      select 1 from public.lesson_videos v
      where v.text_tracks @> jsonb_build_array(jsonb_build_object('storage_path', p_path)))
    else true
  end
$$;

-- Up to p_limit files to remove: queued ones, and ones older than a day that nothing uses.
-- Queue rows whose file is gone or in use again are dropped on the way.
create function public.storage_cleanup_batch(p_limit integer default 100)
returns table (bucket text, path text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.storage_deletions d
  where public.storage_path_in_use(d.bucket, d.path)
     or not exists (select 1 from storage.objects o where o.bucket_id = d.bucket and o.name = d.path);
  return query
    select o.bucket_id::text, o.name::text
    from storage.objects o
    where o.bucket_id in ('attachments', 'question-images', 'captions')
      and (
        o.created_at < now() - interval '1 day'
        or exists (select 1 from public.storage_deletions d where d.bucket = o.bucket_id and d.path = o.name)
      )
      and not public.storage_path_in_use(o.bucket_id, o.name)
    order by o.created_at
    limit least(greatest(coalesce(p_limit, 100), 1), 1000);
end;
$$;

-- Called by storage-cleanup after the Storage API removed the files.
create function public.storage_cleanup_done(p_buckets text[], p_paths text[])
returns integer
language sql
volatile
security definer
set search_path = ''
as $$
  with gone as (
    delete from public.storage_deletions d
    using unnest(p_buckets, p_paths) as f (bucket, path)
    where d.bucket = f.bucket and d.path = f.path
    returning 1
  )
  select count(*)::integer from gone
$$;

-- Account deletion: Auth's own audit trail (auth.audit_log_entries) holds the email of each
-- sign-in. delete-kid and delete-family remove the entries of the deleted users.
create function public.purge_auth_audit(p_users uuid[])
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from auth.audit_log_entries e
  where (e.payload ->> 'actor_id') = any (select u::text from unnest(p_users) u)
     or (e.payload -> 'traits' ->> 'user_id') = any (select u::text from unnest(p_users) u);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function
  public.storage_path_in_use(text, text),
  public.storage_cleanup_batch(integer),
  public.storage_cleanup_done(text[], text[]),
  public.purge_auth_audit(uuid[])
from public, anon, authenticated;
grant execute on function
  public.storage_cleanup_batch(integer),
  public.storage_cleanup_done(text[], text[]),
  public.purge_auth_audit(uuid[])
to service_role;

-- Schedules ------------------------------------------------------------------------------------

-- The scheduled functions now include storage-cleanup.
create or replace function public.invoke_scheduled_function(p_name text, p_body jsonb default '{}'::jsonb)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if p_name not in ('send-notification', 'weekly-report', 'storage-cleanup') then
    raise exception 'not a scheduled function' using errcode = '22023';
  end if;
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'project_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'cron_secret';
  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return null;
  end if;
  return net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/' || p_name,
    body := coalesce(p_body, '{}'::jsonb),
    headers := jsonb_build_object('content-type', 'application/json', 'authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 150000
  );
end;
$$;
revoke all on function public.invoke_scheduled_function(text, jsonb) from public, anon, authenticated;

-- Calls storage-cleanup only when a file is waiting; prunes old rate-limit windows (the longest
-- window is a day) and Auth audit entries older than 90 days.
create function public.housekeeping_if_due()
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r where r.window_start < now() - interval '2 days';
  delete from auth.audit_log_entries e where e.created_at < now() - interval '90 days';
  if exists (select 1 from public.storage_deletions)
     or exists (
       select 1 from storage.objects o
       where o.bucket_id in ('attachments', 'question-images', 'captions')
         and o.created_at < now() - interval '1 day'
         and not public.storage_path_in_use(o.bucket_id, o.name))
  then
    return public.invoke_scheduled_function('storage-cleanup');
  end if;
  return null;
end;
$$;
revoke all on function public.housekeeping_if_due() from public, anon, authenticated;

select cron.schedule('housekeeping', '*/10 * * * *', 'select public.housekeeping_if_due()');
