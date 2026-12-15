# Using the nth term: part 2, video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.3 Using the nth term: part 2
- **Target length:** about 4 minutes 30 seconds (8 scenes, about 3 700 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a
  minute
- **Learning objectives:**
  - Find the first and second differences of a sequence.
  - Know that a sequence whose second differences are all the same is a quadratic sequence, with
    n² as the highest power in its nth term.
  - Use the nth terms n² + c, n³ and n divided by a number.
  - Find an nth term of the form n² + c by comparing with the square numbers.
  - Decide whether a sequence is linear, quadratic or neither, and whether a number is a term of
    n² + c.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook in the
  first ten seconds: Salma tiles a mosaic for the school art wall; pattern n is an n by n square
  with two extra tiles at each corner; she has 233 tiles; can one pattern use all of them? Answered
  in scene 7 (pattern 15, because 15² + 8 = 233). Running gag: her brother Youssef builds every
  pattern tile by tile and is still on pattern 6. Youssef makes the classic mistake of adding the
  first term to n² (n² + 9 for 9, 12, 17, …), which gives 10 first. Every number and method is
  exact.
- **Characters (all invented):** Salma and her younger brother Youssef.
- **Pronunciation:** none needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Terms sit in `surface` boxes with an `ink` border;
  first differences are `skyDeep` under the terms, second differences `brassDeep` under them.
- Titles and numbers in Jost, words in Inter, maths in KaTeX. Sentence case.
- Nothing small in the four corner zones of section 9 of the content brief.
- Every step that goes with words appears when they are said (`s.said`). x and y are centres in
  canvas pixels.

## Scene 1: Hook

**Narration:**
"Salma is making a tile mosaic for the school art wall in Giza. Pattern one is a single tile with two extra tiles at each corner, and pattern two is a two by two square with the same corners. She has exactly two hundred and thirty-three tiles, and she wants one pattern that uses every one of them. Her brother Youssef says the only way to find out is to build them all."

**On screen:**
1. 0.0 s: title "Using the nth term: part 2" at (960, 130).
2. "Pattern one is a single tile": pattern 1 drawn as tiles at (640, 420); "Pattern two": pattern 2 at (960, 420); pattern 3 at (1300, 420).
3. "two hundred and thirty-three tiles": "Salma: 233 tiles" at (960, 700) in `brassDeep`.
4. "build them all": "Youssef: building…" at (960, 820), `muted`.

**Duration:** 28 s

## Scene 2: Second differences

**Narration:**
"Count the tiles: nine, twelve, seventeen, twenty-four, thirty-three. The differences between the terms, called the first differences, are three, five, seven and nine, so the sequence is not linear. Now find the differences between the first differences: two, two and two. These are the second differences, and here they are all the same. A sequence whose second differences are all the same is called a quadratic sequence. Its nth term has n squared as the highest power of n."

**On screen:**
1. 0.0 s: title "Second differences" at (960, 130); boxes 9, 12, 17, 24, 33 at y = 300, each when said.
2. "called the first differences": +3, +5, +7, +9 at y = 420 in `skyDeep`, with the label "First differences".
3. "second differences": +2, +2, +2 at y = 540 in `brassDeep`, with the label "Second differences".
4. "called a quadratic sequence": "Second differences all the same: quadratic sequence" at (960, 700), brass underline.
5. "highest power": "nth term has n² (and no higher power)" at (960, 800).

**Duration:** 40 s

## Scene 3: Finding n squared plus a number

**Narration:**
"To find the nth term, compare the terms with the square numbers, one, four, nine, sixteen and twenty-five. Every term is eight more than the square number under it. So the nth term is n squared plus eight, which matches the picture: an n by n square, plus eight corner tiles. Youssef tried n squared plus nine, because the first term is nine. His rule gives ten, thirteen, eighteen, so every one of his patterns has a tile left over in his hand."

**On screen:**
1. 0.0 s: title "Finding the nth term" at (960, 130); table "Position n" 1 to 5 at y = 260; "Term" 9, 12, 17, 24, 33 at y = 350.
2. "compare the terms with the square numbers": row "n²" 1, 4, 9, 16, 25 at y = 440 in `skyDeep`.
3. "eight more": +8 under each column at y = 530 in `brassDeep`.
4. "n squared plus eight": "nth term = n² + 8" at (960, 640).
5. "Youssef tried": "Youssef: n² + 9 → 10, 13, 18, …" at (960, 770) in `danger`, struck through at "left over".

**Duration:** 36 s

## Scene 4: Other nth terms

**Narration:**
"Other nth terms work the same way: substitute the position for n. For n cubed, the terms are one, eight, twenty-seven, sixty-four, which are the cube numbers. For n squared minus three, they are negative two, one, six, thirteen. An nth term can also divide by a number, like n divided by five. Its terms are one fifth, two fifths, three fifths and so on. Its twelfth term is twelve fifths, which you can also write as the mixed number two and two fifths."

**On screen:**
1. 0.0 s: title "Other nth terms" at (960, 130).
2. "For n cubed": "n³" at (400, 270); boxes 1, 8, 27, 64 at y = 270, each when said.
3. "n squared minus three": "n² − 3" at (400, 420); boxes −2, 1, 6, 13 at y = 420.
4. "divide by a number": "n/5" at (400, 570); boxes 1/5, 2/5, 3/5, … at y = 570.
5. "Its twelfth term": "12th term: 12/5 = 2 2/5" at (960, 740).

**Duration:** 38 s

## Scene 5: Linear, quadratic or neither?

**Narration:**
"To sort a sequence, look at its differences. In seven, ten, thirteen, sixteen, the first differences are all three, so it is linear. In two, six, twelve, twenty, the first differences are four, six and eight, and the second differences are all two, so it is quadratic. In three, six, twelve, twenty-four, the terms double each time. The first differences are three, six and twelve, and the second differences are three and six, so it is neither."

**On screen:**
1. 0.0 s: title "Linear, quadratic or neither?" at (960, 130).
2. "In seven, ten": terms at y = 260; differences +3, +3, +3; label "Linear" at (1600, 260) in `success`.
3. "In two, six": terms at y = 470; first differences +4, +6, +8; second differences +2, +2; label "Quadratic" at (1600, 470) in `skyDeep`.
4. "In three, six, twelve": terms at y = 720; first differences +3, +6, +12; second differences +3, +6; label "Neither" at (1600, 720) in `danger`.

**Duration:** 40 s

## Scene 6: Is it a term?

**Narration:**
"Is one hundred and eight a term of n squared plus eight? Make an equation: n squared plus eight equals one hundred and eight, so n squared equals one hundred. The square root of one hundred is ten, a positive whole number, so yes, it is the tenth term. Now try sixty: n squared equals fifty-two, and the square root of fifty-two is about seven point two. That is not a whole number, so sixty is not a term. It falls between fifty-seven and seventy-two, the seventh and eighth terms."

**On screen:**
1. 0.0 s: title "Is it a term?" at (960, 130); "nth term n² + 8" at (960, 220), `muted`.
2. "Make an equation": "n² + 8 = 108" at (600, 340); "n² = 100" at (600, 420); "n = 10" at (600, 500) in `success`; "108 is the 10th term" at (600, 600).
3. "Now try sixty": "n² + 8 = 60" at (1320, 340); "n² = 52" at (1320, 420); "n ≈ 7.2" at (1320, 500) in `danger`; "60 is not a term" at (1320, 600).
4. "It falls between": a number line from 50 to 80 at y = 760 with 57 and 72 marked and 60 between them.

**Duration:** 40 s

## Scene 7: Back to the mosaic

**Narration:**
"Back to the mosaic and Salma's two hundred and thirty-three tiles. She solves n squared plus eight equals two hundred and thirty-three, so n squared equals two hundred and twenty-five. The square root of two hundred and twenty-five is fifteen, a positive whole number. So pattern fifteen uses every single tile, with none left over. Youssef, meanwhile, is still building pattern six, and has already used forty-four tiles."

**On screen:**
1. 0.0 s: title "Back to the mosaic" at (960, 130).
2. "She solves": "n² + 8 = 233" at (960, 280); "n² = 225" at (960, 370); "n = 15" at (960, 460) in `success`.
3. "pattern fifteen uses every single tile": "Pattern 15: 15² + 8 = 233" at (960, 580) with a tick.
4. "still building pattern six": "Youssef: pattern 6, 6² + 8 = 44 tiles" at (960, 720), `muted`.

**Duration:** 32 s

## Scene 8: Recap and your turn

**Narration:**
"To recap, when the second differences are all the same, the sequence is quadratic. To find n squared plus a number, compare the terms with the square numbers. A number is a term only when n comes out as a positive whole number. Here is your challenge, so pause the video and try it. Find the nth term of six, nine, fourteen, twenty-one, thirty, and decide whether one hundred and fifty is a term. The second differences are all two, and each term is five more than n squared, so the nth term is n squared plus five. Then n squared equals one hundred and forty-five, which is not a square number, so one hundred and fifty is not a term."

**On screen:**
1. Three recap rows at x = 240, y = 230, 340, 450, each with a brass dot, each when said.
2. "Here is your challenge": the rows fade; a card at (960, 330) with the challenge; "pause the video": a brass arc closes at (1560, 260).
3. "The second differences are all two": "nth term = n² + 5" at (960, 560).
4. "Then n squared equals": "n² = 145, not a square number" at (960, 680).
5. "is not a term": "150 is not a term" at (960, 820) in `success` with a tick.

**Duration:** 46 s

---

**Total:** 28 + 40 + 36 + 38 + 40 + 40 + 32 + 46 = 300 s planned; the voice reads faster than the
plan (about 4 minutes 20 seconds expected).
