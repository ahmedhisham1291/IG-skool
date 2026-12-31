# 0177 A chapter with labs is always shown

- Status: replaced by 0182, which shows every chapter
- Date: 2026-12-31
- Work item: W490
- Changes: 0157 (a chapter with nothing live hid its chapter lab), and which chapters 0137 hides

## Context

Learner 9 chapter 12 had its four labs live and was nowhere in the app, because none of its lessons has a video, notes and a quiz yet. The owner, 31 December 2026: "I need the chapter lab to be exist always."

## Decision

- A published chapter is shown when it has a live lesson or a lab: the lab of a published lesson in use, its own or a placed one. `lab_section_ids()` says which, and `section_is_live()`, `live_section_ids()` and `kid_section_progress()` ask it. `chapter_labs()` follows by itself.
- The lessons stay hidden until they are complete (0137), and so does the chapter's exam. Nothing is counted: the chapter adds no lesson to a total, a grade or a badge.
- Such a chapter reads "4 labs, lessons coming soon" and holds its chapter lab only. A parent sees it without a share.
- A chapter with no lab and no complete lesson stays hidden: there would be nothing to open.

## Consequences

- A new lab brings its chapter into the app the day it is published.
- Apps from before this item call such a chapter "Recap videos"; its chapter lab opens there too from the Learn page.
