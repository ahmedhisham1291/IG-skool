# 0119 A comparative word after a numeric answer

- Status: proposed (waits for the owner's word before merge)
- Date: 2026-12-21
- Work item: W207

## Context

Three content reviews (Learner 8 chapter 16, Learner 9 chapter 15) found the same unfair marking
in three forms: "4 more players", "2.5 minutes longer" and "2.5 min more" were marked `wrong_unit`
for "how many more" and "how much longer" questions, because the word was read as a unit. Fixing
it question by question (listing `more`, `more players`, `longer` in each key) did not hold: each
new chapter brought a new word.

## Decision

- For **numeric** keys only, the engine drops **one** comparative word written after the number,
  either at the end (`4 more`, `2.5 minutes longer`) or between the number and its unit
  (`4 more players`), before the unit and the value are read (`marking/comparative.ts`).
- The words are a fixed list (`COMPARATIVE_WORDS`): more, fewer, less, longer, shorter, taller,
  higher, lower, heavier, lighter, older, younger, greater, bigger, smaller, further, farther,
  faster, slower, cheaper, dearer, earlier, later, wider, narrower, deeper. A word must stand alone
  after a digit or a closing bracket.
- Everything else is checked as before: the value (`5 more` for 4 is `incorrect`), the unit
  (`4 kg more` for players is `wrong_unit`), `unit_required` (`4 more` is `missing_unit`), precision
  and forms. `exact` and `mcq` keys are unchanged.

## Risks

- The engine does not see the stem, so the word is not checked against it: "4 more" is accepted
  for "how many fewer". The number is what is marked; the word only repeats the question. A
  question whose answer is a direction ("more or fewer?") must be an mcq, as today.
- A negative key with a word (`5 less` for -5) stays wrong; a stem that wants a signed change says so.
- A unit that is itself one of the words still works: keys that list `more` keep their meaning.
- Rounded forms are not touched: a stem that accepts only an exact or a rounded value says so.

## Consequences

- Content no longer needs `more`, `more <unit>` or `longer` in its units; keys that list them stay valid.
- Every numeric key changes only where an answer ended in one of these words, which was always
  `wrong_unit` or `invalid` before.
