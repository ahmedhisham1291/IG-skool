-- Review of 27 December night (F-1): the read policy of profiles asked is_parent_of() and
-- teaches_kid() for every row scanned. The website's parent pages read v_subject_progress for a
-- list of kids, which scans profiles, so their time grew with the whole service: past the hosted
-- limit of 8 seconds at about 2,000 profiles. The caller's kids are worked out once per
-- statement now, as the policies of attempts and lesson_progress do (docs/adr/0111).
-- The rule is the same: visible_kid_ids() holds exactly the ids is_parent_of() or teaches_kid()
-- says yes to, for a strong session (strong_session_read asks for one on every other row anyway).
alter policy "profiles: self, family, teacher, admin read" on public.profiles
  using (
    id = (select auth.uid())
    or id = any ((select public.visible_kid_ids())::uuid[])
    or (select public.is_admin())
  );
