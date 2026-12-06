-- W02 row-level security: switch it on everywhere, set table grants, and add the
-- restrictive strong_session() policy to every table.

-- RLS on for every table in public (deny by default).
do $$
declare
  t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Grants: anonymous users get nothing; signed-in users get only what a policy can allow.
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon;

grant select on
  public.profiles, public.consents, public.kid_sessions,
  public.subjects, public.sections, public.lessons, public.lesson_videos,
  public.classes, public.class_members, public.attachments,
  public.questions, public.question_keys, public.assessments, public.assessment_questions,
  public.attempts, public.attempt_answers, public.lesson_progress,
  public.notifications, public.push_tokens, public.notification_prefs,
  public.plans, public.subscriptions, public.entitlements,
  public.app_settings, public.audit_log
to authenticated;

grant update (display_name) on public.profiles to authenticated;
grant insert (parent_id, kid_id, text_version) on public.consents to authenticated;
grant insert, update, delete on
  public.subjects, public.sections, public.lessons,
  public.classes, public.class_members,
  public.questions, public.question_keys, public.assessments, public.assessment_questions,
  public.plans, public.app_settings
to authenticated;
grant insert, delete on public.attachments to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant insert, update, delete on public.push_tokens to authenticated;
grant insert, update on public.notification_prefs to authenticated;

-- Restrictive strong_session() on every table. Two exceptions, for reads only:
-- a user's own profiles row, and the public keys of app_settings.
do $$
declare
  t text;
begin
  for t in
    select tablename from pg_tables
    where schemaname = 'public' and tablename not in ('profiles', 'app_settings')
  loop
    execute format(
      'create policy strong_session on public.%I as restrictive for all to authenticated '
      'using ((select public.strong_session())) with check ((select public.strong_session()))',
      t
    );
  end loop;
end;
$$;

create policy strong_session_read on public.profiles as restrictive for select to authenticated
  using (id = (select auth.uid()) or (select public.strong_session()));
create policy strong_session_insert on public.profiles as restrictive for insert to authenticated
  with check ((select public.strong_session()));
create policy strong_session_update on public.profiles as restrictive for update to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session_delete on public.profiles as restrictive for delete to authenticated
  using ((select public.strong_session()));

create policy strong_session_read on public.app_settings as restrictive for select to authenticated
  using (is_public or (select public.strong_session()));
create policy strong_session_insert on public.app_settings as restrictive for insert to authenticated
  with check ((select public.strong_session()));
create policy strong_session_update on public.app_settings as restrictive for update to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session_delete on public.app_settings as restrictive for delete to authenticated
  using ((select public.strong_session()));
