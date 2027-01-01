# 0192 Four attempts at a chapter exam, and exam mistakes to put right

- Status: accepted
- Date: 2027-01-01
- Work item: W549
- Changed by: 0193 (each attempt opens its own solutions)

## Context

The owner, 1 January 2027: "Make 4 attempts for each exam, keep the degrees for each kid for each attempt", and "add any question the kid couldn't solve to the questions he needs to review again". Until now a chapter exam had 2 attempts (docs/adr/0188), its first page named only the latest result, and Master My Mistakes held quiz questions only (docs/adr/0160).

## Decision

- **Four attempts** at every chapter exam (`CHAPTER_EXAM_SIZES`, the content check). Questions, marks and time stay.
- **Four different exams.** Every slot has at least 4 questions (`POOL_RULES.chapterExam`), so no attempt repeats a question. Where a chapter had too few, templates were written for it (`tooling/chapter-exams/bank-four-attempts.mjs`). Old questions stay. Where a slot held only questions that quizzes show, `arrange.mjs` pairs it with questions of the exams alone, so every chapter of docs/adr/0191 keeps two such questions in each slot. The draw of docs/adr/0191 takes the questions the kid has never met first, in all four.
- **Every grade is kept and shown.** `attempts` always held one row per attempt. The exam's first page now lists them: number, day and grade, and a press opens the results. The grade of the chapter is still the best one.
- **Exam questions in Master My Mistakes.** A question of a handed-in exam that was wrong, half right or left empty is an open mistake at once, in chapter exams and in training exams. Of an exam sent too late, only the wrong answers count: an empty one may only mean that the time ran out. It closes with a right answer in practice without a hint, or in a later exam.
- **No answers given away.** An open exam is left out until it is handed in. Practice shows the worked solution of a question the kid has already been asked; the other attempts ask other questions. The exam report opens its solutions as before, after the last attempt or with full marks.
- **The lesson of an exam question** comes from `question_lessons`. The publishing run now records it for the questions that lesson packs lend to an exam too, so old exam questions have their lesson as well. While kids cannot open that lesson (`lesson_open` false) the screen shows its name without a link.

## Consequences

- A kid who used both attempts has two more. The solutions of their reports close again until the fourth attempt or full marks.
- Mistakes of exams already handed in appear in the list too, from the day this is live.
- The training exams keep 2 attempts: each slot there holds 2 questions.
- A change to a bank must leave 4 questions in every slot; the tool and the content check fail otherwise.
