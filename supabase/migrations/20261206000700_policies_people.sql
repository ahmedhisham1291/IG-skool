-- W02 permissive policies: people, sessions, classes, progress, notifications, plans, settings.
-- Writes not listed here (attempts, answers, progress, notifications, sessions, codes, audit)
-- are made only by Edge Functions with the service role.

-- profiles
create policy "profiles: self, family, teacher, admin read" on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or (select public.is_parent_of(id))
    or (select public.teaches_kid(id))
    or (select public.is_admin())
  );
create policy "profiles: own display name" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- consents
create policy "consents: parent and admin read" on public.consents for select to authenticated
  using (parent_id = (select auth.uid()) or (select public.is_admin()));
create policy "consents: parent accepts" on public.consents for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and (select public.current_app_role()) = 'parent'
    and (kid_id is null or (select public.is_parent_of(kid_id)))
  );

-- kid_sessions
create policy "kid_sessions: kid, parent, admin read" on public.kid_sessions for select to authenticated
  using (kid_id = (select auth.uid()) or (select public.is_parent_of(kid_id)) or (select public.is_admin()));

-- classes and members (admins manage)
create policy "classes: teacher, members, admin read" on public.classes for select to authenticated
  using (teacher_id = (select auth.uid()) or (select public.in_class(id)) or (select public.is_admin()));
create policy "classes: admin insert" on public.classes for insert to authenticated
  with check ((select public.is_admin()));
create policy "classes: admin update" on public.classes for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "classes: admin delete" on public.classes for delete to authenticated
  using ((select public.is_admin()));

create policy "class_members: kid, parent, teacher, admin read" on public.class_members for select to authenticated
  using ((select public.can_see_kid(kid_id)) or (select public.teaches_class(class_id)));
create policy "class_members: admin insert" on public.class_members for insert to authenticated
  with check ((select public.is_admin()));
create policy "class_members: admin update" on public.class_members for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "class_members: admin delete" on public.class_members for delete to authenticated
  using ((select public.is_admin()));

-- attempts, answers, progress (read only)
create policy "attempts: kid, parent, teacher, admin read" on public.attempts for select to authenticated
  using ((select public.can_see_kid(kid_id)));
create policy "attempt_answers: kid, parent, teacher, admin read" on public.attempt_answers for select to authenticated
  using ((select public.can_see_attempt(attempt_id)));
create policy "lesson_progress: kid, parent, teacher, admin read" on public.lesson_progress for select to authenticated
  using ((select public.can_see_kid(kid_id)));

-- notifications and preferences
create policy "notifications: own read" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "notifications: own mark read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "push_tokens: own read" on public.push_tokens for select to authenticated
  using (user_id = (select auth.uid()));
create policy "push_tokens: own insert" on public.push_tokens for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "push_tokens: own update" on public.push_tokens for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "push_tokens: own delete" on public.push_tokens for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "notification_prefs: own read" on public.notification_prefs for select to authenticated
  using (user_id = (select auth.uid()));
create policy "notification_prefs: own insert" on public.notification_prefs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "notification_prefs: own update" on public.notification_prefs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- plans (unused at launch)
create policy "plans: active or admin read" on public.plans for select to authenticated
  using (active or (select public.is_admin()));
create policy "plans: admin insert" on public.plans for insert to authenticated
  with check ((select public.is_admin()));
create policy "plans: admin update" on public.plans for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "plans: admin delete" on public.plans for delete to authenticated
  using ((select public.is_admin()));

create policy "subscriptions: parent and admin read" on public.subscriptions for select to authenticated
  using (parent_id = (select auth.uid()) or (select public.is_admin()));
create policy "entitlements: owner, parent, admin read" on public.entitlements for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_parent_of(user_id)) or (select public.is_admin()));

-- app_settings
create policy "app_settings: public keys or admin read" on public.app_settings for select to authenticated
  using (is_public or (select public.is_admin()));
create policy "app_settings: admin insert" on public.app_settings for insert to authenticated
  with check ((select public.is_admin()));
create policy "app_settings: admin update" on public.app_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "app_settings: admin delete" on public.app_settings for delete to authenticated
  using ((select public.is_admin()));

-- audit_log
create policy "audit_log: admin read" on public.audit_log for select to authenticated
  using ((select public.is_admin()));
