# Marking engine

Marks one answer to one question. Pure TypeScript with zod as its only dependency, so it runs in
Node, Deno (Edge Functions) and React Native. Marking happens only in Edge Functions: clients never
receive a key before their answer is submitted.

```ts
import { mark } from '@ig-skool/shared';

mark(question, key, answer);
// → { isCorrect, marksAwarded, maxMarks, feedback, normalised }
```

- `question`: the `questions` row (`type`, `options`) with `marks` set to the mark for this question
  in its assessment (`assessment_questions.marks` when set, else `questions.marks`).
- `key`: `question_keys.answer_key`.
- `answer`: `attempt_answers.answer`.
- Marking is all or nothing: `marksAwarded` is `marks` or `0`.
- A malformed question or key throws `MarkingError` (a content error). A malformed answer never
  throws: it is marked wrong with `feedback: 'invalid'`.
- `feedback` is one of `MARK_FEEDBACK`: `correct`, `incorrect`, `no_answer`, `invalid`, `precision`
  (right value, wrong rounding), `wrong_form` (a fraction where a decimal was asked), `missing_unit`,
  `wrong_unit`, `too_long`. Apps turn the code into a message from their `strings.ts`.
- `normalised` is the answer in normal form, for storing and showing back.
- Answers longer than `MAX_ANSWER_LENGTH` (200 characters) are marked wrong as `too_long` before
  anything else reads them. Every pattern and scan in the engine is linear in the length of its
  input, so typed answers cannot stall an Edge Function; `slow-input.test.ts` holds the
  adversarial cases.

## Equal answers (docs/adr/0145)

An answer equal to the key is right, however it is written: `10x10x3.14` for 314, `r x r x pi` for
`πr²`, `x = 28 ÷ 4` for 7. Pass the question's text as `stem_md`. An equal answer is `wrong_form`
only when the question asks for a form in words (`form` in the key) or shows a calculation with that
value, and `precision` when it is not at the rounding asked for. `form` is one of `ANSWER_FORMS`:
`in_terms_of_pi` and `formula` take every equal expression; with the others (`simplest`, `expanded`,
`factorised`, `power`, `calculation`, `fraction`, `decimal`, `number`, `ratio`, `standard_form`) only
what the sections below read is right. A key without it is read from the words of the stem.

## Equal amounts (docs/adr/0148)

An answer in another unit of the key's kind is right when the amount is equal: `45 mg` for 0.045 g,
`1000π cm` for `10π m` (`equal-units.ts`). Not with `unit_asked: true`, or when the stem names the
key's unit ("in metres"). `units_strict: true` reads `ML` as a megalitre.

## Multiple choice

|          | shape                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------- |
| question | `{ "type": "mcq", "marks": 1, "options": [{ "id": "a", "text_md": "$0.34$" }, { "id": "b", "text_md": "$0.75$" }] }` |
| key      | `{ "correct": "b" }`                                                                                                 |
| answer   | `{ "choice": "b" }`                                                                                                  |

```ts
mark(q, { correct: 'b' }, { choice: 'b' }); // correct
mark(q, { correct: 'b' }, { choice: 'z' }); // invalid: not an option
```

## Numeric

|          | shape                                                                           |
| -------- | ------------------------------------------------------------------------------- |
| question | `{ "type": "numeric", "marks": 2 }`                                             |
| key      | `{ "value": 12.566, "sig_figs": 3, "units": ["cm^2"], "unit_required": false }` |
| answer   | `{ "text": "12.6 cm²" }` (the text as typed, so precision can be checked)       |

Key fields, all optional except `value`:

- `tolerance`: `{ "abs": 0.01 }` or `{ "rel": 0.001 }`. Without it the value must be equal.
- `sig_figs` or `decimal_places`: the answer must be the value rounded (half away from zero) to that
  precision and written with exactly that precision. `1200` counts as 2, 3 or 4 significant figures.
- `units`: accepted units. Every common spelling of a unit is the same unit (`units.ts`, W120):
  `cm^2`, `cm²`, `cm2`, `square cm`, `square centimetres`, `sq. cm`, `cm sq`, `cm squared`;
  `cubic cm`, `cu cm`, `cm cubed`, `cc`; singular and plural (`pound`/`pounds`, `cms`, `hrs`,
  `mins`, `secs`, `kms`); American spellings (`centimeter`); rates (`km/h`, `km/hour`, `kmph`,
  `km per hour`, `km an hour`, `deg/min`, `L per minute`); degrees (`°`, `º`, `˚`, `deg`,
  `degrees`), and a key in °C or °F also takes a bare degree. A unit outside the table keeps its
  spelling with a plural rule (`matchstick`/`matchsticks`). Another dimension is still
  `wrong_unit` (`cm` or `cm^3` for `cm^2`), and so is a capital that names another unit (`5 Mm` for
  5 mm, `Gb` for `GB`); `KM`, `Kg`, `L`, `ML` (ml) and `gb`
  (GB) are forgiven. Currency signs may come first (`$12.50`). With
  `unit_required: true` an answer without a unit is `missing_unit`.
  A key may list `comparatives` (the stem's words, `["more"]`): then `4 more` and `4 more players`
  are read as `4` and `4 players` when the answer as typed is `wrong_unit` or `invalid`; one word
  only, and the number before it must be right on its own. An opposite word (`4 fewer`) is
  `incorrect`; any other word keeps the verdict as typed (`comparative.ts`, docs/adr/0119).
- A name and `=` before the number is read (`x = 4`, `θ = 60`, `gradient = 2`, `SF = 3`; one to three
  words of letters, optional subscript), never checked against the question (docs/adr/0081).
  `2x = 4`, `x² = 4` and `x = y = 4` are not read.
- `kind`: `"position"` also reads `8th`, `the 8th`, `22nd term`, `position 8`, `pattern 10`;
  `"multiplier"` also reads `×3`, `x3`, `3x`, `scale factor 3`, `3 times` (`labels.ts`). Off by
  default: `8th` may mean one eighth, and `10 times` is not a difference of 10. `"bearing"` (W134)
  reads no extra words but asks for three figures before any decimal point: `045`, `045°`,
  `045 degrees` and `045.` are right, `45`, `45°`, `45.` and `0045` are `wrong_form`; the value
  must be from 0 up to 360. Without it `45` and `045` are the same number. Every kind reads
  Arabic-Indic and Persian digits as 0-9 (`٣x`, `٨th`, `٠٤٥`).
- `allow_fraction`: accept `2/5` for 0.4 even where a decimal or a rounding is asked. Mixed numbers count as fractions:
  `1 3/5`, `1  3/5`, `(1 3/5)` and `1\frac{3}{5}` are 8/5, and `-1 3/5` is -8/5 (the minus applies
  to the whole number). The fraction must be proper (`mixed.ts`); `1 3/5` is never 13/5. A whole
  number before an improper fraction (`1 7/5`) is not a number, while a space that groups digits in
  threes stays a thousands space (`1 000/3` is 1000/3). A mixed number is shown back with its space.
  `1 200/300` is read as 1 2/3: a space before three digits is a thousands space only when the
  fraction after it is improper. A vulgar-fraction character after a whole number is a mixed number
  too: `2½`, `2 ½` and `-1¾` are `2 1/2`, `2 1/2` and `-1 3/4` (W111, `mixed.ts`).

Numbers may be written `0.4`, `.4`, `-0.4`, `−0.4`, `1,200`, `1 200`, `1.2e3`, `1.2 × 10^3`, `1.2×10³`
or `1.2 \times 10^{3}`. One full stop at the end is dropped after a decimal, a unit, a fraction or a
bracket (`37.7.`, `12 cm.`, `420 cm3.`, `40%.`, `3/4.`); after a whole number it stays a decimal
point, so `50.` is still 50 to 2 significant figures (`dropFinalFullStop` and `splitTrailingUnit` in
`text.ts`). A unit before the number is compared like one after it (`LE 50`, `le 50`, `pounds 50`).
The signs of an Arabic keyboard are read too: `٪` as `%`, `٫` as the point, `٬` as the comma.

```ts
const q = { type: 'numeric', marks: 2 };
mark(q, { value: 12.56637, sig_figs: 3 }, { text: '12.6' }); // correct
mark(q, { value: 12.56637, sig_figs: 3 }, { text: '12.57' }); // precision
mark(q, { value: 0.4, decimal_places: 2 }, { text: '0.40' }); // correct
mark(q, { value: 0.4 }, { text: '2/5' }); // correct
mark(q, { value: 0.4, form: 'decimal' }, { text: '2/5' }); // wrong_form
mark(q, { value: 314 }, { text: '10x10x3.14' }); // correct
mark(q, { value: 84, units: ['cm^2'] }, { text: '84cm²' }); // correct, normalised '84 cm^2'
mark(q, { value: 3.14159, tolerance: { abs: 0.01 } }, { text: '3.14' }); // correct
```

## Exact

|          | shape                                                                  |
| -------- | ---------------------------------------------------------------------- |
| question | `{ "type": "exact", "marks": 2 }`                                      |
| key      | `{ "accepted": ["25pi"], "units": ["cm^2"], "case_sensitive": false }` |
| answer   | `{ "text": "25π cm²" }`                                                |

Answers and accepted forms are read as maths (plain text, Unicode or LaTeX) and written in one normal
form, then by their value ("Equal answers" above). `25π` and `78.5` are never equal; where a form is
asked, `1/2` and `0.5`, `2√3` and `√12`, `3(x+2)` and `3x+6` stay different too.

What counts as the same:

- spaces, `$` delimiters, `\left`, `\right`;
- `×`, `*`, `·`, `\times`, `\cdot` and writing factors side by side (`25π`);
- a letter `x` or `X` between two numeric factors, as pupils type it on a phone: `2^2x3x5` is
  `2^2*3*5`. On the left a number (or a power such as `2^2`) or a bracket group with no letter
  inside; on the right a number or a bracket group with no letter inside. Everywhere else `x` is a
  variable: `2x`, `x^2`, `3x+1`, `2x(x+1)`. So `2^2*3*5*x*x` is not `2^2*3*5` (docs/adr/0046);
- `±`, `\pm`, `+/-` and `+-` at the start of an expression (`+-8`, `x = +-8`): never a plain
  negative. Between two terms `3+-2` is still `3 + (-2)`;
- `π`, `pi`, `\pi`;
- `a/b`, `÷`, `\div`, `\frac{a}{b}`, `\dfrac{a}{b}` and `½`;
- `x^2`, `x²`, `x**2`, `x^{2}`;
- `√3`, `sqrt(3)`, `sqrt 3`, `\sqrt{3}`; `∛x`, `cbrt(x)`, `\sqrt[3]{x}`;
- the order of terms (`3x+2`, `2+3x`) and of factors (`2πr`, `2rπ`); brackets that change nothing;
- `0.50` and `.5` as `0.5`;
- a mixed number: `1 3/5`, `1  3/5` and `1\frac{3}{5}` all give `1 3/5`; `-1 3/5` gives `-1 3/5`
  (minus the whole number). Only at the start, after a sign, `*`, `(` or a separator, with a proper
  fraction and no power after it. It stays apart from `13/5`, from `8/5` (nothing is evaluated)
  and from `1+3/5`. A number before an improper fraction (`1 7/5`) is kept apart from `17/5` too;
- a vulgar fraction after a whole number, with or without a space: `1½` and `1 ½` give `1 1/2`,
  never 1 × ½, so `1½` does not match `1/2` and `2⅓` does not match `2/3`; `3½x` reads as `3 1/2x`
  (3½ times x). Alone, `½` is `(1/2)`; after decimals (`2.5½`) it stays a factor. The characters are
  `½ ⅓ ⅔ ¼ ¾ ⅕ ⅖ ⅗ ⅘ ⅙ ⅚ ⅛ ⅜ ⅝ ⅞` (`VULGAR_FRACTIONS` in `mixed.ts`);
- capital and small letters, unless `case_sensitive` is true;
- Arabic-Indic digits and 0-9, the Arabic comma `،` and `,`, every dash and `-`, and `’`, `‘`, `′`
  and `'` (`A’(6,2)` is `A'(6,2)`);
- one full stop at the end (`x = 7.`, `(1, 5).`); `...` stays.

Equations, coordinates and ratios keep their order: `x = 3` is not `3 = x`. Text that cannot be read
as maths (coordinates, inequalities) goes through the same clean-up (`cleanMathText`: digits,
dashes, `،`, primes, vulgar fractions) and is then compared as lower-case text without spaces, so
`(١,٥)` and `(1،5)` are `(1,5)`, `x>–4` is `x>-4` and `(2½, 3)` is `(2 1/2, 3)`.

A name or a label before an answer that is right without it (`names.ts`, docs/adr/0139): `V = 144π`
and `Volume = 144π cm^3` are read as `144π`, with the names a numeric answer may have. Where an
accepted form is a point, `centre (3, 2)`, `M = (3, 2)`, `A'(3, 2)` and `x = 3, y = 2` are read as
`(3,2)`, and a wrong point is `incorrect`, not `invalid`. The name is not checked, so a key that needs
it lists only forms with it: `x = 5` is wrong for `y = 5` and right for `5`. Two `=`, an inequality
and a letter that stands in its own value (`x = 3x + 4`) are not read.

Two values in words (`lists.ts`, W120): when an accepted form holds `±`, `8 or -8`, `-8 and 8`,
`8, -8`, `x = 8 or x = -8`, `x=8 and x=-8` and `x = 8 or -8` (a name on one item names both) are
read as `±8` (or `x = ±8`); `x = 8 or y = -8` is not. When an accepted form
is a comma list and none has brackets, `and` is read as a comma (`2, 3, 5 and 7`), order kept;
`or` is not. Coordinate keys are not read this way.

```ts
const q = { type: 'exact', marks: 2 };
const key = { accepted: ['25pi'] };
mark(q, key, { text: '25π' }); // correct, normalised '25*π'
mark(q, key, { text: '25 × pi' }); // correct
mark(q, key, { text: '$\\pi \\times 25$' }); // correct
mark(q, key, { text: '78.5' }); // incorrect
mark(q, { accepted: ['pi/2'] }, { text: '\\frac{\\pi}{2}' }); // correct
mark(q, { accepted: ['2sqrt(3)'] }, { text: '2√3' }); // correct
```

## Other exports

`normaliseExact(text)`, `normaliseUnit(text)`, `parseDecimal(text)`, `roundToSigFigs(value, n)`,
`roundToDecimalPlaces(value, n)`, the zod schemas (`mcqKeySchema`, `numericKeySchema`,
`exactKeySchema`, `mcqAnswerSchema`, `numericAnswerSchema`, `exactAnswerSchema`,
`markingQuestionSchema`, …) and `keySchemaFor(type)` and `answerSchemaFor(type)` to pick one by
question type.
