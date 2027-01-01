# 0194 An exam or a quiz holds up to 240 questions

- Status: accepted
- Date: 2027-01-01
- Work item: W553
- Changes: [0188](0188-chapter-exam-banks.md) (the limit of 200)

## Context

The owner asked on 1 January 2027 that the topics of the books which only the labs taught also get notes, quiz questions and exam
questions. Five chapter exams were full, or had room for two questions: Level 8 chapters 5, 8 and 9 and Level 9 chapters 5 and 9.
An old exam question is never removed ([0188](0188-chapter-exam-banks.md)), so new topics had no place.

## Decision

`ASSESSMENT_QUESTIONS_MAX` is 240. A pack still holds 200 questions at most (`PACK_QUESTIONS_MAX`). The size of an attempt does
not change: 24 questions and 40 marks in an exam, 10 questions in a quiz.

## Consequences

- No migration: the limit is only in the shared schema, which the content check, the publishing function and the panel use.
- The new kinds are in `tooling/quiz-bank/bank/book-topics.mjs`, four sets for the quiz, and in
  `tooling/chapter-exams/sets/book-topics.mjs`, four other sets for the exam alone ([0191](0191-exams-ask-what-was-not-met.md)).
