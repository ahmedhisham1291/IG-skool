# 0179 Rewards for a streak

- Status: accepted
- Date: 2026-12-31
- Work item: W495
- Changes: 0170 (a streak earned nothing by itself), 0171 (the points of a day), 0175 (which streaks have a badge)

## Context

The owner, 31 December 2026: "We need to add points to the kids based on streaks, also achievements or prize on streaks." A streak was a number only, with badges at 7, 30 and 100 days.

## Decision

- The day that brings a streak to 3, 7, 14, 30, 60 or 100 days pays 20, 50, 100, 250, 500 or 1000 points, and gives a named badge ("Full week").
- The points come on top of the 200 a day: a kid who studied a lot on that day would otherwise lose the reward.
- The prize is the parent's gift (0171): streak points count towards it like all others. The app gives no other prize.
- The rule of a streak is that of 0170 with its two rest days a week, now also in SQL (`streak_with_today()`), in the days of `study_zone()`. A trigger pays when today makes the number exact, so a day pays once.
- A new streak can earn the rewards again: starting anew after a break is worth something. A streak that was past a number on the day of this change is not paid for that number; its badge is there.

## Consequences

- The numbers are in SQL and in `STREAK_REWARDS`; a test in `packages/shared` holds them together.
- The counting rule is in SQL and in the phone app (`streakState()`); both have the same cases in their tests. A phone outside Egypt may count a day apart from the points.
