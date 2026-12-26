-- The Learner 7 book is hidden for the first store release (docs/adr/0125): 71 of its 72 lessons
-- are still "Coming soon". Only the subject's flag changes; its chapters, lessons and results stay.
-- `ever_published` is already true for it, so publishing runs keep it hidden (docs/adr/0074).
-- To bring it back: publish the subject in the panel (Content), or set the flag in a new migration.
update public.subjects s set published = false
where s.slug = 'mathematics' and s.school_year = 7 and s.published
  and exists (select 1 from public.sections x where x.subject_id = s.id and x.book = 'Learner 7');
