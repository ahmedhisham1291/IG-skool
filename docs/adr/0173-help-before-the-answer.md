# 0173 Help before the answer

- Status: accepted
- Date: 2026-12-31
- Work item: W483

## Context

The owner wants a kid who is stuck to get help in steps: a hint, then a step, then the solution. The 4,267 quiz questions have worked solutions but no hints, and writing them by hand would take weeks and need upkeep.

## Decision

- Help is made from the worked solution. `helpFromSolution()` in `packages/shared` finds with the answer key where the answer first shows and cuts there: `= 750` becomes `= ?`. The first step is the first sentence, the second the whole method up to the cut. If the answer is not found in the text, there is no hint, because it may be there in another form.
- For multiple choice, help crosses out wrong options and leaves the right one and one wrong one. Which ones go depends on the question only, so asking again tells nothing new.
- The function `question-help` does this on the server for a question of the kid's own quiz attempt. An exam gives no help. The key and the full solution still leave the server only after an answer.
- After the last step of a typed question the kid may ask for the answer. That sends an empty answer: it is wrong, and the solution comes back as after any answer. The quiz can be taken again without limit.
- Asking for help costs no marks: asking should be easy. (That it was not stored is replaced by 0178.)

## Consequences

- A test runs over every typed question of the lessons and fails when help holds a result the marking engine accepts, or when fewer than 85% have help (about 88% today).
- A solution that begins with its answer gives no hint; docs/LESSON_RULES.md says how to begin one.
