# 0046 A letter x between numbers is a times sign; +- and +/- are ±

- Status: accepted
- Date: 2026-12-13
- Work item: W44

## Context

Phone keyboards have no `×`, so pupils type the letter x: `2^2x3x5` for 2² × 3 × 5. The exact engine (0006) read every `x` as a variable, so lesson keys had to list `2^2x3x5`, and because factors are sorted that listing also accepted `2^2*3*5*x*x`. In the same way `+-8`, the usual way to type ±8, was read as `+(-8)`, a plain `-8`.

## Decision

- One rule, in `packages/shared/src/marking/times-letter.ts`, applied to the tokens of every exact answer and key: a letter `x` or `X` is a times sign only when it stands between two numeric factors. On the left: a number (this covers a power such as `2^2`) or a bracket group with no letter inside. On the right: a number or a bracket group with no letter inside. Everywhere else `x` is a variable.
- So `2^2x3x5`, `2 x 3`, `(2)x(5)`, `2x(5)` and `2x3y` (read as `2*3*y`) are products of numbers, while `2x`, `x^2`, `3x+1`, `3x^5`, `2x(x+1)` and `(x+1)x(x-1)` keep the variable. Requiring a letter-free bracket on the right is what keeps `2x(x+1)` algebra.
- `\pm`, `+/-` and `±` are one sign, read by the parser as "plus or minus" (a node of its own, never a negative). `+-` is read as `±` where it opens an expression (`+-8`, `x = +-8`, `(+-8)`); between two terms (`3+-2`) it stays `3 + (-2)`, because Year 8 integer work writes sums of negatives that way.

## Options considered

- Keep listing `x` forms in keys: accepts nonsense such as `2^2*3*5*x*x` and has to be repeated in every pack.
- Read every `x` next to a digit as times: breaks `2x`, `3x+1` and `2x(x+1)`.
- Read `+-` as `±` everywhere: would change the meaning of `3+-2`.

## Consequences

Keys no longer need `x` spellings of products of numbers. An answer like `2x3` can no longer mean 2·x·3 (nobody writes it that way). The rule is linear in the length of the answer: bracket groups are matched with one stack pass.
