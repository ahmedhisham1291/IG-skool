# 0156 Lesson labs are plain: one task, one drawing, no story

- Status: accepted; replaces the story part of 0133 for new labs
- Date: 2026-12-30
- Work item: W437

## Context

The owner compared the lesson labs with the older recap labs. The recap labs are quiet and clear.
The story labs feel like videos: a kid of 12 reads about paint pots and orders before the maths, and
does not see what to do.

## Decision

The third point, on the workbook, was replaced for new labs on 31 December 2026 by [0185](0185-planned-from-our-topic-list.md).

- A lesson's lab follows the recap labs: a grid or a simple drawing, live numbers in small cards,
  numbered practice questions with Check, Hint and Next. No characters, bubbles or rewards.
- Two things are better than in the recap labs. The task stands above the drawing, so a kid does not
  scroll to find the question. A usual mistake gets its own reason.
- The steps and the practice cover every question type of the lesson's workbook exercise, with our
  own numbers and words, and end with the special cases.
- Area of a parallelogram (L8-15.2a) is the model. The lesson labs are remade chapter by chapter; an
  old lab is replaced, and Git history keeps it. Recap labs do not change.

## How

[`docs/LAB_GUIDE.md`](../LAB_GUIDE.md) is the method, step by step, and the record of what the owner approved.

## Consequences

- `kit/story.css`, `kit/story.js` and the portraits stay until the last story lab is replaced.
- A plain lab is about 70 KB, half of a story lab.
