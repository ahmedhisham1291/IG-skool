-- The books are called Level 7, Level 8 and Level 9 (owner's decision, 31 December 2026,
-- docs/adr/0184; they were Learner 7, 8 and 9). A unit is found by its book and title, so the names
-- change here before the next publishing run, which would otherwise make the units a second time.
-- A kid's exam plan names the book too. Ids, progress and grades are not touched.
update public.sections
set book = regexp_replace(book, '^Learner (?=[0-9]+$)', 'Level ')
where book ~ '^Learner [0-9]+$';

update public.study_plans
set exam_book = regexp_replace(exam_book, '^Learner (?=[0-9]+$)', 'Level ')
where exam_book ~ '^Learner [0-9]+$';

comment on column public.sections.book is
  'The book the unit follows (`Level 8`), shown as a heading over its units; null: no heading (W181).';
