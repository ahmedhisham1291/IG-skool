# 0193 Each exam attempt opens its own solutions

- Status: accepted
- Date: 2027-01-01
- Work item: W552

## Context

Solutions of a chapter exam opened after the last attempt or a full-marks attempt (docs/adr/0028), because the next attempt could ask the same questions. Now all four attempts ask different ones (docs/adr/0192). The owner, 1 January 2027: "every attempt should be opened separately".

## Decision

- **One rule, from the questions themselves.** When every slot of an exam has a question for each allowed attempt (`neverRepeats()`), the correct answers and worked solutions of an attempt open as soon as it is handed in, for the kid and the parent. Every chapter exam and every training exam is such an exam, so the special case for training exams (docs/adr/0186) is gone.
- **Any other exam keeps the old rule**: one made by hand in the panel without enough questions, or one whose attempts an admin raises past its questions. There a blank first attempt would show the answers of the next.
- A question that also sits in another unfinished exam keeps its key hidden, as before. No chapter or training exam shares one.
- `fresh_question_assessments()` lists an exam only under the same rule, so the first page of an exam says "Solutions appear after you submit" exactly where that is true.

## Consequences

- The reports of attempts already handed in open too.
- A kid who had an attempt before the slots changed may, rarely, meet one of its questions again in the last attempt.
