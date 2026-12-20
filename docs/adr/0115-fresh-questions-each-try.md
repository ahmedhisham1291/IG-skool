# 0115 Fresh questions on each try: slots, one draw per attempt

- Status: accepted
- Date: 2026-12-21
- Work item: W198

## Context

The owner (21 Dec 2026): "For quiz and exams, need the kid when he pass/fail the quiz/exam, next
time open the same quiz or exam find different questions." Until now an attempt showed every
question of its quiz or exam, so a second try was the same paper. Clients are hostile, keys never
reach a client before an answer, and grades must stay comparable between attempts.

## Decision

- **Slots.** `assessment_questions.slot` (integer 1 to 100, null). Questions of one assessment
  with the same slot are alternatives: same skill, same difficulty, **same marks**. A null slot is
  a slot of its own. An assessment with no slot holding two questions is not a pool and behaves as
  before: every question, in its authored order.
- **One draw per attempt, stored with it.** `start-attempt` draws one question per slot and writes
  the ids, in the order shown, to `attempts.question_ids` (the column of adr 0047, which held the
  start set) in the same insert that opens the attempt. The one-open-attempt index makes two
  simultaneous starts one attempt and one draw; a repeated start resumes the attempt and its draw.
  `max_score` is the sum of the drawn marks, and `score_attempt()` already counts only the start
  set, so it needed no change.
- **Choice rule** (`drawQuestions()` in `packages/shared/src/pools`): in each slot an alternative
  the kid has not seen in an earlier attempt of the same assessment, at random; when every one has
  been seen, the least recently seen. The slots of a pool are shuffled (Fisher and Yates, from
  `crypto.getRandomValues`). A non-pooled assessment keeps its order.
- **Every later call reads the draw.** `answer-question`, `submit-attempt`, `get-attempt-review`
  and `image-url` take the attempt's questions from `question_ids` (`attemptQuestions()` in
  `_shared/attempt_questions.ts`), not the whole assessment. An answer to a question outside the
  draw is refused (quiz: `not_found`) or left out (exam submission), and a review or a picture link
  covers the attempt's questions only. A question removed from the assessment since the draw is
  left out, as before (adr 0047). A question added during an open attempt is no longer shown to
  it nor counted even if answered: an attempt keeps the set it started with.
- **Fairness.** Unequal marks within a slot are refused by `save_assessment` (23514), by the pack
  schema and by the content check, so every attempt of an assessment totals the same marks and
  holds one question of each skill. Grades and views (`v_attempt_history`, `v_lesson_grades`,
  `v_unit_test_progress`) are per attempt percentages and stay correct.
- **Who reads what.** No new table: the draw is a column of `attempts`, which kids read for their
  own attempts only (RLS as before) and which only the service role writes. Kids still read no
  `assessment_questions` (so no slot and no pool) and no `question_keys`.
- **Content.** Quiz and exam items of a pack and unit-test items take `"slot"`.
  `pack_assessment_items` and `sync_unit_test` always pass it (JSON null for none), so the files
  set the slots; the panel's editor, which does not show slots, keeps the slot a question has.
  Pool sizes (`POOL_RULES`, data): a lesson quiz shows 8 slots with at least 2 alternatives (3
  preferred); a chapter exam 40 marks, 45 minutes, 2 attempts, at least 2 alternatives a slot so
  both attempts are fully different. The content check enforces them once an assessment uses slots
  and counts a quiz's size in slots.
- **Exam rules unchanged.** Time limit, maximum attempts, solutions after the last attempt or a
  full-marks attempt (each attempt's review shows its own questions), quiz feedback after each
  answer.

## Options considered

- A new `attempt_questions` table: a second write after the attempt insert (not atomic over the
  REST API, so a crash could leave an attempt without questions) and a second copy of the set
  `score_attempt()` already reads. Refused.
- Shuffling MCQ options: the marking engine marks by option id, so it would be safe, but several
  options read in order ("Both of them", "Neither of them" after two names) and the review would
  need the stored order too. Left for later.
- Equal marks per slot as a deferred constraint trigger: the check in `save_assessment` covers
  every writer (panel, packs, unit tests) inside their one transaction.
- Drawing at random with no memory: a kid could get the same questions twice in a row.

## Consequences

- Nothing published changes until content uses slots: today's assessments have none, so each
  attempt shows the same questions as before (now also stored as its draw).
- Content agents write alternatives: per lesson quiz 16 to 24 questions (8 slots of 2 or 3); per
  chapter exam 80 marks of exam questions (2 sets of 40).
- No phone or panel screen changes: the phone shows the questions `start-attempt` returns, and the
  panel's review comes from `get-attempt-review`.

## Addendum, 21 December 2026: slots in the panel

Once lesson quizzes carried slots, the panel counted every row: "24 questions" and "80 marks"
where kids get 8 questions and 40 marks.

- **Counted as kids meet them.** The quiz and exam list, the builder, the lesson page's quiz and
  the unit test line of a subject page count one question per slot and the marks of one
  alternative per slot, with `groupSlots` and `attemptMarks` of `packages/shared` (the rule is not
  written again in the panel). Where a slot has alternatives, they also say how many questions
  each try draws from.
- **Shown, not edited.** The builder and the lesson page show a slot's alternatives as one
  question. In the builder the group moves as one, has one mark field that sets every
  alternative, and each alternative can be removed; there is no control to make, join or split a
  slot. Slots stay with the content packs, and `save_assessment` keeps the slot of a kept
  question; a question added in the panel is a slot of its own.
- **The refusal named.** `save_assessment` answers 23514 both for unequal marks in a slot and for
  a question used in quizzes and in exams. The SQLSTATE cannot tell them apart, so the builder's
  message under the questions names both rules instead of the generic "Something in the form is
  not right". One mark field per slot keeps the first from being reached from the panel.
