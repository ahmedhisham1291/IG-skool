# Fractions and recurring decimals: video script

- **Lesson:** Year 8, Unit 7 Fractions, lesson 7.1 Fractions and recurring decimals
- **Target length:** about 4 minutes 50 seconds (8 scenes, 290 seconds, about 3 700 narrated characters at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Write a fraction as a decimal by dividing the numerator by the denominator.
  - Tell terminating decimals from recurring decimals by watching the remainders.
  - Write recurring decimals in dot notation.
  - Decide from the prime factors of the denominator whether a fraction terminates.
  - Order fractions and decimals, recurring ones included.
  - Turn a recurring decimal with one or two recurring digits into a fraction.
- **Pronunciation:** no notes.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Divisions are written in Jost 72 in `ink`, with the
  answer on top in `skyDeep` and the carried remainders small in `brassDeep`.
- Titles in Jost 500, maths in KaTeX, labels in Inter. Sentence case. Dot notation is KaTeX
  `\dot{}` over the first and last digit of the block.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end closes over
  600 ms.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner
  zones (x < 520 or x > 1400, with y < 200 or y > 780).

## Scene 1: Hook

**Narration:**
"Ziad shares one kilogram of basbousa between three cousins. He divides one by three on a
calculator. The screen fills with threes, and they never stop. Then he tries four cousins. One
divided by four is zero point two five, and it stops. Why does one division stop, while the other
goes on for ever? Today we turn fractions into decimals, and find out."

**On screen:**
1. 0.0 s: two calculator screens, white rounded boxes at (700, 400) and (1220, 400), 440 × 130.
2. "divides one by three": "1 ÷ 3" above the left screen at (700, 290).
3. "fills with threes": "0.3333333333" in the left screen, Jost 50.
4. "tries four cousins": "1 ÷ 4" above the right screen at (1220, 290).
5. "zero point two five": "0.25" in the right screen.
6. "Why does one division stop": the question at (960, 620), Inter 44.
7. "Today we turn fractions": the title "Fractions and recurring decimals" at (960, 140), Jost 60.

**Duration:** 30 s

## Scene 2: A fraction is a division

**Narration:**
"A fraction is a division. Three eighths means three divided by eight. Write three as three point
zero zero zero, and divide. Eight into three goes zero times. So write zero point, and carry the
three. Eight into thirty goes three, remainder six. Eight into sixty goes seven, remainder four.
Eight into forty goes five, remainder zero. The remainder is zero, so the division stops. Three
eighths is zero point three seven five. This is a terminating decimal."

**On screen:**
1. 0.0 s: the heading "A fraction is a division" at (960, 120); the division "8 ) 3" with its
   bracket, the 3 at (740, 520).
2. "three divided by eight": "3/8 = 3 ÷ 8" at (960, 250).
3. "three point zero zero zero": the point and three zeros join the 3.
4. "So write zero point": "0." on top; a small `brassDeep` 3 carried in front of the first zero.
5. "Eight into thirty", "Eight into sixty", "Eight into forty": each line of the list at x = 1180
   starts with its words; the digit of the answer (3, 7, 5) appears on top at "goes three", "goes
   seven", "goes five", and the remainder is carried at "remainder six", "remainder four".
6. "the division stops": "remainder 0: it stops" in `success` at (900, 690).
7. "Three eighths is" and "zero point three seven five": "3/8 = 0.375" at (960, 820), in two parts.
8. "terminating decimal": the words "terminating decimal" in `success` at (960, 910).

**Duration:** 40 s

## Scene 3: When the division never ends

**Narration:**
"Now try five elevenths. Eleven into fifty goes four, remainder six. Eleven into sixty goes five,
remainder five. But we have seen remainder five before! So the same steps happen again. Four,
five, four, five, for ever. Five elevenths is zero point four five four five, and so on. This is a
recurring decimal. When we divide by eleven, the remainder can only be zero to ten. So sooner or
later, it stops, or it repeats."

**On screen:**
1. 0.0 s: the heading "When the division never ends" at (960, 120); the division "11 ) 5.0000"
   with its bracket and "0." on top, the carried 5 in front of the first zero.
2. "Eleven into fifty", "Eleven into sixty": the lines "50 ÷ 11 = 4 r 6" and "60 ÷ 11 = 5 r 5"
   at x = 1180, each part at its words; the digits 4 and 5 on top at "goes four", "goes five", the
   remainders 6 and 5 carried at "remainder six", "remainder five".
3. "remainder five before": `brass` rings round both carried 5s.
4. "Four, five, four, five": the next digits 4 and 5 and their remainders appear.
5. "Five elevenths is", "zero point four five four five": "5/11 = 0.454545…" at (960, 660), in
   two parts.
6. "recurring decimal": the words in `brassDeep` at (960, 760).
7. "only be zero to ten": "remainders when dividing by 11: 0 to 10" at (960, 880).

**Duration:** 38 s

## Scene 4: Dot notation

**Narration:**
"We write a recurring decimal with dot notation. Put a dot over the first and the last digit of
the block that repeats. Zero point seven seven seven, and so on, is zero point seven, with a dot
over the seven. Zero point four five four five has dots over the four and the five. One sixth is
zero point one six six six. Only the six repeats, so only the six gets a dot. Be careful! A dot in
the wrong place makes a different number."

**On screen:**
1. 0.0 s: the heading "Dot notation" at (960, 120).
2. "Put a dot over the first": "dots on the first and last digit of the block" at (960, 210).
3. Three rows at y = 350, 480 and 610: the long decimal on the left (right edge at x = 900),
   "=" at 960, the dot form on the left edge at x = 1020. Each long form when it is said, and each
   dot form at "with a dot over the seven", "dots over the four and the five", "only the six gets
   a dot".
4. "A dot in the wrong place": a warning in `danger` at (960, 740): 0.4 with a dot on the 5
   only is 0.4555…, not 0.4545….

**Duration:** 34 s

## Scene 5: Which fractions terminate?

**Narration:**
"Can you tell without dividing? Yes! First, simplify the fraction. Then write the denominator in
prime factors. If the only primes are two and five, the decimal terminates. Any other prime, and
it recurs. Seven fortieths. Forty is two times two times two times five. Only twos and fives, so
it terminates. Five twelfths. Twelve is two times two times three. That three means it recurs.
Why twos and fives? Because ten is two times five."

**On screen:**
1. 0.0 s: the heading "Will it terminate?" at (960, 120).
2. "simplify the fraction", "write the denominator", "If the only primes": three numbered steps
   in a list at x = 560, y = 240, 306 and 372.
3. "Seven fortieths", "Forty is", "two times two times two times five": "7/40" and
   "40 = 2 × 2 × 2 × 5" on a row at y = 500; at "so it terminates" the word "terminates" in
   `success` at x = 1300.
4. "Five twelfths", "Twelve is", "two times two times three": the same for 5/12 at y = 630; at
   "That three means" a `danger` ring round the 3 and the word "recurs".
5. "Because ten is": "10 = 2 × 5" at (960, 770).

**Duration:** 36 s

## Scene 6: Ordering

**Narration:**
"Let's put four numbers in order. Write each one to four decimal places. Zero point six recurring
is zero point six six six six. Zero point six six is zero point six six zero zero. Five eighths is
zero point six two five zero. Zero point six five recurring is zero point six five six five. Now
compare from the left. In the hundredths, the two is smallest. So five eighths comes first. Next
comes zero point six five recurring. Then zero point six six. And zero point six recurring is the
largest."

**On screen:**
1. 0.0 s: the heading "Put them in order" at (960, 120); the four numbers 0.6 recurring, 0.66,
   5/8 and 0.65 recurring (in dot notation) at y = 260, x = 660, 860, 1060 and 1260.
2. Each four-place form under its number at y = 360 as it is said.
3. "compare from the left": a number line from 0.62 to 0.67 at y = 600, x = 560 to 1360, with a
   point at the true place of each number.
4. "the two is smallest": a `brass` ring round the 2 of 0.6250.
5. The order "5/8 < 0.65 recurring < 0.66 < 0.6 recurring" (in dot notation) at (960, 820), each
   part when it is said.

**Duration:** 38 s

## Scene 7: Back to a fraction

**Narration:**
"Every recurring decimal is a fraction. Let x be zero point five recurring. Multiply by ten. Ten x
is five point five five five. Now subtract x. The recurring parts cancel, so nine x equals five.
So x is five ninths. When two digits recur, multiply by one hundred. Let x be zero point one
eight recurring. One hundred x is eighteen point one eight one eight. Subtract x again, and
ninety-nine x equals eighteen. So x is eighteen over ninety-nine. That simplifies to two
elevenths."

**On screen:**
1. 0.0 s: the heading "From a recurring decimal to a fraction" at (960, 120); the labels "one
   digit: times 10" at (760, 220) and "two digits: times 100" at (1240, 220).
2. Left column, x = 560: "x = 0.555…", "10x = 5.555…", a line, "9x = 5", "x = 5/9", each when said; "10x = 5.555…" is drawn above "x = 0.555…" (y 320 and 410) so the line under them reads 10x − x.
3. Right column, x = 1030: "x = 0.181818…", "100x = 18.181818…", a line, "99x = 18",
   "x = 18/99 = 2/11", each when said; "100x = …" above "x = …", as on the left.

**Duration:** 42 s

## Scene 8: Summary and your turn

**Narration:**
"Let's sum up. A fraction is a division. If the remainder reaches zero, the decimal terminates.
If a remainder comes back, it recurs. Use dots over the first and last digits of the block. Only
twos and fives in the denominator, and it terminates. To order numbers, write them to the same
number of places. And to turn a recurring decimal into a fraction: multiply, subtract, and
simplify. Your turn: write zero point four recurring as a fraction. Then check it in the quiz."

**On screen:**
1. 0.0 s: the heading "Summary" at (960, 120).
2. A list down the left at x = 560, one line as each is said.
3. "Your turn": a `brass`-bordered card at (900, 880): "Your turn: write 0.4 recurring (with a
   dot) as a fraction."
4. "check it in the quiz": a thin `brass` arc closes once (600 ms) at (1360, 880). The answer is
   not shown (4/9; the same question is in the quiz, `p11-four-recurring-fraction`).

**Duration:** 32 s

## Timing check

| Scene | Seconds |
| ----- | ------- |
| 1     | 30      |
| 2     | 40      |
| 3     | 38      |
| 4     | 34      |
| 5     | 36      |
| 6     | 38      |
| 7     | 42      |
| 8     | 32      |
| Total | 290     |
