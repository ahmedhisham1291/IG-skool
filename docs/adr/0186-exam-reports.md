# 0186 The report of a finished exam, kept in both accounts

- Status: accepted
- Date: 2026-12-31
- Work item: W514
- Changed by: 0193 (chapter exams open after every attempt too)

## Context

The owner wants a page like a PDF after an exam: the questions, the correct answers, the grade and the mistakes. It should stay in the kid's and the parent's account, and nobody may download it, print it or take a screenshot of it.

## Decision

- **A page, not a file.** The report is the review of the attempt, drawn on the screen from `get-attempt-review`. No PDF is made, so there is nothing to save, share or print. The phone app blocks screenshots and recording on every screen. The website does not show the questions of an attempt to a parent, because a browser cannot block them; it keeps the list of grades.
- **Kept by being read again.** The attempt, its questions and its answers are stored already. "Exam reports" lists every finished exam, for the kid under "My progress" and for the parent on the child's page. It reads `v_attempt_history`, which runs under the rules of the reader. Nothing is kept on the phone.
- **First page:** name, grade, marks, date, time, and each mistake with the lesson that teaches it. A mistake opens its question. Then five questions a page, because each formula is a web view of its own.
- **The correct answer** of a typed question comes as `correct_answer`, made from the key, and only beside the worked solution.
- **A training exam opens its solutions after every attempt.** Its second attempt asks other questions, so the answers of the first give nothing away. A chapter exam keeps the older rule: after the last attempt, or a full-marks attempt.

## Consequences

- A photo of the screen taken with another phone cannot be prevented.
- A report needs a connection, and it closes with its chapter (docs/adr/0137).
