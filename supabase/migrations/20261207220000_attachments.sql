-- W16 attachments: the private `attachments` bucket, file details on the rows, the rules for who
-- may add, read and remove an attachment, and a daily limit per author.
--
-- The rules live once, in the attachment_may_*() functions below. The table policies call them
-- for the caller (auth.uid()); the attachment-url function calls them with the service role for
-- the caller it verified. Files are added and removed only through attachment-url, which checks
-- the stored file and deletes it with the row. Links may also be added and removed by staff
-- directly through RLS.

-- File details -------------------------------------------------------------------------------------
alter table public.attachments
  add column file_name text check (file_name is null or char_length(file_name) between 1 and 120),
  add column content_type text check (
    content_type is null or content_type in ('application/pdf', 'image/png', 'image/jpeg')
  ),
  add column size_bytes integer check (size_bytes is null or size_bytes between 1 and 20971520),
  add constraint attachments_file_details check (
    (kind = 'file' and file_name is not null and content_type is not null and size_bytes is not null)
    or (kind = 'link' and file_name is null and content_type is null and size_bytes is null)
  ),
  add constraint attachments_path_in_lesson check (
    storage_path is null or storage_path like lesson_id::text || '/%'
  ),
  add constraint attachments_url_shape check (
    url is null or (char_length(url) <= 2000 and url ~ '^https://[^[:space:]]+$')
  );

comment on column public.attachments.file_name is 'Name shown for a file and used for its download.';
comment on column public.attachments.content_type is 'Type of the stored file, checked from its first bytes.';
comment on column public.attachments.size_bytes is 'Size of the stored file in bytes (20 MB at most).';

create unique index attachments_storage_path_key on public.attachments (storage_path)
  where storage_path is not null;
create index attachments_created_by_time_idx on public.attachments (created_by, created_at);

-- The rules (service role; p_user is the caller the function verified) -----------------------------

-- May p_user add an attachment to p_lesson for everyone (no class, no kid), one class, or one kid?
-- Admins anywhere; editors for everyone (lesson content); teachers on a live lesson for a class
-- they teach or one kid in their classes.
create function public.attachment_may_add(p_user uuid, p_lesson uuid, p_class uuid, p_kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case u.role
      when 'admin' then true
      when 'editor' then p_class is null and p_kid is null
      when 'teacher' then public.lesson_is_live(p_lesson) and (
        (p_class is not null and p_kid is null and exists (
          select 1 from public.classes c where c.id = p_class and c.teacher_id = p_user))
        or (p_kid is not null and p_class is null and exists (
          select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
          where cm.kid_id = p_kid and c.teacher_id = p_user))
      )
      else false
    end
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
  and num_nonnulls(p_class, p_kid) <= 1
  and exists (select 1 from public.lessons l where l.id = p_lesson)
  and (p_class is null or exists (select 1 from public.classes c where c.id = p_class))
  and (p_kid is null or exists (
    select 1 from public.profiles k where k.id = p_kid and k.role = 'kid' and k.deactivated_at is null))
$$;

-- May p_user read the attachment with these columns? Its author and admins always; editors the
-- ones for everyone; teachers those of their classes and kids, and the live ones for everyone;
-- kids and parents, on a live lesson, those for everyone, for the kid's class or for the kid.
create function public.attachment_may_read(
  p_user uuid, p_lesson uuid, p_class uuid, p_kid uuid, p_created_by uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when u.role = 'admin' or p_created_by = p_user then true
      when u.role = 'editor' then p_class is null and p_kid is null
      when u.role = 'teacher' then
        case
          when p_class is not null then exists (
            select 1 from public.classes c where c.id = p_class and c.teacher_id = p_user)
          when p_kid is not null then exists (
            select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
            where cm.kid_id = p_kid and c.teacher_id = p_user)
          else public.lesson_is_live(p_lesson)
        end
      when u.role = 'kid' then public.lesson_is_live(p_lesson) and (
        (p_class is null and p_kid is null)
        or p_kid = p_user
        or (p_class is not null and exists (
          select 1 from public.class_members cm where cm.class_id = p_class and cm.kid_id = p_user))
      )
      when u.role = 'parent' then public.lesson_is_live(p_lesson) and (
        (p_class is null and p_kid is null)
        or (p_kid is not null and exists (
          select 1 from public.profiles k where k.id = p_kid and k.role = 'kid' and k.parent_id = p_user))
        or (p_class is not null and exists (
          select 1 from public.class_members cm join public.profiles k on k.id = cm.kid_id
          where cm.class_id = p_class and k.role = 'kid' and k.parent_id = p_user))
      )
      else false
    end
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
$$;

-- May p_user remove an attachment by p_created_by? Its author while still staff, or an admin.
create function public.attachment_may_remove(p_user uuid, p_created_by uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select u.role = 'admin' or (p_created_by = p_user and u.role in ('teacher', 'editor'))
    from public.profiles u
    where u.id = p_user and u.deactivated_at is null
  ), false)
$$;

-- The same rules for the signed-in caller, for the table policies.
create function public.can_add_attachment(p_lesson uuid, p_class uuid, p_kid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.attachment_may_add((select auth.uid()), p_lesson, p_class, p_kid)
$$;

create function public.can_read_attachment(p_lesson uuid, p_class uuid, p_kid uuid, p_created_by uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.attachment_may_read((select auth.uid()), p_lesson, p_class, p_kid, p_created_by)
$$;

create function public.can_remove_attachment(p_created_by uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.attachment_may_remove((select auth.uid()), p_created_by)
$$;

revoke all on function
  public.attachment_may_add(uuid, uuid, uuid, uuid),
  public.attachment_may_read(uuid, uuid, uuid, uuid, uuid),
  public.attachment_may_remove(uuid, uuid),
  public.can_add_attachment(uuid, uuid, uuid),
  public.can_read_attachment(uuid, uuid, uuid, uuid),
  public.can_remove_attachment(uuid)
from public, anon, authenticated;

grant execute on function
  public.attachment_may_add(uuid, uuid, uuid, uuid),
  public.attachment_may_read(uuid, uuid, uuid, uuid, uuid),
  public.attachment_may_remove(uuid, uuid)
to service_role;

grant execute on function
  public.can_add_attachment(uuid, uuid, uuid),
  public.can_read_attachment(uuid, uuid, uuid, uuid),
  public.can_remove_attachment(uuid)
to authenticated, service_role;

-- Daily limit: 50 attachments per author in any 24 hours, for links and files alike. SQLSTATE
-- PT429 makes the Data API answer 429; attachment-url turns it into rate_limited.
create function public.attachments_daily_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.created_by is null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('attachments:' || new.created_by::text));
  if (select count(*) from public.attachments a
      where a.created_by = new.created_by and a.created_at > now() - interval '1 day') >= 50 then
    raise exception 'daily attachment limit reached' using errcode = 'PT429';
  end if;
  return new;
end;
$$;
revoke all on function public.attachments_daily_limit() from public, anon, authenticated;

create trigger attachments_daily_limit before insert on public.attachments
  for each row execute function public.attachments_daily_limit();

-- Table access ----------------------------------------------------------------------------------
-- Clients may write only the columns of a link; created_by and created_at keep their defaults.
revoke insert on public.attachments from authenticated;
grant insert (lesson_id, class_id, kid_id, kind, url, note) on public.attachments to authenticated;

drop policy "attachments: scoped read" on public.attachments;
drop policy "attachments: staff insert" on public.attachments;
drop policy "attachments: owner or admin delete" on public.attachments;

create policy "attachments: scoped read" on public.attachments for select to authenticated
  using (public.can_read_attachment(lesson_id, class_id, kid_id, created_by));
create policy "attachments: staff add links" on public.attachments for insert to authenticated
  with check (
    kind = 'link'
    and created_by = (select auth.uid())
    and public.can_add_attachment(lesson_id, class_id, kid_id)
  );
create policy "attachments: author or admin removes links" on public.attachments for delete to authenticated
  using (kind = 'link' and public.can_remove_attachment(created_by));

-- Bucket -----------------------------------------------------------------------------------------
-- Private, PDF, PNG and JPEG, 20 MB at most. Nobody reaches it with their own session: uploads
-- and reads go through short signed links from attachment-url only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 20971520, array['application/pdf', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "attachments: no direct access" on storage.objects as restrictive for all
  to anon, authenticated
  using (bucket_id <> 'attachments')
  with check (bucket_id <> 'attachments');
