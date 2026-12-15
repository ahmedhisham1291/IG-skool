# 0080 Mixed numbers are read as a whole number and a proper fraction

- Status: accepted
- Date: 2026-12-15
- Work item: W98

## Context

Pupils write a mixed number as a whole number, a space and a fraction: `1 3/5`. The marking engine
dropped spaces before reading a fraction, so `1 3/5` was read as 13/5: a right answer could be
marked wrong and 13/5 accepted where 1 3/5 was meant. In exact answers, `1\frac{3}{5}` was read as
the product 1 × 3/5. A space between digits is also a thousands space (`1 200`).

## Decision

One rule in `packages/shared/src/marking/mixed.ts`: a whole number, then `a/b` or `\frac{a}{b}` with
0 < a < b, is a mixed number; a minus before it applies to all of it. Numeric keys read it as its
value (with `allow_fraction`, as for any fraction). Exact keys keep it as its own form, `1 3/5`,
apart from `13/5`, `8/5` and `1+3/5`, since exact marking evaluates nothing (0006). A whole number
before an improper fraction (`1 7/5`) is no number, never a glued one; a space before three digits
(`1 000/3`) stays a thousands space. In exact answers a mixed number is read only at the start of a
term (after a sign, `*`, `(` or a separator) and not before a power, so other readings stay as
they were.

## Options considered

- Read `1 3/5` as `1 + 3/5` in exact answers: would accept a sum where the question asks for a
  mixed number.
- Accept improper mixed forms (`1 7/5` as 12/5): schools do not write them, and a typo of `17/5`
  would pass.

## Consequences

No existing content key or answer check changed meaning (checked over every lesson in content/).
`1½` is still read as before (1 × 1/2 in exact answers); revisit if pupils type it.
