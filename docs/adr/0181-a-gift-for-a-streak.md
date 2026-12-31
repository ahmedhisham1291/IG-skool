# 0181 A gift for a streak

- Status: accepted
- Date: 2026-12-31
- Work item: W496
- Adds to: 0171 (the gift for points), 0179 (rewards for a streak)

## Context

After the streak rewards (0179) the owner was asked whether a parent should also promise a gift for the streak itself, such as "30 days in a row = a football", and said yes on 31 December 2026.

## Decision

- A gift is for points or for a streak: `gifts.streak_days` (3 to 365) stands in place of `points`. One of each is open at a time, and each is promised, changed, taken back and given by itself.
- It asks for more days than the streak has at that moment. The day of study that brings the streak to the number reaches it, and the parent is told as for points (`gift_reached`).
- A reached gift stays reached when the streak ends later. A streak that ends before that starts again at nought and the gift waits: nothing is taken from the kid.
- It spends no points: the days are the price.
- `kid_rewards()` gives it under its own names (`streak_gift`, `given_streak`), and `remove_gift()` and `give_gift()` take a flag that is off when left out, so apps from before this change keep working and never mix up the two.

## Consequences

- The rules of the promise are those of 0171: no money in the app, no ranking, read by the family and admins only.
