# Indices: video script

- **Lesson:** Year 8, Unit 1 Integers, lesson 1.4 Indices
- **Target length:** just under 5 minutes (8 scenes, 294 seconds, about 710 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Use index notation: name the base and the index, and work out positive powers (8Ni.05).
  - Multiply and divide powers of the same base by adding and subtracting indices (8Ni.05).
  - Explain why any non-zero number to the power zero is one (8Ni.05).
  - Work out powers of negative numbers and say when the answer is negative (8Ni.05, 8Ni.06).
  - Reason about "always, sometimes or never true" and spot common mistakes (Thinking and Working Mathematically: convincing, critiquing).

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Text and lines `ink`. Factor blocks are 96 × 96 rounded
  squares (radius 20), `surface` fill, 3 px stroke. The first group is stroked `ink`, a second group
  `sky-deep`, blocks that are left over after cancelling `brass`, cancelled blocks `danger`.
- Titles in Jost 500, body and maths labels in Inter. Maths is set as on paper: italic letters,
  raised indices at 60% size.
- Motion 260 ms ease-out for moves, 180 ms for fades. Nothing loops. One brass arc at the very end
  closes over 600 ms.
- Grid: x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"Here is a question. On the first day of Eid, you send a greeting to three friends. Each of them
sends it on to three more people, and each of those sends it to three more. After ten rounds, how
many people get the message in that last round? You could write three times three times three...
ten times. That is long, and easy to get wrong. Today we learn a short way to write it, and three
simple laws that make big calculations quick."

**On screen:**
1. 0.0 s: a small `ink` dot at (960, 160) labelled "you".
2. 1.5 s: three lines grow down to three dots at y = 340, spaced 300 px apart, centred on x = 960.
3. 4.0 s: each of those dots grows three lines to nine dots at y = 520 (spacing 100 px).
4. 7.0 s: a faint row of 27 dots appears at y = 700, then the tree fades to 20% opacity.
5. 10.0 s: the text "3 × 3 × 3 × 3 × 3 × 3 × 3 × 3 × 3 × 3" types itself across y = 860 in Inter
   48 px, one factor every 0.3 s.
6. 17.0 s: the long line shrinks into the power "3¹⁰" at (960, 860), Jost 96 px. A `brass`
   circle (stroke 3 px) draws around the index 10.
7. 22.0 s: the caption "Indices" appears at the top left (120, 100), Jost 64 px.

**Duration:** 35 seconds

## Scene 2: The idea of a power

**Narration:**
"A power has two parts. The big number at the bottom is the base. It is the number we multiply.
The small raised number is the index. It counts how many times the base is a factor. So three to
the power four means three times three times three times three. Work it out: nine, twenty-seven,
eighty-one. And a number on its own, like five, is just five to the power one."

**On screen:**
1. 0.0 s: "3⁴" at (960, 360), Jost 200 px, `ink`.
2. 2.0 s: a `sky-deep` leader line from the 3 to the left, label "base" at (560, 360).
3. 4.5 s: a `brass` circle round the 4, leader line to the right, label "index" at (1360, 250)
   in `brass-deep`.
4. 7.0 s: four `ink` blocks, each with "3", slide in at y = 640, centred, 40 px gaps, with "×" between.
5. 10.5 s: under the blocks, running totals appear one by one under each block: "3", "9", "27",
   "81", Inter 40 px `text-muted`.
6. 14.5 s: "= 81" appears at the right end of the row, Jost 72 px.
7. 17.5 s: everything fades; "5 = 5¹" appears at (960, 540) with the 1 in `brass-deep`.

**Duration:** 30 seconds

## Scene 3: Multiplying, add the indices

**Narration:**
"Now multiply two powers with the same base: a cubed times a squared. Write each one out. A cubed
is three a's. A squared is two a's. Push the rows together, and count. Five a's. So a cubed times
a squared is a to the power five. We did not need to multiply anything. We just added the indices:
three plus two is five. That is the first law: when you multiply powers of the same base, add the
indices."

**On screen:**
1. 0.0 s: "a³ × a²" at (960, 200), Jost 96 px.
2. 3.0 s: three `ink` blocks labelled *a* appear at y = 480 starting x = 420; two `sky-deep`
   blocks at x = 1220 and 1340, with "×" at (1060, 480).
3. 7.0 s: the "×" fades out and the two `sky-deep` blocks slide left to close the gap (260 ms),
   forming one row of five blocks centred on x = 960.
4. 9.0 s: numbers 1 to 5 pop above the blocks, one every 0.3 s, Inter 32 px `text-muted`.
5. 11.0 s: a `brass` bracket draws under the row; label "3 + 2 = 5 factors".
6. 13.5 s: "= a⁵" is added to the top line.
7. 18.0 s: the law appears in a hairline box at (960, 860): "aᵐ × aⁿ = aᵐ⁺ⁿ", Jost 72 px.

**Duration:** 33 seconds

## Scene 4: Dividing, subtract the indices

**Narration:**
"Dividing works the other way. Take a to the five, divided by a squared. Write it as a fraction:
five a's on top, two a's underneath. Every a on the bottom cancels one a on the top. Two pairs
cancel, and three a's are left. That is a cubed. Five take away two is three. The second law:
when you divide powers of the same base, subtract the indices."

**On screen:**
1. 0.0 s: "a⁵ ÷ a²" at (960, 160).
2. 3.0 s: five `ink` blocks at y = 400, centred; a 3 px `ink` fraction bar at y = 480 from
   x = 560 to 1360; two `ink` blocks at y = 560 under the first two top blocks.
3. 8.0 s: the first bottom block and the first top block turn `danger` and a diagonal line
   strikes each (180 ms); then the second pair does the same.
4. 12.0 s: the struck blocks fade to 30%; the three remaining top blocks turn `brass` and slide
   down to y = 720, centred.
5. 14.5 s: "= a³" is added to the top line; caption "5 − 2 = 3" at (960, 840).
6. 17.0 s: the law in a hairline box at (960, 960): "aᵐ ÷ aⁿ = aᵐ⁻ⁿ".

**Duration:** 29 seconds

## Scene 5: Worked examples

**Narration:**
"Let's try some. First: five to the power six times five to the power three. Same base, so add:
six plus three is nine. The answer is five to the power nine. Second: four y cubed times five y to
the power six. Multiply the numbers at the front: four times five is twenty. Then add the indices
of y: three plus six is nine. Twenty y to the power nine. Third, from a bakery in Tanta. A carton
holds four to the power three kahk biscuits. The bakery bakes four to the power seven biscuits for
Eid. How many cartons? Divide: four to the seven, divided by four cubed, is four to the power four.
That is two hundred and fifty-six cartons."

**On screen:**
1. 0.0 s: a hairline card at the left half (480, 540), 760 × 720, title "Example 1".
   "5⁶ × 5³" writes in, then "= 5⁶⁺³" with the indices in `sky-deep`, then "= 5⁹".
2. 10.0 s: the card slides left out of view; "Example 2" card slides in.
   "4y³ × 5y⁶". The 4 and 5 glow `brass` and move together to show "4 × 5 = 20"; then the
   indices move together to show "3 + 6 = 9"; the result "20y⁹" appears, Jost 96 px.
3. 22.0 s: "Example 3" card. A simple line drawing of a carton (`ink` hairlines) at (1400, 500)
   labelled "4³ kahk". The calculation types in: "4⁷ ÷ 4³ = 4⁷⁻³ = 4⁴".
4. 34.0 s: "4⁴ = 4 × 4 × 4 × 4 = 256" with running totals 16, 64, 256; "256 cartons" in Jost
   72 px.

**Duration:** 51 seconds

## Scene 6: The zero index and negative bases

**Narration:**
"What about the power zero? Divide five cubed by five cubed. Any number divided by itself is one.
But the law says three minus three, which is five to the power zero. Both are the same sum, so
five to the zero must be one. A pattern agrees: two to the four is sixteen, then eight, four, two,
and dividing by two once more gives one. Any number except zero, to the power zero, is one.
Negative bases need care. Minus two squared, in brackets, is four. Minus two cubed is minus eight.
An even index gives a positive answer, and an odd index gives a negative one."

**On screen:**
1. 0.0 s: "5³ ÷ 5³" at (960, 200). Two arrows branch down. Left branch at (560, 420): "= 1",
   label "a number ÷ itself". Right branch at (1360, 420): "= 5³⁻³ = 5⁰".
2. 9.0 s: the two results slide together to "5⁰ = 1" at (960, 560), inside a `brass` rounded box.
3. 13.0 s: the screen clears; a list builds down the centre: "2⁴ = 16", "2³ = 8", "2² = 4",
   "2¹ = 2", "2⁰ = 1", one row every 1 s, with a `sky-deep` curved arrow "÷ 2" on the right of each
   step. The last row gets a `brass` underline.
4. 22.0 s: clear; four rows: "(−2)¹ = −2", "(−2)² = 4", "(−2)³ = −8", "(−2)⁴ = 16". Negative
   values in `danger`, positive values in `success`. Labels "odd" and "even" fade in on the right.

**Duration:** 45 seconds

## Scene 7: A common mistake

**Narration:**
"Here is a mistake lots of people make. Omar writes three to the four, times three squared, equals
nine to the power six. He multiplied the bases. But the base never changes: the answer is three to
the power six. Count the factors and you can see it: four threes and two more threes make six
threes. And remember, the laws only work when the bases are the same. Two cubed times five squared
is not ten to the power five. It is eight times twenty-five, which is two hundred."

**On screen:**
1. 0.0 s: a hairline card with the label "Omar's working" and "3⁴ × 3² = 9⁶" in Jost 96 px.
2. 4.0 s: the "9" is circled in `danger`, and a small `danger` cross appears beside the line.
3. 7.0 s: below, the correct line writes in: "3⁴ × 3² = 3⁶", the 3 base in `success`.
4. 10.0 s: six `ink` blocks with "3" (four, then two in `sky-deep`) appear below, joined.
5. 16.0 s: clear; "2³ × 5² ≠ 10⁵" with the "≠" in `danger`; then "= 8 × 25 = 200".

**Duration:** 37 seconds

## Scene 8: Recap and your turn

**Narration:**
"Let's recap. A power is a base and an index. To multiply powers of the same base, add the
indices. To divide, subtract them. Any number except zero, to the power zero, is one. And a
negative base with an odd index gives a negative answer. Now your turn. Pause the video and
simplify this: two x to the five, times three x squared, all divided by x to the four. When you
have an answer, open the quiz and check it."

**On screen:**
1. 0.0 s: a hairline list down the left at x = 200, one line every 2.5 s:
   "aⁿ: base a, index n", "aᵐ × aⁿ = aᵐ⁺ⁿ", "aᵐ ÷ aⁿ = aᵐ⁻ⁿ", "a⁰ = 1 (a ≠ 0)",
   "(−a) odd index: negative".
2. 15.0 s: the list fades to 30%; a `brass`-bordered card at (960, 540) shows
   "Your turn: (2x⁵ × 3x²) ÷ x⁴", Jost 80 px.
3. 21.0 s: a small pause icon in `text-muted` at the top right; a thin `brass` arc around it
   closes once over 600 ms, with a dot at its end.
4. The answer is not shown (it is 6x³; the quiz covers the same skill).

**Duration:** 34 seconds

## Timing check

| Scene | Seconds |
| ----- | ------- |
| 1     | 35      |
| 2     | 30      |
| 3     | 33      |
| 4     | 29      |
| 5     | 51      |
| 6     | 45      |
| 7     | 37      |
| 8     | 34      |
| Total | 294     |

Total about 4 minutes 54 seconds, inside the 3 to 5 minute target.
