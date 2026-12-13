# 0029 Results refresh, removed questions, completable lessons, shared exam questions

- Status: accepted
- Date: 2026-12-13
- Work item: W35

## Context

A logic review found five places where the rules of CLAUDE.md and the code disagreed: the phone kept showing old completion and grades after an attempt, an exam could not be handed in after an editor removed one of its questions, a section with a notes-only lesson never reached 100%, a question shared by two exams gave away the key of the second, and a fraction answer was marked `incorrect` where the key asked for a precision.

## Decision

- **Results refresh.** `src/lib/resultsChanged.ts` in the phone app is a small registry: the learn and progress features subscribe from their `api/keys.ts` and refresh their own queries; the assessments feature calls `resultsChanged()` after `submit-attempt` and after the answer that closes a quiz. No feature touches another's query keys. The playback token is left alone so an open video keeps playing.
- **Removed questions.** `submit-attempt` leaves out answers to questions no longer in the exam; the score counts the rest. The panel does not refuse removing a question from a published exam: the server now copes, and refusing would block an editor fixing a broken question.
- **Completable lessons.** `lesson_completable()` (a ready video or a published exam) decides which lessons count in `v_section_progress`, `v_subject_progress` and `kids_progress_summary()`. Such a lesson still shows in the lesson list. This matches `completeIfDone`, which never completes a lesson with neither.
- **Shared exam questions.** `get-attempt-review` withholds the key and solution of a question that also sits in another published exam the kid has not finished (same `examFinished()` rule). Existing rows need no change, and editors may still reuse questions. An unpublished exam is not counted, so it cannot hold back solutions for good; the cost is that a question reused in a draft exam that is published later may already have been seen. Editors should write new questions for a new exam.
- **Fractions and precision.** A fraction whose value rounds to the expected answer answers `precision` when a precision is asked. A key that looks like a rounded simple fraction (3 or more decimal places, denominator up to 20) with fractions allowed and no precision needs a tolerance: `authoredQuestionSchema` refuses it, so the question editor and lesson packs ask for one.

## Options considered

- One exam per question (a trigger): it would not cover existing shared rows and would stop editors from reusing questions. Rejected for the per-review check.
- Leaving notes-only lessons out of `v_lesson_progress`: it would hide them from the lesson list. Rejected.
