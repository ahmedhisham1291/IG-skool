# 0008 Progress and grades are read through invoker views and functions

- Status: accepted
- Date: 2026-12-07
- Work item: W13

## Context

Kids, parents, teachers and admins all read the same numbers (completion, grades, attempts used, history), each for a different set of kids. The access rules already exist as RLS on the tables, and the counting rules (only submitted attempts count, every started exam uses an attempt, only live lessons count) must be written once.

## Decision

- Views `v_lesson_progress`, `v_section_progress`, `v_subject_progress`, `v_attempt_history` (and `v_lesson_grades`) are `security_invoker`: they compute the numbers, and the caller's RLS decides which rows exist. A weak session gets no rows.
- The screens call `security invoker` functions (`kid_lesson_progress`, `kid_section_progress`, `kid_subject_progress`, `kid_attempt_history`, `kids_progress_summary`, `class_lesson_progress`). They filter and order the views, and raise `42501` when the session is weak or the caller may not see the kid or class, so a screen can tell "not allowed" from "nothing yet".
- Only submitted attempts count for a grade, quizzes included; `v_lesson_grades` now follows the same rule. An open quiz counts once it is closed.

## Options considered

- Security definer functions with their own access checks: a second copy of the access rules, and a mistake would leak every kid's data.
- Edge Functions: an extra hop for read-only data that RLS already protects.

## Consequences

Numbers are computed per request; at launch sizes this is cheap. If a teacher's grid or the admin summary becomes slow, add a materialised table written by the Edge Functions, keeping these functions as the interface.

## Addendum (review of 20 December, morning): a class is read in one statement

The teacher's grid and summary became slow, as foreseen above, but the fix is not the materialised
table: row-level security stays the only gate. The read policies of `attempts` and
`lesson_progress` test the caller's kids as a set computed once per statement
(`visible_kid_ids()`, defined through `can_see_kid()`), and the class functions read the lessons
once through `lesson_progress_of_kids()`, an invoker function that answers the rows of
`v_lesson_progress`. Still no security definer function with its own access checks. See adr 0111.
