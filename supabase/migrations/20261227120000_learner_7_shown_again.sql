-- The Learner 7 book is shown again (owner's decision, 27 December 2026). Since the rule that kids
-- and parents see complete lessons only (docs/adr/0137), an unfinished book shows just its finished
-- lessons, so the reason it was hidden for launch (docs/adr/0125) no longer holds. Only the
-- subject's flag changes; nothing else is touched.
update public.subjects s set published = true
where s.slug = 'mathematics' and s.school_year = 7 and not s.published
  and exists (select 1 from public.sections x where x.subject_id = s.id and x.book = 'Learner 7');
