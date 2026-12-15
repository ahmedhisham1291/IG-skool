# Using the nth term: part 1, video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.3 Using the nth term: part 1
- **Target length:** about 4 minutes 30 seconds (8 scenes, about 3 700 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a
  minute
- **Learning objectives:**
  - Write a position-to-term rule as an nth term expression, such as 4n − 3.
  - Use an nth term to find any term, including nth terms with fractions and decimals.
  - Find the nth term of a linear sequence from a table: the difference times n, then adjust.
  - Find the nth term of a sequence that goes down: the number in front of n is negative.
  - Decide whether a number is a term: its position must be a positive whole number.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook in the
  first ten seconds: Zeina's ticket for the school trip bus to Alexandria says seat 38; the left
  window seats are 1, 5, 9, 13, …; is she by the window? Answered in scene 7 (no: 38 is not a
  term of 4n − 3 or of 4n, but Fares's seat 37 is the left window seat of row 10). Running gag:
  Fares writes every list out by hand and is still writing when the bus arrives. Fares makes the
  classic mistakes: n + 6 for "add 6", and 3n + 37 for a sequence that goes down (a bus that gets
  emptier as people get on). Every number and method is exact.
- **Characters (all invented):** Zeina and her classmate Fares.
- **Pronunciation:** none needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Terms sit in `surface` boxes with an `ink` border;
  tables have a row of positions n and a row of terms. Comparison rows (6n, −3n) are `skyDeep`;
  the adjustment is `brassDeep`.
- Titles and numbers in Jost, words in Inter, maths in KaTeX. Sentence case.
- Nothing small in the four corner zones of section 9 of the content brief.
- Every step that goes with words appears when they are said (`s.said`). x and y are centres in
  canvas pixels.

## Scene 1: Hook

**Narration:**
"Zeina's ticket for the school trip to Alexandria says seat thirty-eight. On this bus, the window seats on the left are one, five, nine, thirteen, and so on. So is Zeina sitting by the window or not? Her classmate Fares starts writing the whole list on his hand, but Zeina answers before the bus even leaves."

**On screen:**
1. 0.0 s: title "Using the nth term" at (960, 130); a ticket card "School trip: Alexandria" at (960, 300).
2. "says seat thirty-eight": "Seat 38" on the ticket in `brassDeep`.
3. "window seats on the left": boxes 1, 5, 9, 13, … at y = 520, x = 660 to 1260.
4. "by the window or not": a large "?" at (960, 660).
5. "Fares starts writing": "Fares: 1, 5, 9, 13, 17, 21, …" at (720, 760), `muted`.
6. "Zeina answers before": "Zeina: no list needed" at (1260, 760).

**Duration:** 25 s

## Scene 2: The nth term

**Narration:**
"With four seats in a row, the left window seats are seat one in row one and seat five in row two. The position-to-term rule says the term equals four times the position number, minus three. Replace the words position number with the letter n, and you get the nth term, four n minus three. Four times n is written as four n, and to find any term, you substitute its position for n. The first term is four times one minus three, which is one. The tenth term is four times ten minus three, which is thirty-seven."

**On screen:**
1. 0.0 s: title "The nth term" at (960, 130).
2. "With four seats in a row": four seat boxes for row 1 (1, 2, 3, 4) and row 2 (5, 6, 7, 8) at x = 660 to 1260, y = 250 and 340; the left window seats 1 and 5 in `brassDeep`.
3. "position-to-term rule": "term = 4 × position number − 3" at (960, 480).
4. "Replace the words": "nth term = 4n − 3" at (960, 570), brass underline.
5. "with no times sign": "4 × n is written 4n" at (960, 650), `muted`.
6. "The first term": "n = 1: 4 × 1 − 3 = 1" at (960, 760); "The tenth term": "n = 10: 4 × 10 − 3 = 37" at (960, 850).

**Duration:** 44 s

## Scene 3: Finding the nth term

**Narration:**
"Now go the other way: find the nth term of five, eleven, seventeen, twenty-three. Put the positions and the terms in a table. The terms go up by six each time, so add a row for six n: six, twelve, eighteen, twenty-four. Every term is one less than six n, so the nth term is six n minus one. Fares had a quicker idea and wrote n plus six, because you add six each time. His rule gives seven, eight, nine, so Zeina gives him a long look: the difference goes in front of n."

**On screen:**
1. 0.0 s: title "Finding the nth term" at (960, 130); a table with "Position n" 1 to 4 at y = 260.
2. "the terms in the row below": "Term" 5, 11, 17, 23 at y = 360; "+6" hops above at "go up by six".
3. "add a row for six n": "6n" 6, 12, 18, 24 at y = 460 in `skyDeep`.
4. "one less than six n": "−1" under each column in `brassDeep`; "nth term = 6n − 1" at (960, 600).
5. "wrote n plus six": "Fares: n + 6 → 7, 8, 9, …" at (960, 810) in `danger`, struck through at "long look"; "The difference goes in front of n: 6n" at (960, 890) in `success`.

**Duration:** 46 s

## Scene 4: Fractions and decimals

**Narration:**
"An nth term can have fractions in it: one half n plus three gives three and a half, four, four and a half, and so on. Now find the nth term of one point nine, two point three, two point seven, three point one. The difference is zero point four, so compare each term with zero point four n. Every term is one point five more than zero point four n. So the nth term is zero point four n plus one point five."

**On screen:**
1. 0.0 s: title "Fractions and decimals" at (960, 130).
2. "For one half n plus three": "nth term $\tfrac12 n + 3$" at (960, 240); boxes 3½, 4, 4½, … at y = 340, each when said.
3. "Now find the nth term": table "Term" 1.9, 2.3, 2.7, 3.1 at y = 520 with positions above at y = 450.
4. "compare each term with zero point four n": "0.4n" 0.4, 0.8, 1.2, 1.6 at y = 620 in `skyDeep`.
5. "one point five more": "+1.5" under each column in `brassDeep`; "nth term = 0.4n + 1.5" at (960, 820).

**Duration:** 38 s

## Scene 5: Sequences that go down

**Narration:**
"At the first stop the bus has forty free seats, then thirty-seven, thirty-four and thirty-one, as three friends get on at each stop. The terms go down by three, so compare them with negative three n. That gives negative three, negative six, negative nine, and every term is forty-three more. The nth term is forty-three minus three n. Fares wrote three n plus thirty-seven, which gives forty, forty-three, forty-six: a bus that gets emptier as people get on! When the terms go down, the number in front of n must be negative."

**On screen:**
1. 0.0 s: title "Sequences that go down" at (960, 130); table "Stop n" 1 to 4 at y = 260.
2. "forty free seats": "Free seats" 40, 37, 34, 31 at y = 360; "−3" hops at "three more friends".
3. "compare them with negative three n": "−3n" −3, −6, −9, −12 at y = 460 in `skyDeep`.
4. "forty-three more": "+43" under each column in `brassDeep`; "nth term = 43 − 3n" at (960, 600).
5. "Fares wrote": "Fares: 3n + 37 → 40, 43, 46" at (960, 770) in `danger`; struck through at "gets emptier".
6. "must be negative": "Going down: negative number in front of n" at (960, 840) in `success`.

**Duration:** 42 s

## Scene 6: Is it a term?

**Narration:**
"Is thirty-eight a term of four n minus three? Fares writes out terms until he reaches it or passes it, which takes ages. Zeina makes an equation instead: four n minus three equals thirty-eight. Adding three gives four n equals forty-one, so n is ten point two five. A position must be a positive whole number, like one, two or three, and no bus has a row ten point two five. So thirty-eight is not a term, and seat thirty-eight is not a left window seat."

**On screen:**
1. 0.0 s: title "Is it a term?" at (960, 130).
2. "Fares writes out terms": a long list "1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, …" at (960, 260) in `muted`.
3. "Zeina makes an equation": "4n − 3 = 38" at (960, 400); "adds three": "4n = 41"; "ten point two five": "n = 10.25" at y = 480 and 560.
4. "positive whole number": "Positions: 1, 2, 3, 4, …" at (960, 680) in `success`.
5. "not a term": "38 is not a term" at (960, 820) in `danger`, with a ring around 10.25.

**Duration:** 40 s

## Scene 7: Back to the bus

**Narration:**
"The window seats on the right are four, eight, twelve and so on, so their nth term is four n. Four n equals thirty-eight gives n equals nine point five, so that is not a window seat either, and Zeina is in an aisle seat. Then she looks at the ticket of Fares: seat thirty-seven. Four n minus three equals thirty-seven gives four n equals forty, so n is ten, a positive whole number. Seat thirty-seven is the left window seat in row ten! Fares, still busy with his list, happily swaps seats with Zeina, and finishes it just as the bus reaches Alexandria."

**On screen:**
1. 0.0 s: title "Back to the bus" at (960, 130); "Left window: 4n − 3" at (600, 250); "Right window: 4n" at (1320, 250).
2. "Four n equals thirty-eight": "4n = 38, n = 9.5" at (1320, 340); "Seat 38: aisle" at (960, 440).
3. "the ticket of Fares": "Fares: seat 37" at (960, 520).
4. "gives four n equals forty": "4n − 3 = 37, 4n = 40, n = 10" at (960, 630), the 10 in `success`.
5. "left window seat in row ten": a row of four seats 37, 38, 39, 40 at y = 760, seat 37 ringed.
6. "happily swaps": "Zeina: window seat" at (960, 880).

**Duration:** 44 s

## Scene 8: Recap and your turn

**Narration:**
"To recap, substitute the position for n to find any term. To find the nth term, put the difference in front of n, then adjust. A number is a term only when n comes out as a positive whole number. Here is your challenge, so pause the video and try it. Find the nth term of one, seven, thirteen, nineteen, and say whether one hundred and fifteen is a term. The difference is six, and six n minus five fits every term. Six n minus five equals one hundred and fifteen gives six n equals one hundred and twenty, so n is twenty. Yes, it is the twentieth term, with no list needed."

**On screen:**
1. Three recap rows at x = 240, y = 230, 340, 450, each with a brass dot, each when said.
2. "Here is your challenge": the rows fade; a card at (960, 330) with the challenge; "pause the video": a brass arc closes at (1560, 260).
3. "The difference is six": "nth term = 6n − 5" at (960, 560).
4. "gives six n equals": "6n − 5 = 115, 6n = 120, n = 20" at (960, 680).
5. "it is the twentieth term": "115 is the 20th term" at (960, 820) in `success` with a tick.

**Duration:** 46 s

---

**Total:** 25 + 44 + 46 + 38 + 42 + 40 + 44 + 46 = 325 s planned; the voice reads faster than the
plan (about 4 minutes 30 seconds expected).
