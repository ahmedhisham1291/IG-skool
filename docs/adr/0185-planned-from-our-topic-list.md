# 0185 New content is planned from our own topic list

- Status: accepted; [0190](0190-nothing-in-the-books-is-missing.md) adds that no topic of the books may be missing
- Date: 2026-12-31
- Work item: W512
- Replaces for new content: the workbook rule of 0156, and "Match the book" in the content brief

## Context

`LESSON_PACK.md` said never to write from a textbook. The lab guide and the lesson rules said to go through the exercises of a
book and ask the same kinds of question in the same order, with our own numbers and words. Both cannot hold. Other numbers and
words alone may not be enough either: the choice and the order of questions can be a publisher's own work too.

## Decision

- New lessons, labs, quizzes and exam questions are planned from our own topic list and the standard facts of mathematics.
- Published books and exam papers stay closed while we plan and write. Their only use is the originality review at the end.
- No lab and no question that exists today is changed by this decision (the owner, 31 December 2026).

## Consequences

- The labs up to #581 of this day were planned from the owner's workbooks, the last ones also from the learner's books, with our own numbers and words. `WORKBOOK_MAP.md` and
  the lesson READMEs keep saying so: they are the record of how the content was made. This decision does not say that those labs had
  an originality review.
- `tooling/labs/make/workbook.sh` is no longer part of the method.
- This is a working rule, not legal advice.
