# 0174 A timetable to a school exam

- Status: accepted
- Date: 2026-12-31
- Work item: W484

## Context

The owner wants a countdown to the school's exam with a daily plan. The home had also grown to a long list of lines: goal, streak, points, challenge, search and saved lessons.

## Decision

- A kid sets a date and one book of the app (`study_plans.exam_on`, `exam_book`, written by `set_exam_plan()`). A parent sees the countdown on the child's page and does not set it. An exam that is over shows nothing.
- What to do each day is counted on the phone from the lesson list it already has, so it is always right after a lesson: the lessons left in the book, shared over the days, with a fifth of the time (one to seven days) kept free before the exam.
- No day asks for more than three lessons. When that is not enough, the screen says so and suggests the hardest topics first, instead of asking for the impossible.
- The date is picked from our own month calendar in the kit; no native picker is added.
- The streak, the points and the week's goal become three figures side by side on the home (`StatStrip`). The lines below them are things to do: the challenge, the exam, finding a lesson, saved lessons.

## Consequences

- An exam over some chapters of a book only is planned as the whole book.
