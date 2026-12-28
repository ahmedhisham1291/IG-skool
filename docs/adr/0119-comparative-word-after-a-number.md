# 0119 A comparative word after a numeric answer, for keys that opt in

- Status: accepted (27 December 2026: the rule is on main, `packages/shared/src/marking/comparative.ts`; since
  28 December 2026 every key whose stem asks for a difference lists `comparatives`, and the content check asks for it)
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
- **As typed first.** The answer is marked as typed (`markNumericAsTyped`, the engine before this
  record). Only when that verdict is `wrong_unit` or `invalid` is a word looked for
  (`splitComparative`), on the answer with its final full stop dropped and its Arabic-Indic and
  Persian digits read as 0-9 first, so every script meets the same rules (`٤ more` is `4 more`).
- **One word, set off by whitespace (JavaScript's `\s`), not first.** The answer must hold exactly one of the 26 words as a
  whole word (no letter of any script touching it), anywhere: a second one before or after the
  number (`more 4 less`, `4 more goals more`) leaves the verdict as typed. `4more`, `4 more!` and
  `more 4` are not read. A word the `i` flag matches but that is not one of the 26 in plain
  letters (`faſter`) is not read either.
- **Nothing after the word is joined to the number.** The word may be last, after anything
  (`4 more`, `2.5 minutes longer`, `20% more`, `EGP 3 cheaper`, `x = 4 more`): the part before it is
  then marked on its own, by the usual rules. When something follows the word (`4 more players`),
  the part before the word must already be right on its own (marked with `unit_required` off);
  only then is it marked together with what follows. So no form of a number after the word is
  ever joined to the one before it: not `4 more 500`, `1 more ٠٠٠`, `1 more ×10^3`,
  `4 more x 10^5`, `37 more ½`, `37 more 1/2` or `4 more ,000`. No sign before the number
  (`-5 more` is not accepted for 5 or for -5): the part before the word is read after the common
  clean-up (`cleanMathText`), so every dash it reads as a minus (`–5 more`, `‐5 more`) and `±`
  count too.
- **Which word.** With a word the key lists, the answer without it is marked and its verdict is
  used, unless it is `invalid` (then the verdict as typed stands). With an **opposite** of a listed
  word (more/fewer, more/less, greater/less, greater/smaller, bigger/smaller, longer/shorter,
  taller/shorter, higher/lower, heavier/lighter, older/younger, faster/slower, cheaper/dearer,
  earlier/later, wider/narrower) an answer that would be right is `incorrect`: a wrong statement
  is never right. Any other word (`4 greater` or `4 larger` for `["more"]`, `6 km farther` for
  `["further"]`) keeps the verdict as typed, exactly as before this record: a right number is
  never told it is wrong because of a synonym.
- The value, the unit, `unit_required` (`4 longer` is `missing_unit` when a unit is required),
  precision and forms are checked as before. `exact` and `mcq` keys are unchanged. The helper caps
  its own input at 200 characters, uses one linear whole-word search (no nested quantifiers) and
  no locale APIs, so it runs the same in Node, Deno and React Native.
- **Content.** A separate content change fills `comparatives` from each stem and adds a content
  check: a stem that asks "how many/much … <word>" (not "<word> than") needs the field with that
  word, and the field may list only words its stem contains (or a synonym of one: further and
  farther).
- **The content check** (`tooling/content-check/difference.mjs`, 28 December 2026) reads a stem one
  sentence at a time. It asks for a difference with "how many/much <word>", "how many <unit>
  <word>" (a unit of measure, or for more, fewer and less any unit of the key) and "by how
  many/much … <word>". "How many students took fewer than 20 photos" and "On how many days did A
  have more visitors than B" do not. It holds for keys with and without a unit. The key lists the
  word; it may add words the stem says and what says the same (more for greater, bigger, longer
  and the like; less for shorter), never more words than that. There is no way to switch it off
  for one question.
- **A word the engine does not read** ("How many m² larger…?"): the key lists the nearest words
  (`bigger`, `greater`, `more`), so that `smaller` is `incorrect`, and the word itself in `units`
  (`larger`, `m^2 larger`). Adding `larger` to the engine's list is the cleaner way, for the next
  change of the engine.
- **Deploy order.** `numericKeySchema` is strict, so an engine older than this record refuses a
  key that carries `comparatives` (the question errors; it fails closed, never accepts). The
  functions that carry this engine must reach a project before any content with the field.
  - Lesson publishing enforces this (docs/adr/0075, 0083): "Publish lessons to production" waits
    for, or stops until, "Production environment" holds the commit's `packages/shared/src`; on
    test the publish run waits for the server deploy.
  - The production panel (and its pack import) is held by the Vercel Deployment Check
    "Production server holds this commit" (docs/adr/0083) once the owner has set it up. Until
    then the panel follows `main` ahead of the production server: do not import a pack whose keys
    carry the field on production before "Production environment" has run.
- **The follow-up content change** (not this record's pull request) must:
  - wait until "Production environment" holds this commit before its content is published;
  - remove the comparative words from `units` on every key that gets the field (legacy lists
    such as `["goals", "more", "more goals"]`): a unit that is a comparative word is accepted as
    typed, before this rule runs, so `4 more` would stay right on a `["less"]` key; its content
    check should refuse a key whose `units` hold a comparative word when the field is set;
  - not give the field to multiplier stems ("3 times more" is ambiguous).

## Addendum, 28 December 2026: the counted thing

"How many songs fit on 16 GB?" refused `4000 songs` with "That unit is not right": 45 numeric keys did not
let in the word their question counts. The content check now asks for it (`tooling/content-check/counted.mjs`):

- It reads the first plural or unit of measure after "how many", or after "what is the greatest number of", where
  the sentence asks and does not only tell ("The table shows how many books…"), and marks the keyed number with
  that word on the real engine. So `units`, `comparatives` and `kind` are each a way to let it in.
- For a unit of measure the key also needs `unit_asked` (docs/adr/0148), or an equal amount in another unit passes.
- Not read: a question that gives no word ("How many of them…?", "How many should be from Year 8?"), and typed
  questions with an `exact` key. Only the first noun is asked for, not its longer names ("lines of symmetry").
  In "how many times bigger" it asks for `4 times`, not for `4 times bigger`.
- There is no way to switch it off for one question.

## Evidence

Proven by tests in CI (`packages/shared/src/marking`):

- `comparative.properties.test.ts` (fast-check, generated keys, values split anywhere, ASCII, Arabic-Indic and
  Persian digits, words before and after the number, tails `½`, `1/2`, `×10^3`, `x 10^2`, `/2`,
  `.5`, `,000`, `500`, `e3`, units): a key without the field marks exactly as
  `markNumericAsTyped`; with the field, an answer right as typed keeps its verdict, a verdict other
  than `wrong_unit`/`invalid` is kept, and a new acceptance has one listed word, set off as a
  token, no sign, and a number before it that `markNumericAsTyped` accepts on its own. Run against
  the version first reviewed, this property finds its leaks (`1 taller ٠٠٠` for 1000,
  `٤.٥ more players longer`) within its 2,000 runs. The value's minus is written with every dash
  the clean-up reads, so a sign guard that knows only `-` and `−` is found too (`—4 shorter`),
  most runs; the third review found that gap (`–3 more` for -3).
- `comparative.test.ts`: the cases of the three reviews.

Differential (not in CI): the second and third reviews' harnesses, run against this engine on all numeric keys
of `content/` (with the Learner 9 chapter 14 packs), every key without the field, with
`["more","longer"]`, with `["less"]` and with its stem's own words; the counts are in the pull
request. An earlier version of this record claimed "0 unfair acceptances" from a harness that had
no non-ASCII tails and no word before the number; the second review found 1,153 there.

## Risks

- A stem the content check does not recognise ("What is the difference…?") gets no field and no
  leniency; the stem then names the form, as today.
- The panel's question editor does not show the field; it keeps it on save, like every key field it
  does not show (`keptKey`, W134; `question-form.test.ts`). Changing the question's type drops it.
- Rounded forms are not part of this rule: stems say the form.

## Addendum, 28 December 2026: a wrong number is told so (review)

`37 more girls` and `-36 more` for a key of 36 girls were `wrong_unit`, which sends the pupil to the unit. With a listed word, followed by nothing or by a unit of the key, a number that is `incorrect` on its own is now `incorrect`. Only the feedback changes: nothing new is accepted.
