# 0108 Two books in one year: units name their book, a lesson can be shown in a second unit

- Status: accepted
- Date: 2026-12-19
- Work item: W181

## Context

Year 8 kids in the owner's schools study from two books: the Year 8 book and parts of the Year 9
book, each school picking its own sections. The owner asked for the Year 8 lessons under
"Learner 8" and "Learner 9" (his words), each in its book's own unit and section order. Of the 36
Year 8 lessons, 10 follow the Year 8 book only, 6 the Year 9 book only, and 20 teach a topic as both
books do (the Year 8 section and the matching Year 9 section in one video). He decided that those
20 stay whole and are shown in both groups: one lesson, one video, quiz, exam and lab, and one
set of progress, attempts and grades. Finishing it in one group shows it finished in the other.

Options:

1. Two subjects for Year 8 (as the bridging course of Year 9, adr 0066). Every progress screen
   already heads subjects. But a class belongs to one subject (`classes.subject_id`): a teacher's
   class on Learner 8 would not see the Learner 9 lessons, and a lesson shown in both subjects
   would be counted in two subject totals.
2. Copies of the 20 lessons. Two sets of progress and grades for one piece of teaching: refused
   by the owner.
3. One subject; each unit names its book (`sections.book`), and a lesson may be shown in a second
   unit of its own subject (`lesson_placements`), besides its home unit (`lessons.section_id`).

## Decision

Option 3.

- `sections.book` (text, null): the app shows one heading per book over its units; null keeps
  today's single "Sections" heading, so other years do not change.
- `lesson_placements(lesson_id, section_id, position)`: a lesson shown in another unit. A trigger
  keeps a placement in the lesson's own subject (so its school year) and never in its home unit;
  moving a lesson's home or a unit's subject drops placements that no longer fit. Readable with
  the lesson and the unit (their own published and school-year policies decide), written by
  editors and the service role. `kid_lesson_placements(kid)` gives the outline what it needs, for
  whoever may see the kid.
- Access is the lesson's, through its home unit: `can_access_lesson()` and the year rules do not
  change, and a placement cannot leave the year.
- Counting. A lesson has one row of `v_lesson_progress` (its home unit), so a subject counts it
  once (`v_subject_progress`, the class pages, the weekly report). A unit counts every lesson it
  shows (`v_section_progress`), its own and those placed in it: each unit is what the kid sees in
  it, so a both-books lesson counts in a unit of each book, and the two books' figures are never
  added up on any screen. A unit's end-of-unit test waits for every live lesson it shows (a lesson
  placed from a hidden unit is not waited for, adr 0109), while `publish_unit_test` waits until
  every lesson the unit shows, its own and those placed in it, has the status published (by
  status only, whatever their units). Publishing a lesson publishes the units it is placed
  in, as it does its home unit (never one staff hid, adr 0074).
- Content. `content/year-<n>/books.json` names the book of the year's unit folders (`main`) and
  lists each other book's units (number, title) with their lessons in the book's order; a lesson
  listed plainly moves to that unit, a lesson listed with `also` stays home and is shown there too.
  A unit of another book sorts at `position + number` (Learner 9 at 100). Folders and keys never
  move. The publish request carries `section.book` and `also`; content-publish finds a unit by
  subject, title and book, takes over a bookless unit of the same title the first time (so the
  existing Year 8 units keep their ids and their unit test), and sets the lesson's placements to
  exactly the listed ones.

## Consequences

- Kids keep every record: lessons are moved or placed in place, by id. Teachers' class pages show
  every lesson once, under its home unit.
- Every Year 8 request gains a book, so each Year 8 pack hash changes once and the next publishing
  run re-imports the 36 lessons in place (no video work: the video hash is separate); runs after
  that report them unchanged.
- The web panel's content pages list a unit's own lessons only; placements are managed by
  books.json. Wherever the panel names a unit it names its book too: a small "Learner 9" before
  the lesson count in the subject tree (a book's units kept together on screen, stored positions
  unchanged), and the path "Learner 9 › Fractions" in menus, dialogs, the lesson's path, the
  unit pickers of quizzes, exams and files, and the class pages; a unit without a book shows its
  title alone. Because hiding or deleting a lesson's home unit, or drafting or deleting the
  lesson, takes it from every unit that shows it, the panel says so first: a lesson row reads
  "Also in Learner 9 › Fractions", the unit's Hide item and delete dialog say how many of its
  lessons go from which other units, and the lesson editor's state note and delete dialog name
  them; students are named only where they see the lesson today (lesson, its home unit and
  subject, and the other unit all published), since a placement adds no visibility of its own
  (review E-14, 19 Dec). A phone app from before this change shows the Learner 9 units with
  their counts but without the placed lessons until it gets the update (JavaScript only, by app
  update).

## Addendum, 20 December 2026: only the main book takes over a unit without a book (A-27)

A unit without a book predates the year's books, so it belongs to the year's main book. Until
now the first book to ask took it over: in a first run where a main-book lesson failed and the
other book's lesson of the same unit title went through (five Year 8 titles are in both books),
the main book's unit and its lessons would have gone to the other book.

- The section of a publishing request carries `adopt` with every book, and only with a book
  (`publishSectionSchema` refuses one without the other): true for a unit of the year's main
  book (`books.json` `main`), false for another book's. `ensureSection()` looks for a unit
  without a book only when it is true; otherwise the book gets a unit of its own.
- The tool adds the sign after it takes the pack and test hashes, so no lesson or unit test is
  imported again because of it. A year without `books.json` sends neither a book nor a sign and
  behaves as before.
- Old and new side by side. "Publish lessons" waits for a running server deploy (docs/adr/0075),
  so a newer tool meets an older function only when that wait is skipped (GitHub unreadable, the
  15-minute limit, a failed deploy). The older function's strict schema then refuses every request
  of a year with books (lessons and unit tests, whichever book): nothing is written, those lessons
  fail in that run, their hashes are not saved, and the next run imports them. An older tool
  (a run queued behind a newer server merge) sends books without the sign, which the newer
  function refuses the same way. Either way no unit is taken over wrongly and the sign is never
  dropped in silence; the cost is one failed run for the changed lessons of such a year. A
  lesson whose pack is unchanged sends no request, so a merge that changes no Year 8 lesson
  meets neither case.

## Addendum, 26 December 2026: the panel's content list is by book (W241)

The content list showed subjects, so Learner 9 could not be found behind a second row called
"Mathematics". The owner asked for Learner 7, Learner 8 and Learner 9 as entries.

- Display only: a subject whose sections have books shows one row per book, and a row opens the
  subject with `?book=<name>`, checked against the subject's own books (an unknown name shows the
  whole subject). The order of the books is the apps' own (`booksOf()`, adr 0118). Sections without a book in such a subject keep a row of their own, so nothing is
  out of reach.
- Edit, publish, hide, delete and the order still belong to the subject. The row menu names the
  whole subject, its books share one drag handle, and a book's screen that shows only a part of the
  subject leaves those actions to the list and to the "Whole subject" tab.
- The panel does not set a section's book (`books.json` does), so a section added from a book's
  screen has none, and the screen moves to the whole subject to show it.
