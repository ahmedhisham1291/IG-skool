# 0183 Training exams, and the important chapters

- Status: accepted
- Date: 2026-12-31
- Work item: W510

## Context

The owner studied twenty papers of the big test at the end of Year 9 and mapped their 592 question parts to our lessons. He wants the chapters and lessons the test asks about most to stand out, and 26 exams called "Year 8 Final Exam Training", with a link from every question to its lesson. A kid who solves the 26 exams should be ready for every type of question in the papers. The chapter exams stay as they are.

## Decision

- **Our own questions.** The papers and the workbooks belong to their publisher and this repository is public, so nothing is copied from them. `tooling/exam-bank/` holds about 380 templates, one for each type of question the papers ask, with our own words, names, numbers and pictures. Each has four sets of numbers and works its answers out in code.
- **26 exams** of 40 marks, 50 minutes and 2 attempts (`TRAINING_EXAM_SIZE`): a chapter exam's marks, with five minutes more because answers are typed on a phone (owner, 31 December 2026). Every template is used at least once, and the build fails when one has no room, so the exams together ask every type of question in the bank. Then the Learner 9 lessons with most marks in the papers come back with other numbers. Exams with an odd number need no calculator. Each slot has two alternatives, so the second attempt asks other questions.
- **A book of exams.** `exams` in `books.json` lists units that hold a `unit-test.json` and no lessons. `sections.exams_only` marks them: the unit and its exam are shown as soon as the exam is published, with no lesson to finish first. A training result is in no chapter grade.
- **The lesson of a question.** An own question of a `unit-test.json` may say `teaches`, a lesson's key. `question_lessons` keeps it and `get-attempt-review` sends it. The kid finds the link under each question of the review, also before the solutions are open. It is not shown during the exam, where it would tell the topic away and take the kid out of a timed exam. A lesson that kids cannot see yet has no link; the link appears by itself when the lesson is live.
- **Important** marks are made by `tooling/exam-bank/important.mjs` from the marks of each lesson in the papers (`weights.json`): a Learner 8 lesson with 12 marks or more, a Learner 9 lesson with 17 or more, a chapter with 35 or 50. A second count on 2 January 2027, which also took six papers of the end of Level 8, added Level 8 chapter 15 and the lessons of 1.1 and 15.3, and the lessons of Level 9 4.3 and 15.4 (owner, W572; `added` in the script). They ship with the app, not with the database.
- Parents see training results among the exams of their child. The lists of chapters leave the training book out, because it has no lessons to count.

## Consequences

- Tasks that a phone cannot mark (draw a graph, construct with compasses, explain in a sentence) are asked in another way: read the graph, choose the radius, choose the reason.
- To change a question, edit its template and run `node tooling/exam-bank/build.mjs`. A test fails when the files and the bank differ.
- The bank can fill chapter exams later: its templates name their lessons.
- "Year 8 Final Exam Training" is the owner's name for the book. The brand guard refuses the name of the test itself, written as one word.
