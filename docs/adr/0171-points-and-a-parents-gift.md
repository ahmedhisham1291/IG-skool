# 0171 Points for study, and a gift the parent gives

- Status: accepted
- Date: 2026-12-31
- Work item: W481

## Context

The owner wants daily study to earn points that turn into real money as a gift. If the app paid children it would need a budget, invite cheating and shared accounts, risk the store review and raise legal questions about paying minors. The owner agreed that the parent gives the gift.

## Decision

- Points are for work, not for grades: a lesson finished 20, a lesson quiz handed in with 70% or more 10, a mistake put right 5, the weekly goal (0163) 10 for each lesson in it. Each lesson, quiz, question and week pays once, and a day (in Cairo) pays 200 at most.
- Triggers on `lesson_progress`, `attempts` and `practice_answers` write `point_events`, so no client and no Edge Function has a say. Study from before this change earns nothing, so that every family starts level.
- A parent promises one gift at a time: a few words and a number of points above what the child has. It can be changed or taken back until it is reached, and not made harder after that. Reaching it tells the parent once (`gift_reached`). The parent gives it outside the app and marks it given, which spends the points.
- Only the kid, the parent and an admin read points and gifts; teachers do not. There is no ranking between kids.
- The app never pays, holds or moves money, and says so to the parent.

## Consequences

- The numbers are in SQL and again in the text that explains them; a change goes to both.
- The words of a gift are free text of the parent and are deleted with the child.
