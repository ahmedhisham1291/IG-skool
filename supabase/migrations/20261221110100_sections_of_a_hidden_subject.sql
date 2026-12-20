-- Review 20 Dec night (S-6, docs/adr/0112, addendum of 21 Dec): a published section of an
-- unpublished subject was listed (title and book) to every signed-in user, of every year since
-- W191. A section is read when it is live (published, in a published subject, section_is_live()),
-- as a lesson is read when it is live; editors and admins read every section as before.

drop policy "sections: published or editor read" on public.sections;
create policy "sections: live or editor read" on public.sections for select to authenticated
  using ((select public.is_editor()) or (select public.section_is_live(id)));
