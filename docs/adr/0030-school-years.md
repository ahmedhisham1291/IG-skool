# 0030 School years as data: one year per kid, one year per subject

- Status: accepted
- Date: 2026-12-13
- Work item: W34

## Context

The app now covers Cambridge mathematics for six school years in Egyptian IG schools: Years 7 to 9
(Cambridge Lower Secondary Mathematics 0862, Stages 7 to 9), Years 10 and 11 (Cambridge IGCSE
Mathematics 0580) and Year 12 (AS and A Level). Launch starts with Years 7 to 9; the other years
are added later as data. What Year 9 holds (Stage 9, a pre-IGCSE course, or both) is not decided,
so nothing may assume one answer. A kid must see the content of their own year only, enforced by
the server. The data model is fixed: columns may be added, nothing renamed.

## Decision

- `profiles.school_year` (smallint, 7 to 12): set for every kid and for nobody else (a trigger and a
  check). The parent chooses it in `create-kid` (required) and changes it with `update-kid`;
  neither the kid nor the parent can write it directly (no column grant).
- `subjects.school_year` (smallint, 7 to 12, default 7, not null). A year's course is one or more
  subjects of that year, so Year 9 can hold "Stage 9", "Pre-IGCSE" or both without code changes.
- One check, `year_allows_subject/section/lesson(user, id)`: true for anyone who is not a kid, and
  for a kid only when the content's subject is of the kid's year. It is a restrictive select
  policy on `subjects`, `sections`, `lessons`, `lesson_videos`, `assessments` and `attachments`,
  and part of `can_access_lesson()`, so playback, attempts, attachment links and notifications
  follow it.
- Progress views count a kid's live lessons of their own year only, so a parent's totals are right.
- Existing subjects and kids become Year 7, where all content so far lives: nobody loses access.
- `SCHOOL_YEARS` and `schoolYearSchema` live once in `packages/shared`.

## Options considered

- A `school_years` table with a foreign key: more joins and an admin screen for six fixed numbers.
- The year on sections or lessons: a subject would mix years, and every content row would need it.
- A year on classes only: kids outside a class would see everything, and the rule would not hold.
- Hiding other years in the apps only: against "treat every client as hostile".

## Consequences

Adding a year's course is adding a subject with that year. A kid moved to a new year sees the new
year's content at once; their old attempts and progress stay stored but drop out of the progress
views, and come back when the kid is moved back (W40, adr 0045, which also says what a parent sees). If a kid ever needs two years at once (catch-up work), this becomes a list of years per kid.

## Addendum, 26 December 2026

Since W191 the year no longer limits content (docs/adr/0112), and the restrictive `school_year`
select policies described above are dropped (migration
`20261226220000_school_year_policies_dropped.sql`). `year_allows_*()` stay inside
`can_access_lesson()` and `can_access_section()`.
