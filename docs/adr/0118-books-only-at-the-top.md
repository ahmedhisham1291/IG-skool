# 0118 Books only at the top: Learner 7, 8 and 9, each once

- Status: accepted
- Date: 2026-12-21
- Work item: W208
- Extends: 0108 (two books), 0112 (books for every kid), 0117 (every lesson shown)

## Context

On build 8 with the latest update the owner saw "Learner 7" twice on the Learn page and a heading
"Mathematics" with a chapter under it. He expects three collapsible books, Learner 7, Learner 8
and Learner 9, and nothing named "Mathematics" as a container.

The test project holds two subjects, both titled "Mathematics": Year 7 (Learner 7, chapters 1 to
16, and the early demo unit "Number" at position 1 with no book and only draft lessons) and Year 8
(Learner 8 at 1 to 16, Learner 9 at 101 to 115). The Learn page drew, per subject in subject
order, one heading per *run* of units with the same book (`groupByBook`), and a run without a book
under the subject's title as soon as there were two subjects. The units came ordered by position,
then title, so Year 7 read: Learner 7 [Chapter 1: Integers], "Mathematics" [Number], Learner 7
[Chapter 2 to 16]. The outline query (`kid_section_progress`) listed every published unit, even
one with no live lesson. The parent's page of a child sorted the units of both subjects by
position alone and grouped runs the same way, so there every book was repeated many times.

## Decision

- **The top level is books, and only books.** `booksOf()` in `packages/shared` (next to
  `lessonsOfSection`) is the one rule: units are grouped by their book's name across subjects,
  each book once; books come in the order of their lowest book number (a subject's main book
  first, adr 0108), then by name with numbers read as numbers (Learner 7, 8, 9, 10); a book's
  units by position, then title. A unit with no book is not shown. The kid's Learn page, the kid's
  progress page, the teacher's page of a kid (phone) and the parent's page of a child all read it.
  The outline model carries `books`; `subjects` stays for the totals.
- **The subject title is never a heading** while each year has one course. Subjects stay in the
  data model (school year, classes, publishing). If a year later has two subjects whose books
  share a name, they would merge under one heading: the design then adds a subject switch above
  the books, decided at that time.
- **A unit with no live lesson is not in the outline, by the server.** `kid_section_progress()`
  lists a unit only when it shows a live lesson (`lesson_is_live()`), its own or one placed in it.
  Coming-soon lessons and recap items are live, so every chapter of the books stays (adr 0117).
  Access is unchanged: the unit stays readable, `section_is_live()`, RLS and the counting views
  are not touched. The apps only leave out what the server already leaves out, plus units with no
  book, which the content never makes: every year under `content/` has `books.json`, which names
  the book of every unit, and the seed's demo unit now names "Learner 7".
- **Names.** A chapter reads "Chapter 1: Integers" under its book; where it stands alone (the
  Continue card, the teacher's chapter heads, the parent's chapter page) it reads
  "Learner 8 · Chapter 1: Integers", since every book has a chapter 1. The Continue card never
  leads to a lesson whose unit is not shown.
- Open and closed state keeps its keys (`bookKey(subject, book number)`), so what a kid opened
  before the update stays open.

## Consequences

- JavaScript and SQL only: reaches the installed build by app update, and the test server by the
  deploy. No native change.
- On a database rebuilt from `seed.sql` the demo unit shows as Learner 7 "Chapter 1: Number" with
  its two demo lessons, as on any fresh local stack; on the test project its lessons are drafts,
  so the server leaves it out whether or not the unit is published.
- The web panel's content pages are for staff and still show subjects (two named "Mathematics",
  one per year); renaming them is data and is left to the owner.
