# 0081 Named numeric answers, two-value answers and unit spellings are read by the engine

- Status: accepted
- Date: 2026-12-15
- Work item: W120 (the coordinator's fix round)

## Context

The reviews of the Year 8 lessons found the same two faults in almost every lesson. A right number
typed with its name (`x = 4`, `k = 40`, `θ = 60`, `gradient = 2`) was `invalid` in a numeric
question, and a right number with a common spelling of its unit (`90 pound`, `36 square cm`,
`63 cm cubed`, `4 hrs`, `18 kmph`, `30°` for a °C key) was `wrong_unit`, unless the author had
listed that spelling. Authors were patching it per question with "Type the number only." and ever
longer `units` lists. Two values of a ± answer joined by words (`8 or -8`, `x = 8 or x = -8`) were
also marked wrong where `8, -8` was right.

## Decision

The rules live once, in `packages/shared/src/marking/`:

- **A name and `=` before a numeric answer** (`labels.ts`, always on): one to three words of
  Latin or Greek letters (`x`, `V`, `θ`, `gradient`, `SF`, `scale factor`, `y-intercept`), with an
  optional subscript (`x_1`, `x₁`), then `=`, then text with no other `=`, is read as that text.
  `2x = 4`, `x² = 4`, `x2 = 4` (may mean x²), `x = y = 4` and `4 = x` are not read. Exact answers
  are untouched: there `x = 3` is an equation and stays apart from `3` (replaced by 0139).
- **Words around a position or a multiplier** need the key to ask for them with
  `"kind": "position"` (`8th`, `the 8th`, `22nd term`, `position 8`, `pattern 10`, `term 8`; the
  ordinal ending must be the right one, so `8nd` is refused) or `"kind": "multiplier"` (`×3`,
  `x3`, `* 3`, `scale factor 3`, `scale factor of 3`, `3 times`, `times 3`). They are not on by
  default because they change meaning elsewhere: `8th` can be one eighth, and `10 times` is wrong
  where the question asks how much larger by subtraction (lesson 4.3 `dd38-how-much-bigger`).
- **Two values of a ± key** (`lists.ts`): when an accepted form holds `±`, an answer of two items
  joined by `,`, `;`, `or` or `and`, with the same name or none on both and values of opposite
  sign (`8 or -8`, `-8 and 8`, `x = 8 or x = -8`, `x=8 and x=-8`), is read as `±8` or `x = ±8`.
- **`and` in a plain list** (`lists.ts`): when an accepted form is a comma list and no accepted form
  has brackets, `and` (with or without a comma before it) is read as a comma: `2, 3, 5 and 7`.
  The order of the list still counts. `or` is not read in a plain list: a list joined by `or`
  offers a choice, it does not give every item. Coordinate keys (`(1,5)`) are left as they were.
- **Unit spellings** (`units.ts`): a typed unit and every unit of the key are written in one
  canonical form before they are compared. A table of unit words and abbreviations (length, area
  and volume through `square`/`sq`/`squared`/`^2`, `cubic`/`cu`/`cubed`/`^3` on a length only,
  time, mass, capacity, degrees, °C and °F, rates through `/`, `per` and `an`, percent, Egyptian
  pounds) plus a plural rule (`pounds`, `boxes`, `babies`, `cms`, `hrs`; `children`, `people`,
  `vertices`, `feet`). `cc` is a cubic centimetre: it is the standard short form on syringes and
  engines and means nothing else. A unit not in the table keeps its old spelling with the plural
  rule (`matchsticks` = `matchstick`). A key in °C or °F also accepts a bare degree (`30°`,
  `30 degrees`): the scale is the one the key asks for; a key in degrees does not accept °C, and
  °C does not accept °F. A unit of another dimension (`cm` or `cm^3` for `cm^2`, `km` for `km/h`,
  `units` for `square units`, `lb` for `pounds`) stays `wrong_unit`.

Every reading is added next to the text as typed, so nothing that was right becomes wrong. Over
every `right`/`wrong` line of every `answer-checks.json` on main (5,582 lines) one outcome changed:
`-4 and 3` for `product-and-sum` (key `-4, 3`), now right and moved to the right list.

## Addendum (W134, 2026-12-15): three-figure bearings and `3x`

Lesson 14.1 asks for three-figure bearings, but the engine read `045` and `45` as the same number,
so `s01` had to drop "three-figure" from its stem. A key may now say `"kind": "bearing"`: the
answer must have exactly three digits before any decimal point (`045`, `045°`, `045 degrees`,
`007.5`). The right value in another form (`45`, `45°`, `0045`) is `wrong_form` ("Right value,
wrong form"), so the pupil learns the value was right and the writing was not. A unit or a name
(`bearing = 045`) is read as for any numeric key. The key's value must be from 0 up to 360, and
the lesson-pack key check writes it with three figures. It is opt-in: a key without it is marked
as before. Other forms (a format field, `digits: 3`) were set aside: bearings are the one case in
the course, and a named kind says why the rule is there.

`"kind": "multiplier"` now also reads a sign after the number (`3x`, `3 ×`): pupils type "3x
bigger". A sign on both sides (`×3x`) is refused, and without `kind` `3x` is still not 3.

Over every `right`/`wrong` line of every `answer-checks.json` on main (5,960 lines), old and new
engine give the same feedback: no key used `bearing` before, and no listed line for a multiplier
key ended in `x`.

## Addendum (review of 15 December): forms that phones type

The standing review found right answers marked wrong in forms that phone keyboards type:

- Text that is not read as maths (every coordinate key, every inequality key, some lists) fell back
  to lower-cased text without spaces and skipped `cleanMathText`, so `(١,٥)`, `x>–4` and `(2½, 3)`
  were wrong. The fallback now runs `cleanMathText` first; keys go through the same function.
- `cleanMathText` reads the Arabic comma `،` as `,` (also where `lists.ts` splits a list, and in a
  key that is a plain list), and the curly quotes `’` `‘` (iOS types them for `'`) and the prime
  `′` as `'`, the double prime `″` as `''`. The Arabic comma follows every rule of the comma, on
  purpose: in a numeric answer `1،234` is 1234, as `1,234` is.
- A ± pair with a name on one item (`x = 13 or -13`, `x = 13, -13`) is read as `x = ±13`: the bare
  item takes the name. Two different names (`x = 13 or y = -13`) are still refused.
- One full stop at the end is dropped. The unit test of W94 refused `12 cm.` only as an example
  of characters after a unit; no maths needs that dot, and the unit table still sees `L.E.` whole.
  A numeric answer keeps a point after a whole number, since `50.` is 50 to 2 significant figures
  and `5.` to 1: when the text ends in a run of digits of any script (`٥٠.`, `۵۰.`) with no point
  inside that run, whatever comes before it (`5,000.`, `L.E 50.`, `x = 50.`), or in a power after
  such a run (`5×10³.`), the point stays. After a decimal (`37.7.`, `٣٧٫٧.`), a unit (`12 cm.`,
  `12 cm².`) or a bracket it is dropped. Exact answers ignore
  precision (`7.0` is `7`), so they drop it after a whole number too (`x = 7.`). A text ending in
  `..` or `...` keeps its dots (`11, 13, 15, ...`).

Every question under content/ was marked against its own accepted forms and answer checks, the
stated answers of the other questions of its lesson, mutations of each (Arabic-Indic and Persian
digits, `،`, dashes, quotes, a final `.`, units and labels with a point, thousands separators, a
renamed ± pair) and random strings; each numeric key also with 1, 2 and 3 significant figures and
with the units `L.E`, `L.E.` and `sq. cm`: 551,044 pairs, with the engine before and after. No
right answer became wrong. Every wrong answer that became right (22,786) is right in the old engine
once its digits, commas, dashes and quotes are cleaned, its final full stop dropped by the rule
above or the name of its ± pair repeated; none in a numeric answer after a whole number.

## Addendum (review of 15 December, night): the words of a kind in Arabic digits

The readers of a key's `kind` (`labels.ts`: position, multiplier, and the three-figure check of a
bearing) ran on the typed text before `cleanMathText`, and their `\d` matches 0-9 only, so `٢٢٥`
for a bearing of 225, `٣x` for a multiplier of 3 and `٨th` for a position of 8 were marked wrong.
`markNumeric` now turns Arabic-Indic and Persian digits into 0-9 with `toAsciiDigits` (the one
digits helper, `packages/shared/src/digits.ts`) before any reader sees the text, so a new kind is
covered too. Only digits are turned there: the Arabic decimal separator `٫` is still read by
`cleanMathText` alone, so a bearing typed `٠٠٧٫٥` stays `wrong_form` (no bearing key under
content/ has decimals). Every other `\d` in the marking folder runs on text from `cleanMathText`.

A bearing may end in the full stop of a sentence (`225.`, `045.`), as every numeric answer may:
the point kept after a whole number now counts as a three-figure form. `45.` is still `wrong_form`.

Over every pair built from content/ (each `right` and `wrong` line, each key's own answer, every
numeric key in Arabic-Indic digits, and for each key with a kind about 15 typed forms in ASCII,
Arabic-Indic and Persian digits): 14,233 pairs, engine and content before and after. No right answer
became wrong. The 646 that became right: forms in Arabic-Indic or Persian digits of the 29 keys
that already had a kind (543), a bearing with a final stop (3), and forms of the four lesson keys
changed with this fix (100): two "how many times" questions given `kind: multiplier` and two
equation keys given their bare fraction forms.

## Addendum (W180, 19 December): the keypad types every answer

The owner could not find a ± key for "both square roots" in a quiz: the keypad had digits, `.`,
`−`, `/`, powers, roots, brackets and π only, and every comma, `+`, `=`, inequality sign or letter
needed the system keyboard, which has no `±`, `≤`, `≥`, `×` or `°`. The keypad now has two pages
of six keys (`apps/mobile/.../MathKeypad.tsx`) and types the set `KEYPAD_TEXTS`
(`packages/shared/src/keypad.ts`); the lesson-pack key check fails any typed question with no right
answer that this keypad can enter (`lesson-pack/keypad-check.ts`).

The engine already read `±5`, `5, -5`, `-5, 5`, `5 or -5`, `+5 or -5` and `-5 and 5` for a ± key.
The one change: `cleanMathText` reads `≤`, `⩽` and `\le` as `<=`, and `≥`, `⩾` and `\ge` as
`>=`, so the `≤` key is right for a key written `x<=7` (before, the key had to list each spelling).
Both mean the same sign; every `right` and `wrong` line of every `answer-checks.json` and
`unit-test-checks.json` on main still gives the same verdict (`content-keys.test.ts`).

Narrow windows (review of 19 December): six 44-point keys with a gap of 6 need a window of 342
points. Narrower (an iPad in Slide Over, a small phone with large display size) the gap becomes 4
and the keypad reaches to 16 points from the window's edges, which keeps six full keys down to
320 points; below that the keys share the width evenly. `keypadLayout()` in
`model/keypadLayout.ts` holds the rule; at 342 points and wider nothing changes.

## What the engine cannot know

A name is never checked against the question: `x = 4` is read as `4` whatever the stem asked for.
If the stem asks for `2x` and the pupil types `x = 4` meaning x, the engine marks the value 4. The
key holds a value, not the name of the quantity, and a name typed in a stem's own words (`h = 4`,
`height = 4`) is far more common than a wrong name with the right value. Authors who need the name
to count should use an exact key (`x = 4`), where the name is part of the answer.

## Options considered

- A "Type the number only." sentence in every stem: the reviews showed authors forget it, and
  children type the name anyway.
- Reading any word before a number (`position 8`, `about 8`) by default: `not 8` would be right.
- Making `8 or -8` and `8 and -8` the same as `8, -8` for every key: `1 and 5` would then be right
  for a coordinate key `(1,5)`, `4 or 5` for "between which two whole numbers".
- Matching units by stripping every `s` and space: `ms` would become `m`, `squares` square metres.

## Addendum (review of 28 December, finding 14-A2): a stop after a fraction or a power, a unit first

- A full stop after a fraction (`3/4.`, `1 1/2.`) is dropped. It was kept because the text ends in a
  whole number, but a fraction shows no significant figures, so the point says nothing and only made
  a right answer invalid. After a power of ten (`5×10^3.`) the point still stays.
- A full stop after a unit that ends in a digit (`420 cm3.`, `420 cm^3.`) is dropped by
  `splitTrailingUnit`, which knows the units of the key: from the text alone `cm3.` and `LE50.` look
  the same, and the second is a number with its point.
- A unit before the number goes through the same comparison as one after it (`le 50`, `L.E. 50`,
  `pounds 50`); before, it had to be spelled exactly as in the key. A digit or point that may belong
  to the number (`m250`, `LE.50`) goes to the unit only when the key lists the unit in that spelling.
- The Arabic percent sign `٪` is `%`.
