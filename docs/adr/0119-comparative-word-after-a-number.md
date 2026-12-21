# 0119 A comparative word after a numeric answer, for keys that opt in

- Status: proposed (waits for the coordinator's word before merge)
- Date: 2026-12-21
- Work item: W207

## Context

Two content reviews (Learner 8 chapter 16, Learner 9 chapter 15) found the same unfair marking in
three forms: "4 more players", "2.5 minutes longer" and "2.5 min more" were `wrong_unit` for "how
many more / how much longer" questions. Listing `more`, `more players` and `longer` as units in
each key did not hold. A first version of this rule (applied to every numeric key) was reviewed
(`Marking change review.md`) and refused: it re-joined split numbers ("37 more 1/2" as 37.5),
refused compound units that main accepted, ignored the direction ("60 fewer" for "how many more")
and applied to stems with no comparison at all.

## Decision

- **Opt in.** A numeric key may list `comparatives`: the comparative words its stem uses
  (`["more"]` for "How many more…?", `["longer"]` for "how many minutes longer…?"), from the fixed
  list `COMPARATIVE_WORDS` (`marking/comparative.ts`): more, fewer, less, longer, shorter, taller,
  higher, lower, heavier, lighter, older, younger, greater, bigger, smaller, further, farther,
  faster, slower, cheaper, dearer, earlier, later, wider, narrower, deeper. Without the field the
  engine is exactly as before.
- **As typed first.** The answer is marked as typed. Only when that verdict is `wrong_unit` or
  `invalid` is one word looked for (`splitComparative`): either last (after the number, or after the
  number and one unit: `4 more`, `2.5 minutes longer`, `20% more`, `EGP 3 cheaper`), or between the
  number and a unit that does not start with a digit, a sign, a point, a comma or a slash
  (`4 more players`; never `4 more 500` or `37 more 1/2`). A final full stop is dropped first.
- **Then:** with a word the key lists, the rest is marked; its verdict is used unless it is
  `invalid`, in which case the first verdict stands. With another word from the list (`4 fewer`
  where the key lists `more`), a rest that would be correct is `incorrect`: a wrong statement is
  never right. The rest may not hold another comparative word (`4 more more`), and may not have a
  sign before its number (`-5 more` is not accepted for 5 or for -5).
- The value, the unit, `unit_required` (`4 longer` is `missing_unit` when a unit is required),
  precision and forms are checked as before. `exact` and `mcq` keys are unchanged. The helper caps
  its own input at 200 characters and uses no locale APIs, so it runs the same in Node, Deno and
  React Native.
- **Content.** A separate content change fills `comparatives` from each stem and adds a content
  check: a stem that asks "how many/much … <word>" (not "<word> than") needs the field with that
  word, and the field may list only words its stem contains.

## Evidence

Differential of main's engine against this one (`w207tools/harness/diff-optin.mts`), on all 1,010
numeric keys of `content/`, 2,697,976 typed answers (values right, negated, ×10, +1; the key's
units and foreign units before and after; all 26 words plus two non-words in 14 positions; split
numbers around a word):

- keys as they are (no field): 0 verdicts changed;
- with `comparatives` filled from the stems (38 keys today): 7,141 verdicts changed, 193 fair
  acceptances, 0 unfair acceptances, 0 answers accepted on main now refused.

## Risks

- A stem the content check does not recognise ("What is the difference…?") gets no field and no
  leniency; the stem then names the form, as today.
- The panel's question editor does not show the field; editing such a question there keeps or drops
  it as the editor keeps other key fields (to check when the editor is next changed).
- Rounded forms are not part of this rule: stems say the form.
