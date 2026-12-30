# 0163 A weekly goal

- Status: accepted
- Date: 2026-12-30
- Work item: W443

## Context

Nothing in the app asked a kid to come back. Daily streaks do, but they punish one missed day and push children to open an app every day.

## Decision

- The goal is lessons finished in a week, 1, 2, 3 or 5, and 3 until the kid chooses. Weeks in a row that reached it are shown from the second one on.
- The week that is running never breaks the row; it adds to it once the goal is reached. The words say what is done, never what was missed or lost, and nobody is compared with anybody.
- The phone counts from the completion dates of the lesson list it already has (0153), in its own time zone. A week begins on Sunday. Only the chosen goal is stored: `study_plans`, written by `set_weekly_goal()`.
- The row is counted with the goal of today, so a kid who raises it may see a shorter row.

## Consequences

- Doing a quiz again or watching a recap does not count: the goal is about new lessons.
- `study_plans` can carry more of a kid's plan later.
