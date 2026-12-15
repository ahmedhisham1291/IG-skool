-- storage-cleanup: a file whose removal failed goes to the back of the line (adr 0094).
-- storage_cleanup_batch() handed out the oldest files first, so one file that Storage refused
-- every time was handed out first by every run and stopped every later removal. A failed file
-- now keeps (or gets) its queue row with failed_at set: it is still removed later (a queued
-- deletion is never lost), but only after every file that has not failed, the oldest failure
-- first. storage_cleanup_done() clears the row once the file is gone, as before.

alter table public.storage_deletions add column failed_at timestamptz;
comment on column public.storage_deletions.failed_at is
  'When storage-cleanup last failed to remove the file; such files are listed last.';

create or replace function public.storage_cleanup_batch(p_limit integer default 100)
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
    left join public.storage_deletions d on d.bucket = o.bucket_id and d.path = o.name
    where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
      and (o.created_at < now() - interval '1 day' or d.path is not null)
      and not public.storage_path_in_use(o.bucket_id, o.name)
    order by d.failed_at nulls first, o.created_at
    limit least(greatest(coalesce(p_limit, 100), 1), 1000);
end;
$$;
revoke all on function public.storage_cleanup_batch(integer) from public, anon, authenticated;
grant execute on function public.storage_cleanup_batch(integer) to service_role;

-- Called by storage-cleanup for the files the Storage API did not remove. A name longer than a
-- queue row may hold (an editor's caption upload can have one) is skipped, never an error: that
-- file keeps its place and the call still records the others.
create function public.storage_cleanup_failed(p_buckets text[], p_paths text[])
returns integer
language sql
volatile
security definer
set search_path = ''
as $$
  with failed as (
    insert into public.storage_deletions (bucket, path, failed_at)
    select f.bucket, f.path, clock_timestamp() from unnest(p_buckets, p_paths) as f (bucket, path)
    where char_length(f.path) between 1 and 400
    on conflict (bucket, path) do update set failed_at = excluded.failed_at
    returning 1
  )
  select count(*)::integer from failed
$$;
revoke all on function public.storage_cleanup_failed(text[], text[]) from public, anon, authenticated;
grant execute on function public.storage_cleanup_failed(text[], text[]) to service_role;
