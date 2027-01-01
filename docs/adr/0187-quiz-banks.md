# 0187 A lesson quiz shows 10 questions from a bank of any size

- Status: accepted
- Date: 2027-01-01
- Work item: W524

## Context

The owner, 1 January 2027: add the questions of the bank (docs/adr/0183) to the lesson quizzes; a lesson without a quiz gets one; the quiz shows a kid 10 questions a time, its bank may hold any number, and the questions change each time the kid opens it again. "Don't remove or replace old quizzes questions." Until now a quiz showed between 3 and 32 questions, and about half of them asked the same ones on every try.

## Decision

- **One number.** `POOL_RULES.quiz.shown` is 10. The content check fails a quiz that does not show 10 questions, or all of them while its bank holds fewer than 10.
- **The draw is unchanged** (docs/adr/0115). A quiz of 10 slots shows one question of each, first the ones the kid has not seen, then the ones seen longest ago. A bank grows by adding alternatives to the slots, so no server or app code changes. An open attempt keeps the questions it began with.
- **The bank in the quizzes.** `tooling/quiz-bank/fill.mjs` writes every set of numbers of every template (4 each) into the pack of the lesson it teaches, as `bank-<template>-<set>`, and shares the quiz's questions over the slots: equal marks in a slot, and a kind of question stays together unless there are too few kinds. It can run again after the bank grows.
- **The lesson that teaches it.** All 383 templates were read beside their lessons. 10 were linked to a lesson that does not teach them, and 2 to a lesson that is withdrawn (`TAUGHT_IN` in `tooling/exam-bank/build.mjs`); their questions joined the right quiz, and their link in the training exams is right too. The exams keep their questions.
- **Old questions stay.** Their text, key, marks and place in the quiz are untouched; only the slot number may change. The tool never writes a question it did not add, and a test holds it to that.
- **A small bank.** With 10 to 19 questions some come back on the next try, because 10 are shown. A slot with one question is an error only where another slot of the same marks has one to give. The phone says "New questions each try" only where it is true (docs/adr/0115, addendum).
- **Questions written for the quizzes.** 121 lessons still held fewer than 20 questions, and the owner asked for new ones. `tooling/quiz-bank/bank/` holds their templates: our own words, numbers and pictures, each for one lesson, with 4 sets of values (`own-<lesson>-k<template>-<set>`). A test holds every Year 8 lesson that is not withdrawn to 20 questions or more, so that two tries in a row can be different. Every typed solution ends with the answer, which the help needs too (docs/adr/0173).
- **A question alone with its marks.** An old question whose marks no other question has would come back on every try. An added question joins its slot and counts for the same marks there; the old question's marks never change.
- **Lessons with no quiz.** They get one and are no longer marked `coming_soon`. Kids still see them as "Coming Soon" until video, notes and lab are there (docs/adr/0137), and they count for nothing until then.

## Consequences

- The training exams and the quizzes share their questions, so a kid can meet a training question in a quiz first. The owner asked for these questions in both.
- A slot may hold more than one skill where old slots were joined to make 10. Every alternative has the same marks, so tries stay comparable.
- Only the quizzes of 5 withdrawn lessons, which no kid sees, hold fewer than 20 questions. Year 7 has no written lessons yet.
