# 0191 An exam asks first what the kid has not met

- Status: accepted
- Date: 2027-01-01
- Work item: W543

## Context

Chapter exams and lesson quizzes hold the same bank (docs/adr/0187, 0188), and a quiz shows the answer. A review on 1 January 2027 found 66% of the chapter exam questions and every training exam question in a quiz as well. The draw (docs/adr/0115) only knew the attempts of the exam itself, so a kid who did each quiz of a chapter once met 24% of the exam again, and 48% after two rounds. The exam then measures memory. The owner asked for a fix, and had asked before to add only and remove nothing.

## Decision

- **Three steps in each slot** of an exam (`drawQuestions()`): a question the kid never met; else one met outside this exam, the longest ago first; else one this exam already asked. So the second attempt still asks other questions than the first.
- **Met** is `questions_met(assessment, kid)` in SQL: shown in an attempt at another quiz or exam, or answered in the daily challenge or the placement test. The copies are rows of their own, so they are compared by what the kid sees: type, text, choices in any order, and the source of the picture.
- **Service role only.** `start-attempt` calls it once, when a new exam attempt is drawn. Quizzes keep their draw: there, meeting a question again is practice.
- **No content changes**, and no change in the apps.
- **Questions for the exams alone** (W544, W551). `tooling/chapter-exams/more-sets.mjs` gives templates of the bank more sets of values that join their slot in the chapter exam and no quiz. Every chapter exam has at least two such questions in every slot, so the first two attempts can be new however often a kid did the quizzes, except where an exam is full at 200 questions: Level 9 Chapter 5 has one or two, and Level 8 Chapters 5 and 11 have none in some slots. A test holds the others to it.
- **The training exams too** (W554): a third question in every slot, in no lesson quiz (`tooling/exam-bank/training-sets.mjs`). About half of them are also in a chapter exam, where the template had sets for it; the others stand in a training exam only.

## Consequences

- With the content of today, a kid who did each quiz once meets no question of it in the chapter exam (before: 24%), and after two rounds 31% (before: 48%). For training exams, after every quiz of every chapter once: 1% (before: 41%).
- Kids who repeat the quizzes many times use up the bank of a slot. Only questions that stand in no quiz help there: nearly every slot of the chapter exams has them now, and every slot of the training exams has one. So the first attempt at a training exam can be new, the second asks what was met longest ago.
- A picture uploaded as a file is not compared; the questions of the bank draw theirs from data.
