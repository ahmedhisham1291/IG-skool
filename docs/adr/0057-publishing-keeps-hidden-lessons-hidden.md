# 0057 Publishing keeps hidden lessons hidden, and publishes in one transaction

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec (A-10)

## Context

The publishing run (docs/adr/0052) published every draft lesson of the run whose video was done.
Nothing asked whether its content had changed, and the workflow always passes `--publish` (a push
uses `--all`). So a lesson an editor had hidden (set back to draft, for example over a wrong answer
key) went live again on the next merge of any change under `content/**`, against what
docs/CONTENT_PIPELINE.md promises ("The next run publishes it again only if its content changes").

The publish itself was four separate writes (the lesson, its quiz and exam, the section, the
subject). A failure after the first left the lesson live without its exam, and later runs skipped
it because it was already published. It also published again an exam an editor had unpublished.

## Decision

- `content_sources` records what the pipeline last published: `published_pack_hash` and
  `published_video_hash`. The migration fills them for every source whose lesson is live today
  (`record_published_content_sources()`, called once by the migration and kept so pgTAP can test
  it), so a lesson hidden after the migration is respected.
- One SQL function, `publish_content_lesson(lesson)`, service role only, `search_path` pinned, does
  the publish in one transaction. It locks the source and lesson rows. A draft lesson whose
  recorded hashes equal its current `pack_hash` and `video_hash` is left as it is, and the answer is
  `kept_hidden`. Any other draft lesson is published with its quiz and exam that have questions,
  its section and its subject, and the hashes are recorded. A lesson already published only has its
  hashes recorded: a quiz or exam an editor unpublished stays so.
- The rule lives in SQL. The function's `publish` kind returns the outcome (`published` or
  `kept_hidden`; `unpublished` for the other kind); the tool only notes it (`lesson=kept_hidden`),
  counts it as a success and says in the run summary that the lesson stays hidden until its content
  changes. The in-memory project of the tool and the fake store of the Deno tests copy the rule so
  their tests and `--dry-run` behave like the database.
- A live lesson changes too: a run that updates its pack or video leaves it published. The `state`
  answer says whether the recorded hashes are current (`published_current`), and the tool then
  calls `publish` on that live lesson so the new hashes are recorded; hiding it afterwards is
  respected.
- Unpublishing is one write already and is unchanged; it leaves the recorded hashes, so a lesson
  the pipeline itself took down stays down until its content changes too.

## Options considered

- Decide in the tool (skip the call when the hashes match): the rule would live in a script that
  anyone with the run key could bypass, and the halfway publish would stay. Refused.
- Never publish a lesson that was ever published (a flag): a fixed lesson would then need a hand
  step after every hide, which the pipeline's docs promise it does not. Refused.
- Record who hid the lesson (a trigger on `lessons.status`): more state for the same answer; the
  hashes already say whether the content is what was hidden. Refused.

## Consequences

- An editor can hide a pipeline lesson and trust that it stays hidden until its folder changes. To
  show it again without a change, they publish it in the panel.
- A lesson published by hand in the panel and hidden later is recorded only by the backfill or by a
  pipeline publish; one published by hand after this migration and then hidden is published again
  by the next run that includes it (its recorded hashes are older or missing). Revisit if editors
  start publishing pipeline lessons by hand.
- Half-published lessons from before this change are not repaired; publishing their quiz or exam
  in the panel finishes them.

## Addendum (review of 20 December, morning)

The one-time backfill `record_published_content_sources()` had done its work and had no caller; it is
dropped (20261220100000).
