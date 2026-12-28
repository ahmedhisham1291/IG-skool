# 0144 Lesson rules live in one file

- Status: accepted
- Date: 2026-12-28
- Work item: W98

## Context

The rules for lessons were spread over guides, records, briefs and handover notes, and some of them,
with the scripts that made the lessons, lived only on one computer. A new agent could not make a lesson
of the same kind from the repository alone. The owner asked for one reference that any agent can read.

## Decision

- **`docs/LESSON_RULES.md`** holds every rule for videos, notes, quizzes, exams and labs, with the real
  values of Learner 8 chapters 15 and 16. The detailed guides stay and are linked. For lessons, this file wins.
- A new rule from the owner goes into it the same day, in its section and in its dated log.
- **`tooling/lessons/`** holds the scripts of those chapters, without paths of one computer. They need
  no new dependency and are run by hand; CI does not use them.
- **`docs/lesson-rules/cast/`** holds pictures of the shared cast, drawn from its code. The drawings stay
  in `tooling/rich-video/cast` only.

## Consequences

- Handover files point to the file and do not repeat rules.
- After a change of the cast the two pictures are drawn again with `tooling/lessons/cast-sheet.mjs`.
