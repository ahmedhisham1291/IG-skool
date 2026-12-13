-- W48 Narration recorded elsewhere (docs/CONTENT_PIPELINE.md, "Narration"). A recording of a whole
-- lesson is handed over as a short-lived https address on elevenlabsusercontent.com: one row in
-- content_narration_sources, written by SQL by whoever made the recording. The "Publish lessons"
-- run fetches it, checks it, applies the listed edits, keeps the result in the private `narration`
-- bucket under the lesson and the hash of the narration text, and deletes the row. Later runs read
-- the bucket. Both are reached only by content-publish with the service role.

create table public.content_narration_sources (
  lesson_key text primary key
    constraint content_narration_sources_key_format check (
      char_length(lesson_key) <= 200
      and lesson_key ~ '^year-(7|8|9|10|11|12)/[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$'),
  url text not null
    constraint content_narration_sources_url check (
      char_length(url) <= 4000 and url ~ '^https://([a-z0-9-]+\.)*elevenlabsusercontent\.com/'),
  narration_hash text not null check (narration_hash ~ '^[0-9a-f]{64}$'),
  edits jsonb not null default '[]'::jsonb check (jsonb_typeof(edits) = 'array' and jsonb_array_length(edits) <= 20),
  created_at timestamptz not null default now()
);
comment on table public.content_narration_sources is
  'Narration recordings waiting to be fetched by the Publish lessons run (W48); each row is deleted once its audio is in the narration bucket. Service role only.';

alter table public.content_narration_sources enable row level security;
revoke all on public.content_narration_sources from anon, authenticated;
create policy strong_session on public.content_narration_sources as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('narration', 'narration', false, 31457280, array['audio/mpeg', 'audio/wav'])
on conflict (id) do nothing;

create policy "narration: no direct access" on storage.objects as restrictive for all
  to anon, authenticated
  using (bucket_id <> 'narration') with check (bucket_id <> 'narration');
