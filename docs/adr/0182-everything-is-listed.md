# 0182 Everything is listed, the unfinished as Coming Soon

- Status: accepted
- Date: 2026-12-31
- Work item: W497
- Changes: 0137 (hid unfinished lessons altogether), 0168 (one highlighted card on a screen); replaces 0177

## Context

The owner, 31 December 2026: "I need all chapters and lessons to be visible now, if not ready write 'Coming Soon'", and "Chapter Lab, and Chapter Exam keep them highlighted with different colors." In 0137 the same lessons were hidden because kids opened lessons with half of their parts and were confused.

## Decision

- Listed is not open. `lesson_is_live()` and every policy stay as 0137 made them: a kid cannot read the notes, video or quiz of an unfinished lesson. `coming_soon_lessons(kid)` gives its title and place only, as a progress row with `completable` false, and `kid_lesson_progress()` and `kid_lesson_placements()` add it to their answers. Apps from before this change already show such a row as coming soon (0117).
- A chapter is listed when it is published and has a published one-topic lesson (`listed_section_ids()`), which takes the place of `lab_section_ids()`.
- In the phone app the row of an unfinished lesson does not open: there is nothing behind it. Its lab is in the chapter lab.
- Every chapter ends with two highlighted cards: the chapter lab in sky and the chapter exam in brass (`HighlightCard`, also used by "Master My Mistakes"). Without a lab or an exam the card says "Coming Soon" and does not open.
- "Coming Soon" is written with two capitals, as the owner wrote it.
- Not listed: drafts, withdrawn lessons, unfinished recap videos.

## Consequences

- Nothing unfinished is counted: totals, grades, badges, the weekly goal and the Continue card are as before.
- The title of a lesson is public to every signed-in family as soon as it is published.
- With `feature.complete_lessons_only` off, unfinished lessons open too, as in 0117.
