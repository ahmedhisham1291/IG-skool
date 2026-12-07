-- W23 Pictures in lesson notes. An editor uploads a picture in the panel (checked by its bytes
-- there, and by the bucket here) to the private bucket `lesson-images` at `<lesson id>/<name>`,
-- and the notes point at it as `![description](lesson-image:<name>)`. Kids never read the
-- bucket: the image-url function signs 10-minute links to the pictures a lesson's notes name,
-- after can_access_lesson(). A picture no notes name any more, or whose lesson is gone, is
-- removed by storage-cleanup (W20): at once when the lesson is deleted, otherwise after a day.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-images', 'lesson-images', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "lesson images: editor read" on storage.objects for select to authenticated
  using (bucket_id = 'lesson-images' and (select public.is_editor()) and (select public.strong_session()));
create policy "lesson images: editor insert" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'lesson-images' and (select public.is_editor()) and (select public.strong_session())
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
    and exists (select 1 from public.lessons l where l.id::text = split_part(name, '/', 1))
  );
create policy "lesson images: editor delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-images' and (select public.is_editor()) and (select public.strong_session()));

-- Clean-up -------------------------------------------------------------------------------------

alter table public.storage_deletions drop constraint storage_deletions_bucket_check;
alter table public.storage_deletions add constraint storage_deletions_bucket_check
  check (bucket in ('attachments', 'question-images', 'captions', 'lesson-images'));

-- A deleted lesson queues every picture of its notes.
create or replace function public.queue_storage_deletion()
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
  elsif tg_table_name = 'lessons' then
    insert into public.storage_deletions (bucket, path)
    select 'lesson-images', o.name
    from storage.objects o
    where o.bucket_id = 'lesson-images' and split_part(o.name, '/', 1) = old.id::text
    on conflict do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.queue_storage_deletion() from public, anon, authenticated;

create trigger lessons_queue_images after delete on public.lessons
  for each row execute function public.queue_storage_deletion();

-- A lesson picture is in use while its lesson's notes name it.
create or replace function public.storage_path_in_use(p_bucket text, p_path text)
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
    when 'lesson-images' then exists (
      select 1 from public.lessons l
      where l.id::text = split_part(p_path, '/', 1)
        and position(('lesson-image:' || split_part(p_path, '/', 2)) in coalesce(l.notes_md, '')) > 0)
    else true
  end
$$;
revoke all on function public.storage_path_in_use(text, text) from public, anon, authenticated;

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
    where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
      and (
        o.created_at < now() - interval '1 day'
        or exists (select 1 from public.storage_deletions d where d.bucket = o.bucket_id and d.path = o.name)
      )
      and not public.storage_path_in_use(o.bucket_id, o.name)
    order by o.created_at
    limit least(greatest(coalesce(p_limit, 100), 1), 1000);
end;
$$;
revoke all on function public.storage_cleanup_batch(integer) from public, anon, authenticated;
grant execute on function public.storage_cleanup_batch(integer) to service_role;

-- The hourly check sees unused lesson pictures too.
create or replace function public.housekeeping_if_due()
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
       where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
         and o.created_at < now() - interval '1 day'
         and not public.storage_path_in_use(o.bucket_id, o.name))
  then
    return public.invoke_scheduled_function('storage-cleanup');
  end if;
  return null;
end;
$$;
