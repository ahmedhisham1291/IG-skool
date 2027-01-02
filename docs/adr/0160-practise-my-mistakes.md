# 0160 Practise my mistakes

- Status: accepted
- Date: 2026-12-30
- Work item: W450
- Changed by: 0168 (its name, now "Master My Mistakes", and its card on the home), 0192 (exam questions are in the list too), 0195 (the kid chooses all or one chapter)

## Context

The owner asked for a better experience for kids, first a way to go over what they got wrong. Every quiz answer is already stored with its marking, but a kid met a missed question again only by taking the whole quiz once more.

## Decision

- A mistake is a question of a published lesson quiz whose last quiz answer by the kid was wrong. It is closed by a right answer, in practice or in a quiz, and opened again by a later wrong quiz answer (`open_mistakes()` in SQL).
- Exam questions are left out: a question is in quizzes or in exams, never both, and a chapter exam may still be taken again.
- `practice-mistakes` draws a round of at most 10, those never practised first, and marks one answer at a time with the engine of the quizzes. It marks and explains only an open mistake of the caller, so it gives the key of no other question away.
- Practice is kept in its own table, `practice_answers`, with the latest answer per question and never the text of it. No attempt, grade or completion changes.
- `kid_mistakes()` counts the open mistakes by lesson, for the kid and for whoever may see the kid's progress.
- The kid's home shows one line above the books, only while there is a mistake. The top level of the content is still books only (0118): the line is not content.

## Consequences

- One more table to delete with a kid: it follows the profile by its foreign key.
- An app without this screen is not affected.
