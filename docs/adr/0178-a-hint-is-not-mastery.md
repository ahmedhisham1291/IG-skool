# 0178 A hint is not mastery

- Status: accepted
- Date: 2026-12-31
- Work item: W491
- Changes: 0160 (what an open mistake is), and 0173 (asking for help was not stored)

## Context

The owner, 31 December 2026: "If the kid fixes a quiz question using 'give a hint' this question should be added in 'Master my mistakes'." Until now only a wrong quiz answer put a question there.

## Decision

- `question-help` notes in `question_help` that a hint or the method was read, on the question and its attempt. A question that has no hint notes nothing.
- `open_mistakes()` holds a question whose last quiz answer was wrong, or right after help. The quiz itself changes nothing: the answer is right, with full marks and the same grade.
- Master My Mistakes follows the same rule: right with a hint keeps the question on the list, right without one takes it off and earns the points of a fixed mistake. Taking the quiz again and answering without a hint takes it off too.
- A hint read in practice or in the daily challenge belongs to the next answer only, and its note goes with that answer. The daily challenge adds nothing to the list, as before.
- The kid is told right after the answer, in the quiz and in practice.

## Consequences

- The number of questions to try again, which the kid and the parent see, includes these. It does not say which ones needed a hint.
- Hints read before this item were not noted, so older questions are not added.
