# 0188 Every chapter exam has one size and draws from a bank

- Status: accepted
- Date: 2027-01-01
- Work item: W540
- Changed by: 0192 (4 attempts, and at least 4 questions in every slot)

## Context

The owner, 1 January 2027, after the quizzes (docs/adr/0187): each chapter exam must hold all the questions of the bank (docs/adr/0183) that belong to its chapter, and "only add, don't remove". Then: "Make all chapters exams same time same number of questions, same marks", with the marks of the twenty papers as the reference, and new questions where the bank is too small. Until now ten of the 31 chapters had no exam, eleven asked the same questions in both attempts, one had 30 marks, and an attempt had 17 to 35 questions.

## Decision

- **One size.** Every chapter exam is 24 questions, 40 marks, 45 minutes and 2 attempts (`CHAPTER_EXAM_SIZES`, the content check). The 30 mark size is gone. The papers give 592 questions 993 marks, which is 24 questions for 40 marks.
- **One mix.** 12 questions of 1 mark, 8 of 2 and 4 of 3, as in the papers; where a chapter has questions of 4 marks, 13, 7, 3 and 1.
- **The weight of a lesson** follows the marks its section has in the papers (`tooling/exam-bank/weights.json`), as far as the kinds of question of the chapter allow. Every lesson has a slot of its own, so every attempt asks about every lesson.
- **The bank in the exams.** `tooling/chapter-exams/fill.mjs` copies every bank question of the chapter's lessons (4 sets of numbers of each template) into `unit-test.json` as an own question, exactly as the lesson's quiz has it, so its key follows the lesson's rules. The database keeps a quiz question out of every exam, so the two are separate rows. Where two templates give the same question, the exam has it once.
- **Slots** (`arrange.mjs`). A template is never split over two slots, so an attempt asks it once at most, and the second attempt asks other questions. Questions of one lesson share a slot before others do.
- **Old questions stay**, with their text, key and marks; only the slot number may change.
- **Where the bank is too small** for the size, the exam also holds the quizzes' own templates, the spare questions of the lessons (in the ten new exams), and templates written for the exams alone (`tooling/chapter-exams/bank-*.mjs`): our own words and numbers, for the topics of the lessons.
- **Up to 200 questions** in one assessment (`ASSESSMENT_QUESTIONS_MAX`), as many as a pack holds; it was 100. Since [0194](0194-larger-exam-banks.md) it is 240.
- **The lesson of a question.** An added question names the lesson that teaches it (`teaches`), so its review links to that lesson, as in the training exams. The content check now tells a training exam by its unit, which holds no lessons.

## Consequences

- A kid who has practised a quiz may meet one of its questions again in the exam. The owner asked for the same bank in both; 2 attempts show 48 questions of it.
- Old questions name no lesson in the review, because only own questions carry `teaches`.
- After a change to the bank or to a lesson's questions, run the tool again. A test fails when an exam lacks a question.
- The training exams keep their own size (40 marks, 50 minutes).
- The exam of a chapter still opens only when every lesson of the chapter is complete.
