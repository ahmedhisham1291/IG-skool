# 0115 Fresh questions on each try: slots, one draw per attempt

- Status: accepted
- Date: 2026-12-21
- Work item: W198
- Extended by docs/adr/0191: an exam also leaves what the kid met elsewhere for last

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

## Addendum, 21 December 2026: "New questions each try" only where it is true (D-25)

The phone told every kid "New questions each try." on every quiz panel and in every exam's rules,
but only an assessment with alternatives draws new questions; most quizzes and every chapter exam
had none yet and gave the same paper on each try.

- **The rule, once, in SQL.** `fresh_question_assessments()` answers the ids of the assessments
  whose every question sits in a slot of two or more questions. That is what the draw guarantees:
  in each such slot `drawQuestions()` takes an alternative the kid has not seen, or else the least
  recently seen one, which is never the one of the try before; so every question differs from the
  try before. A question with no slot, or alone in its slot, comes back on every try, so one such
  question makes the sentence untrue and the assessment is not listed. A looser rule (some slot of
  two or more, the draw's own `isPooled()`) was refused: the sentence would be false for the
  questions that repeat. An assessment with no question is not listed.
- **What it answers, and to whom.** Security definer, since kids read no `assessment_questions`;
  it answers only for a strong session (a weak one gets an empty list), only published
  assessments of a live lesson or a live unit (`lesson_is_live`, `section_is_live`, as the read
  policy of `assessments`), and only their ids: no question, slot, count or key. anon may not call
  it. pgTAP: `241_fresh_question_assessments`.
- **The phone.** The assessments feature reads the list once (`api/freshQuestions.ts`, paged and
  counted as adr 0079 asks, key `assessmentKeys.freshQuestions()`) and shows `useFreshQuestions()`
  to the learn feature through its `index.ts`; learn already depends on assessments, so no
  feature imports the other's inner files and no cycle appears. The quiz panel and the exam intro
  show the sentence only for an id in the list; while the list loads, after it failed, or for any
  other id, they leave it out, with no error state.
- **Solutions, said truly.** The exam intro's rule on solutions follows `get-attempt-review`: on
  the last attempt (the one about to start, or the open one being resumed) "Solutions appear after
  you submit."; before it "You see your score after you submit. Solutions appear after your last
  attempt, or with full marks."
