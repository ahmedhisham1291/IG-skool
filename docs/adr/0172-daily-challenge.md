# 0172 A daily challenge of five questions

- Status: accepted
- Date: 2026-12-31
- Work item: W482

## Context

The owner wants a five-minute daily challenge: old topics stay fresh, and a streak (0170) can be kept on a day without time for a lesson.

## Decision

- The questions are quiz questions the kid once answered right, in finished lessons they may still open. The ones seen longest ago come first, and one from each lesson before a second one of any. Open mistakes stay with Master My Mistakes (0160).
- SQL draws the five at the first call of the day in Cairo and keeps them in `daily_questions`, so two phones or a restart see the same five. With fewer than five to choose from there is no challenge and no line on the home.
- `daily-challenge` sends them without a key and marks each one once, with its solution. It touches no attempt, grade or completion. It shares its question handling with `practice-mistakes` (`_shared/rounds.ts`).
- Five answers finish it, right or wrong: 15 points (0171) and a day of study (0170). A challenge begun before midnight can be finished after it.

## Consequences

- A kid who has just begun sees no challenge until the quizzes of finished lessons hold five right answers.
