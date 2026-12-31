# 0157 The chapter lab holds every lab

- Status: accepted; that a chapter with nothing live hides its chapter lab is replaced by 0177
- Date: 2026-12-30
- Work item: W460
- Changes: the chapter lab of 0112, and for labs only what 0137 hides

## Context

Kids and parents see a lesson only when it is complete (0137), so the lab of a lesson that still waits
for its video was nowhere in the app. The owner, 30 December 2026: "Need all labs exist in the chapter
lab even if the lessons lab hidden." And each title was written twice there: the screen wrote the
lesson's title above a panel that wrote the lab's name again.

## Decision

- `chapter_labs()` lists the labs of each chapter the caller sees: published lessons in use, also those
  that are not complete yet, own and placed ones, in lesson order. `kid_outline()` carries the list.
- It gives the slug and the lesson's title, no lesson id. A lab is a page bundled with the app, so this
  opens nothing else: the lesson, its video, quiz and notes stay hidden.
- Not in it: drafts, withdrawn lessons and recap items. A chapter with nothing live stays hidden, and so
  does its chapter lab.
- The screen is one numbered list: a lab's title once, how far the kid got, and a tap that opens it. It
  is the slot `labRow`, filled by the labs feature.
- An answer without the list (a list kept on the phone from before) falls back to the labs of the
  lessons shown.

## Consequences

- A chapter can list more labs than lessons.
- When payments start, decide whether the lab of a lesson that is not free may be opened from here.
