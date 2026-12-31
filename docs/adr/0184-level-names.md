# 0184 The books are called Level 7, Level 8 and Level 9

- Status: accepted
- Date: 2026-12-31
- Work item: W511

## Context

The apps headed the content "Learner 7", "Learner 8" and "Learner 9". The owner decided on 31 December 2026
to change "Learner" to "Level", so that the names do not read as the title of a publisher's book.

## Decision

- Everything a kid, a parent or staff sees as a book name says "Level". `books.json` holds the names, and a
  migration renames `sections.book` and `study_plans.exam_book`.
- Lesson ids (`L8-15.2a`), folders, lab slugs and chapter numbers stay, so progress, grades and videos stay.
- "Learner 8, section 7.6, page 160" in a withdrawal reason or a lesson's README is a reference to a printed
  book, not our name, and stays as it is. So do older ADRs, the review log and merged migrations.

## Consequences

- The migration must reach a project before lessons are published there from this commit: a unit is found by
  its book and title. The workflows already do it in that order.
- An old link to the panel with `?book=Learner 8` no longer finds the book.
