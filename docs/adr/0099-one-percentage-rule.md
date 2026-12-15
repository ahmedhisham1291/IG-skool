# 0099 One rule for a percentage that people read, in packages/shared

- Status: accepted
- Date: 2026-12-16
- Work item: the standing review, 15 December night (carried over from the reviews after pull request #189)

## Context

Pull request #189 gave the phone one rule for showing a percentage (`apps/mobile/src/lib/format.ts`): rounded to nearest, except that nothing shows 100%, or the video's 90% completion mark, before it is reached. The panel kept `Math.round` in about eight places and the functions' texts kept their own, so 99.5 read 99% for the child and the parent and 100% for the teacher, the admin and in the exam-result notification; a watched 89.6 read 90% in the panel while the lesson was not complete.

## Decision

- **The rule lives once, in `packages/shared/src/percent.ts`**: `wholePercent` (never onto 100 before 100) and `wholeWatched` (also never onto `COMPLETION_WATCHED_PCT` before it). Values outside 0 to 100 are rounded as they are (stored values are already kept in range), -0 reads 0, and null stays null for the callers that mean "nothing yet".
- **Every place that shows a person a percentage takes it**: the phone's `formatPercent` and `formatWatched` (unchanged behaviour), the panel's class pages (`formatPct`, a new `formatWatchedPct` for the watched column, the arc labels), the usage report (summary grade, section grades, share of answers wrong), the arc's default spoken label, the exam-result notification and the weekly report email.
- **Left as they are, on purpose**: the CSV exports write the stored numbers (one decimal for class averages) for spreadsheets, not rounded text; the stored and returned `percent` of an attempt (`_shared/attempts.ts`, two decimals) is data, not a text; upload progress (`video-panel.tsx`) and layout widths are not grades or progress of a child.

## Consequences

A grade reads the same number on the phone, in the panel and in the texts parents receive. The panel's class averages are rounded to one decimal in `classes/model/grid.ts` before they are shown (that value is also the CSV's), so a mean from 99.95 up reads 100%; that needs nearly every kid at full marks, and it is left so that the CSV keeps its numbers.
