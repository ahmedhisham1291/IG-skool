-- Saved lessons (docs/adr/0162): a kid marks a lesson to come back to. It is the kid's own list, so the
-- phone writes it straight through these policies; nobody else reads or writes it.
create table public.saved_lessons (
  kid_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (kid_id, lesson_id)
);
create index saved_lessons_lesson_idx on public.saved_lessons (lesson_id);
comment on table public.saved_lessons is
  'Lessons a kid marked to come back to (docs/adr/0162). The kid''s own rows only; a kid''s list ends with the profile.';
alter table public.saved_lessons enable row level security;
revoke all on public.saved_lessons from anon, authenticated;
-- The time is the server's: a client writes which lesson, nothing else.
grant select, delete on public.saved_lessons to authenticated;
grant insert (lesson_id) on public.saved_lessons to authenticated;
grant all on public.saved_lessons to service_role;

create policy strong_session on public.saved_lessons as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy "saved_lessons: own read" on public.saved_lessons for select to authenticated
  using (kid_id = (select auth.uid()));
-- Only a kid, and only a lesson they can see: the list is never longer than the content.
create policy "saved_lessons: a kid saves a live lesson" on public.saved_lessons for insert to authenticated
  with check (
    kid_id = (select auth.uid())
    and (select public.current_app_role()) = 'kid'
    and public.lesson_is_live(lesson_id)
  );
create policy "saved_lessons: own delete" on public.saved_lessons for delete to authenticated
  using (kid_id = (select auth.uid()));
