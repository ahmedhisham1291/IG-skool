# 0119 Content checked against what main has published

- Status: accepted
- Date: 2026-12-21
- Work item: W214
- Extends: 0067 (unit tests), 0115 (pools), F-03 of docs/SECURITY_REVIEW.md

## Context

#343 passed CI and then failed the shared Publish lessons run: its quizzes took 16 questions of
the already published chapter exam. The database keeps a question in quizzes or in exams, never
both (`check_question_kind`, 23514), and lessons import before their unit test, so the quiz insert
was refused while the old exam still held the question. CI's dry run imports nothing, and an
import into a fresh database would have passed too: the rule bites only against published rows.
The function answered "import: internal: internal".

## Decision

- `tooling/content-publish/published-check.mjs` reads the content of the merge base with
  `origin/main` and of the checkout with the publish tool's own reader
  (`src/published-state.mjs`) and fails, naming the file and the ref, when a lesson question
  - enters a quiz while main has it in another exam (a chapter exam, or another lesson's exam);
  - enters an exam while main has it in a quiz (23514 while the quiz holds it, IG001
    `check_exam_key_revealed` once a kid answered the quiz);
  - enters an exam while main has it in another exam, unless the unit test item says
    `"reuse": true` (then a note: IG001 once a kid finished that exam);
  - is in a quiz and an exam at once.
  A lesson's own exam question may move into its quiz: `save_pack_assessments` empties the
  lesson's assessments before it saves them.
- It runs in CI's content-pipeline job (full history). `test/history/` proves it on git history:
  #343 against its base fails, #349 against what was published before #343 passes, main passes.
- While the latest Publish lessons run on main failed, a refusal that does not hold against the
  last successful run is main's own content that never reached the database (fixing #343 meant
  moving questions back, which against main looks like quiz to exam): it is a note, not a failure.
- The content functions answer the database's content rules (23514 kind and slot rules, the unit
  test section rule, IG001) as `conflict` with a fixed text of their own
  (`functions/_shared/content_rules.ts`); nothing of the database's error is passed on.

## Not covered

Checked against git, not the database: content made by hand in the panel, and lessons a failed
run left half done, are not seen. Other rules that only bite against published rows are not
checked yet: a new lesson folder whose title its section already has (a renamed folder), a subject
slug that changes year, a unit whose section title, book or course changes after its unit test
was published (#8807dfe renamed two; whether the database followed was not verified). Question
type and marks changes after attempts are not refused by the database.
