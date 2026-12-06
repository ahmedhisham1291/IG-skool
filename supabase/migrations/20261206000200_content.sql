-- W02 content tree, videos, classes and attachments.

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger subjects_updated_at before update on public.subjects
  for each row execute function public.set_updated_at();

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sections_subject_idx on public.sections (subject_id, position);
create trigger sections_updated_at before update on public.sections
  for each row execute function public.set_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '',
  notes_md text not null default '',
  position integer not null default 0,
  status public.lesson_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_section_idx on public.lessons (section_id, position);
create trigger lessons_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

-- published_at is the time of the latest move to published; null while draft.
create function public.set_lesson_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    new.published_at := coalesce(new.published_at, now());
  elsif new.status = 'draft' then
    new.published_at := null;
  end if;
  return new;
end;
$$;
create trigger lessons_published_at before insert or update of status on public.lessons
  for each row execute function public.set_lesson_published_at();

create table public.lesson_videos (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  mux_upload_id text unique,
  mux_asset_id text unique,
  mux_playback_id text,
  duration_s numeric(10, 3) check (duration_s >= 0),
  status public.video_status not null default 'uploading',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger lesson_videos_updated_at before update on public.lesson_videos
  for each row execute function public.set_updated_at();

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  teacher_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index classes_teacher_idx on public.classes (teacher_id);
create index classes_subject_idx on public.classes (subject_id);
create trigger classes_updated_at before update on public.classes
  for each row execute function public.set_updated_at();

create table public.class_members (
  class_id uuid not null references public.classes (id) on delete cascade,
  kid_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, kid_id)
);
create index class_members_kid_idx on public.class_members (kid_id);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  class_id uuid references public.classes (id) on delete cascade,
  kid_id uuid references public.profiles (id) on delete cascade,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  kind public.attachment_kind not null,
  storage_path text,
  url text check (url ~ '^https://'),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  constraint attachments_one_scope check (num_nonnulls(class_id, kid_id) <= 1),
  constraint attachments_kind_target check (
    (kind = 'file' and storage_path is not null and url is null)
    or (kind = 'link' and url is not null and storage_path is null)
  )
);
comment on table public.attachments is 'A file or link on a lesson: for everyone (no class, no kid), one class, or one kid.';
create index attachments_lesson_idx on public.attachments (lesson_id);
create index attachments_class_idx on public.attachments (class_id);
create index attachments_kid_idx on public.attachments (kid_id);
create index attachments_created_by_idx on public.attachments (created_by);
