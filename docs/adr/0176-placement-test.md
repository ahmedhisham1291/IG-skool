# 0176 A placement test

- Status: accepted
- Date: 2026-12-31
- Work item: W486

## Context

The owner wants a short test for new kids that shows where to begin. A kid who joins in the middle of a school year meets three books of sixteen chapters and does not know which topics need work.

## Decision

- The kid chooses a book and gets one question from each of its chapters, drawn at random from the quizzes of its lessons: at most sixteen, about a quarter of an hour. The test can be left and continued, and taken again with other questions.
- Each answer is marked at once with its solution. There is no hint and no link to the lesson, which would tell the topic away.
- The result lists the chapters answered wrong first, in the order of the book, with a button to the first of them. It says plainly that one question is only a sign. Nothing is locked, skipped or completed by it.
- `placement_questions` holds the latest test only. No attempt, grade, points or day of study comes from it. A question with a picture file is left out, because its link is renewed through an attempt.
- The home offers the test until five lessons are finished or the test is; after that it is on the progress tab.

## Consequences

- A chapter whose quizzes all have picture files, or that has no live lesson, is not in the test.
- Parents do not see the result yet.
