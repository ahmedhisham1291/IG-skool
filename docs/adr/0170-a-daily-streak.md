# 0170 A daily streak with rest days

- Status: accepted
- Date: 2026-12-31
- Work item: W480

## Context

The owner wants kids to come back every day. The weekly goal (0163) counts lessons in a week; a streak counts days. A streak that ends at the first missed day punishes a sick kid and is where many give up.

## Decision

- A day counts for study only: a lesson finished, a quiz or an exam handed in with at least one mark, or three mistakes put right. Opening the app does not count.
- The rule is in SQL, `kid_study_days()`, over the dates already stored, so there is no new table and the days before this change count too. The days are those of the asking phone's time zone.
- Two missed days in a week that begins on Sunday are rest days: they add nothing and end nothing. Today is not over and never ends a streak. The phone counts the streak from the days (`streakState()`).
- The kid sees it on the home and on its own screen with the week and the rule; a parent sees it on the child's page once there is one. No notification says that a streak is about to end, and nobody is compared with anybody.

## Consequences

- A lesson finished again or a quiz of no marks gives no day.
- Only the last 400 days are read, so a best streak older than that is forgotten.
