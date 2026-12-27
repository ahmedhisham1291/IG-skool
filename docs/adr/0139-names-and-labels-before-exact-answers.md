# 0139 A name or a label before an exact answer is read by the engine

- Status: accepted
- Date: 2026-12-27
- Work item: review of 27 December (findings 10-K1 and 10-K2)
- Replaces: "Exact answers are untouched" in 0081

## Context

A numeric answer may carry its name (`V = 367.6`, 0081). An exact one could not: `V = 144π` was
wrong where `144π` was right, and `centre (3, 2)`, `M = (7, 5)` and `x = 3, y = 2` were wrong unless
the key listed them. Some keys did and some did not, so two chapters disagreed. A wrong point,
`(2, 3)` for `(3, 2)`, was answered `invalid` ("not understood") instead of `incorrect`.

## Decision

An exact answer is marked as typed first. If that is not right, it is marked once more without what
stands before it (`packages/shared/src/marking/names.ts`). So nothing that was right becomes wrong,
and what becomes right is right without its name or label.

- **A name and `=`** is what a numeric answer may have, read by the same function (`splitName` in
  `labels.ts`): one to three words of Latin or Greek letters, an optional subscript, `=`, then text
  with no other `=`. The unit is taken off the end first: `V = 144π cm^3`.
- **A label before a point**, only where an accepted form is a point (`(3,2)`) or a list of points:
  any such name and `=`, with primes (`A' = (3, 2)`); or one letter or a point word, alone or with
  `=` or `:` (`M(3, 2)`, `centre: (3, 2)`). The point words are a list: centre, center, midpoint,
  point, vertex, coordinates, with `the`, `of rotation`, `of enlargement` or a letter (`point M`).
- **`x = 3, y = 2`** is `(3,2)` under the same condition, x first, joined by a comma, `;` or `and`.
- **Feedback.** Where a point is asked, a readable point (or list of points) that is wrong is
  `incorrect`, with or without its label. A name before a readable value no longer makes it `invalid`.

### Edge cases

| Typed | Key | Verdict and reason |
| --- | --- | --- |
| `x = 5` | `y = 5` only | wrong: the name is part of the key |
| `x = 5` | `5`, `y = 5` | right: `5` is right without a name, and a name is not checked (as in 0081) |
| `x = 3x + 4` | `y = 3x + 4`, `3x + 4` | wrong: a letter that stands in its own value is an equation, not a name (the same letter in the same case: `A = a²` is read) |
| `Volume = 144π`, `volume of cylinder = 144π` | `144π` | right: as for a numeric answer |
| `V = πr²h = 144π`, `V = V = 144π` | `144π` | wrong: two `=`, as for a numeric answer |
| `y = x<6` | `x<6` | wrong: an inequality is a statement, it has no name |
| `V = ١٤٤π`, `M (٣، ٢)` | | right: digits and commas go through the usual clean-up |
| `V＝144π` (full-width sign), `س = 5` | | wrong: neither marker reads these |
| `x = 13 or -13` | `±13` | right: one name before the pair. `x = 13 or x = -13` needs `x = ±13` in the key |
| `not (3, 2)`, `x = 3 or y = 2`, `y = 2, x = 3` | `(3,2)` | wrong |
| `x = 6, y = -7` | `6, -7` | wrong: a list without brackets is not a point |

An author who needs the name to count lists only forms with the name (`y = 5`, not `5`).

## Consequences

- Keys no longer need `V = …`, `D(2,4)` or `centre(…)`. The `centre` forms of the nine keys of Learner
  9 lesson 13.4a are removed; other listed forms are harmless and stay.
- A wrong name before a right value is marked right: `B(3, 2)` where the stem asks for `A`. The bare
  point is right there too, and a numeric answer has worked this way since 0081.
- `normalised` holds the answer without the name, as for a numeric answer.
- Answers marked before this record keep their marks. Nothing is marked again; whether to do it is
  the owner's decision.

## Evidence

`named-exact.test.ts` holds the cases above. `content-named-answers.test.ts` runs every exact key
under `content/` (662, of them 216 with a point): each accepted form and each right answer of the
checks, bare and with seven names or eight labels; each wrong answer the same way; six shapes that
must stay refused; and random points and values. Once, outside CI, 470,838 pairs of a key and an
answer were marked by the engine and content before and after: no right answer became wrong, 25,092
became right, each of them right in the old engine without its name or label.
