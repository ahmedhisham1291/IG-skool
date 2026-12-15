# Using the nth term: video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.3 Using the nth term
- **Target length:** about 4 minutes 40 seconds (8 scenes, about 280 seconds, about 680 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Use a position-to-term rule, and find any term of a sequence from its nth term.
  - Find the nth term of a linear sequence from its common difference.
  - Decide whether a number is a term of a sequence.
  - Find the nth term of a decreasing sequence and of a sequence from a pattern.
  - Generate and recognise simple non-linear sequences: n squared, n squared plus one and two n squared.
- **Pronunciation:** "nth" is written "enth" in the narration so that the voice says it as one
  word. The letter n on its own is read "n" (en).

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Terms sit in white boxes with an `ink` hairline;
  `d × n` values in `tile` boxes with a `sky-deep` line; adjustments and answers in `brass-deep`.
- Titles in Jost 56 at (960, 96). Maths in KaTeX, 52 to 64 px. Notes in Inter 36, `muted`.
- Every number on screen is computed from its rule in `scenes.js`: a term box shows
  `d × n + c` for its position, tile counts are counted from the drawn tiles, and square
  arrays have n rows of n dots.
- One brass arc at the very end.

## Scene 1: Hook

**Narration:**
"The school hall in Alexandria is ready for the end of year show. Row one has seven seats. Each
row has four more seats than the row in front. So the rows have seven, eleven, fifteen and
nineteen seats, and so on. How many seats are in row fifty? You could add four, again and again.
That is forty-nine additions. Today we learn a rule that jumps straight to any row."

**On screen:**
1. 0.0 s: title "Seats in the school hall" at (960, 96).
2. "Row one has seven seats": row 1, seven seats as small rounded boxes centred on x = 960 at y = 300, with "7 seats" at x = 1440.
3. "eleven", "fifteen", "nineteen": rows 2, 3 and 4 at y = 380, 460 and 540 with 11, 15 and 19 seats.
4. "How many seats are in row fifty?": "Row 50: ? seats" at (960, 660).
5. "That is forty-nine additions": "+4 +4 +4 … forty-nine times" at (960, 760), `muted`.
6. "Today we learn a rule": "A rule that jumps straight to any row" in `brass-deep` at (960, 880).

**Duration:** 30 s

## Scene 2: From position to term

**Narration:**
"Put the positions in one row, and the terms under them. Position one gives seven. Position two
gives eleven. The terms go up in fours, so try four times the position. Four times one is four,
and seven is three more. Four times two is eight, and eleven is three more. So each term is four
times its position, plus three. This is a position to term rule. With n for the position, we
write it as four n plus three. This is the enth term. For row fifty, four times fifty is two
hundred. Plus three makes two hundred and three seats."

**On screen:**
1. 0.0 s: title; row label "Position" and boxes 1, 2, 3, 4 at y = 300, x = 760 to 1240.
2. "Position one gives seven", "Position two gives eleven": term boxes 7 and 11 at y = 460; "go up in fours": 15 and 19.
3. "Four times one is four": a `tile` box 4 under the 7 with "+3"; "Four times two is eight": 8 under the 11 with "+3".
4. "four times its position, plus three": "term = 4 × position + 3" at (960, 700).
5. "four n plus three": "4n + 3"; "This is the enth term": the words "nth term =" before it.
6. "four times fifty": "4 × 50 + 3"; "two hundred and three seats": "= 203" in `brass-deep` at (960, 860).

**Duration:** 46 s

## Scene 3: Any term from the nth term

**Narration:**
"Now take a different rule, four n minus one. To find any term, put its position in place of n.
For the first term, four times one, minus one, is three. For the second term, four times two,
minus one, is seven. The tenth term is forty, minus one, which is thirty-nine. And the hundredth
term is four hundred, minus one. That is three hundred and ninety-nine. No counting needed."

**On screen:**
1. 0.0 s: title; "nth term = 4n − 1" at (960, 230).
2. Four lines at x = 620 (left), y = 360, 470, 580 and 690: "n = 1: 4 × 1 − 1" then "= 3" at "is three"; "n = 2" then "= 7" at "is seven"; "n = 10" then "= 39" at "thirty-nine"; "n = 100" then "= 399" at "three hundred and ninety-nine".
3. "No counting needed": "No counting needed" at (960, 840), `muted`.

**Duration:** 30 s

## Scene 4: Finding the nth term

**Narration:**
"How do we find the enth term ourselves? Take five, eight, eleven, fourteen. First, find the
common difference. The terms go up by three. So compare the sequence with the three times
table. Three n gives three, six, nine and twelve. Each term is two more than three n. So the
enth term is three n plus two. Check the fourth term. Three times four, plus two, is fourteen.
In short, the adjustment is the first term minus the difference. Five minus three is two."

**On screen:**
1. 0.0 s: title; term boxes 5, 8, 11, 14 at y = 300, x = 720 to 1200.
2. "go up by three": "+3" hops over the boxes.
3. "Three n gives": `tile` boxes 3, 6, 9, 12 at y = 560; "two more than three n": brass arrows up with "+2".
4. "three n plus two": "nth term = 3n + 2" at (960, 720).
5. "Check the fourth term": "3 × 4 + 2 = 14" at (960, 820), with "= 14" at "is fourteen".
6. "Five minus three is two": "adjustment = 5 − 3 = 2" at (960, 900), `brass-deep`.

**Duration:** 36 s

## Scene 5: Is it a term?

**Narration:**
"Is sixty-five a term of three n plus two? Set the rule equal to sixty-five, and solve. Take
away two, and three n is sixty-three. Divide by three, and n is twenty-one. That is a whole
number, so yes. Sixty-five is the twenty-first term. What about ninety? Three n is eighty-eight,
and n is about twenty-nine point three. That is not a whole number. There is no position
twenty-nine point three, so ninety is not a term."

**On screen:**
1. 0.0 s: title; two columns headed "65?" at x = 700 and "90?" at x = 1220, y = 230.
2. Left: "3n + 2 = 65" at "Set the rule equal"; "3n = 63" at "three n is sixty-three"; "n = 21" at "n is twenty-one"; a green "21st term" at "Sixty-five is the twenty-first term".
3. Right: "3n + 2 = 90" at "What about ninety?"; "3n = 88" at "eighty-eight"; "n = 29.33…" at "twenty-nine point three"; a red "not a term" at "so ninety is not a term".
4. A number line at y = 700 from 56 to 95 with the terms of 3n + 2 marked, a ring at 65 and a brass mark at 90 between 89 and 92.

**Duration:** 36 s

## Scene 6: Going down, and patterns

**Narration:**
"Some sequences go down. Take thirty-one, twenty-seven, twenty-three, nineteen. The difference
is negative four. So compare with negative four n, which gives negative four, negative eight and
negative twelve. Each term is thirty-five more. So the enth term is thirty-five minus four n.
Patterns work the same way. Here, pattern n is a row of n white tiles with a border all round.
The border uses eight tiles, then ten, then twelve. The difference is two, so the enth term is
two n plus six. You can see why. There are n tiles on top, n below, and three at each end."

**On screen:**
1. 0.0 s: title "Going down, and patterns"; term boxes 31, 27, 23, 19 at y = 260, x = 660 to 1080.
2. "negative four": "−4" hops; "compare with negative four n": `tile` boxes −4, −8, −12, −16 at y = 380; "thirty-five more": "+35" note at x = 1200.
3. "thirty-five minus four n": "nth term = 35 − 4n" at (1460, 320), left of the corner zone.
4. "Patterns work the same way": the top part fades; patterns 1, 2 and 3 of tiles appear at y = 560 to 660, each tile 40 px, counts "8", "10", "12" under them at "eight tiles", "ten", "twelve".
5. "two n plus six": "nth term = 2n + 6" at (960, 800). "n tiles on top": the top row of pattern 3 rings in `sky-deep`; "three at each end": the end columns ring in `brass-deep`.

**Duration:** 44 s

## Scene 7: Square sequences

**Narration:**
"Not every sequence is linear. The square numbers are one, four, nine and sixteen. Their enth
term is n squared. The differences are three, five and seven. They change, so the sequence is
not linear. Add one to each square, and n squared plus one gives two, five, ten and seventeen.
Two n squared means square first, then double. It gives two, eight, eighteen and thirty-two.
To spot one, compare the terms with the square numbers."

**On screen:**
1. 0.0 s: title "Square sequences"; four square arrays of 1, 4, 9 and 16 dots at x = 700, 880, 1080, 1300, y = 300.
2. "The square numbers are": 1, 4, 9, 16 under them at y = 420 and "n²" at x = 560.
3. "The differences are": "+3", "+5", "+7" between them at y = 480; "They change": "not linear" in `brass-deep`.
4. "n squared plus one gives": row "n² + 1: 2, 5, 10, 17" at y = 600.
5. "Two n squared means": row "2n²: 2, 8, 18, 32" at y = 720.
6. "compare the terms with the square numbers": a hairline box round the square-number row.

**Duration:** 32 s

## Scene 8: Watch out

**Narration:**
"Watch out for three mistakes. First, adding four each time does not make n plus four. The
difference goes in front of n. Second, the adjustment is not the first term. It is the first
term minus the difference. Third, a number is a term only when n is a whole number. So remember.
The enth term takes you from any position straight to its term. Now open the lab, and try it
yourself."

**On screen:**
1. 0.0 s: title "Watch out".
2. Three numbered lines at y = 260, 370 and 480, each at its words: "Add 4 each time → 4n + …, not n + 4", "Adjustment = first term − difference", "A term needs a whole-number n".
3. "The enth term takes you": "Any position → its term, in one step" in Jost 48 at (960, 660) in a hairline box.
4. "try it yourself": the brass arc closes at (960, 860).

**Duration:** 28 s
