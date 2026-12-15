# Multiplying decimals: video script

- **Lesson:** Year 8, Unit 4 Decimals, lesson 4.2 Multiplying decimals (with the Year 9 extension)
- **Target length:** about 4 minutes 34 seconds (8 scenes, 274 seconds, about 630 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Multiply a decimal by a decimal without a calculator, using a whole-number product and place value.
  - Estimate first to check where the decimal point goes.
  - Explain why multiplying a positive number by a number between zero and one makes it smaller.
  - Use one known product to find related products, and multiply decimals with more digits.
- **Pronunciation:** decimals are read digit by digit after the point ("three point one two");
  "zero point" is used, never "nought" or "oh".

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Text and lines `ink`. Grids are drawn with `line` hairlines;
  shaded areas are `tile` or `successSoft` fills, never `sky` or `brass` fills.
- Titles in Jost 500 at the top centre (never in a corner), body and maths in Inter and KaTeX.
- Decimal places that matter are coloured `skyDeep`; a wrong step is `danger`, the right one `success`.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- Grid: x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner
  zones (x < 520 or x > 1400, with y < 200 or y > 780).

## Scene 1: Hook

**Narration:**
"Yara is at a fruit market in Mansoura. Mangoes cost eight point four pounds a kilogram. She wants
two point five kilograms. How much will she pay? To find out, she must multiply two decimals.
Today you will learn to do this without a calculator. You will also learn a quick estimate, to
check that the decimal point is in the right place."

**On screen:**
1. 0.0 s: the title "Multiplying decimals" at (960, 110), Jost 64 px.
2. 2.0 s: a price card at (960, 430): "Mangoes" and "8.4 pounds per kg".
3. 6.0 s: "2.5 kg" appears beside it at (960, 600).
4. 9.0 s: "2.5 × 8.4 = ?" at (960, 760), the question mark in `brassDeep`.
5. 16.0 s: "no calculator" and "estimate to check" appear as two small labels at y = 880.

**Duration:** 26 s

## Scene 2: Tenths times tenths

**Narration:**
"Start with a square, one unit by one unit. Cut each side into ten equal parts. Now the square
holds one hundred small squares. So each small square is one hundredth. Shade a rectangle zero
point three wide and zero point four high. It covers three times four, which is twelve small
squares. So zero point three times zero point four is zero point one two. Tenths times tenths
gives hundredths. The answer is smaller than both numbers."

**On screen:**
1. 0.0 s: a 500 × 500 square, left edge x = 420, top y = 200, outlined in `ink`.
2. 3.0 s: nine lines each way draw in, cutting it into 100 small squares (50 px each).
3. 10.0 s: a `tile` rectangle 150 wide and 200 high fills the bottom-left corner, outlined `skyDeep`;
   labels "0.3" under it and "0.4" to its left.
4. 15.0 s: on the right, "3 × 4 = 12 small squares".
5. 19.0 s: "0.3 × 0.4 =" then "0.12" when it is said.
6. 25.0 s: "tenths × tenths = hundredths".

**Duration:** 34 s

## Scene 3: Leave out the points

**Narration:**
"Now try two point four times one point three. Leave out the decimal points. Twenty-four times
thirteen is three hundred and twelve. Next, count the decimal places. Two point four has one. One
point three has one. That makes two in total. So put the point two places from the end. The answer
is three point one two. The area model agrees. Two, plus zero point four, plus zero point six,
plus zero point one two, makes three point one two."

**On screen:**
1. 0.0 s: "2.4 × 1.3" at (960, 160), 80 px.
2. 3.0 s: "24 × 13 = 312" at (560, 330).
3. 9.0 s: the 4 and the 3 turn `skyDeep`; "1 + 1 = 2 places" at (560, 450).
4. 17.0 s: "3.12" at (560, 580), the 12 in `skyDeep`.
5. 22.0 s: on the right, an area model drawn to scale (240 px for 1): a 2 by 1 box, a 0.4 by 1 box, a 2 by 0.3 box and a
   0.4 by 0.3 box, each with its part; the sum "2 + 0.4 + 0.6 + 0.12 = 3.12" below.

**Duration:** 38 s

## Scene 4: Estimate first

**Narration:**
"Always estimate first. Round each number to a whole number. Two point four is about two, and one
point three is about one. Two times one is two. So which answer fits? Zero point three one two is
too small. Thirty-one point two is far too big. Three point one two is the only answer near two, so it is right. Back to the mangoes. Two point five times eight is about twenty. Twenty-five times
eighty-four is two thousand one hundred. Two decimal places give twenty-one pounds."

**On screen:**
1. 0.0 s: "2.4 × 1.3 ≈ ?" at (960, 160).
2. 2.5 s: "≈ 2 × 1 = 2" replaces the question mark.
3. 10.0 s: three cards at y = 400: "0.312", "31.2", "3.12"; the first two get a `danger` cross,
   the third a `success` ring.
4. 21.0 s: the cards fade; "2.5 × 8.4" at (960, 560), then "≈ 2.5 × 8 = 20", then
   "25 × 84 = 2100" and "21 pounds" at (960, 840).

**Duration:** 37 s

## Scene 5: Smaller or bigger

**Narration:**
"Here is a bar six units long. Six times one is six, the same length. Six times one point five is
nine, so the bar grows. Now six times zero point five. That is half of six, which is three. The
bar shrinks. Multiplying a positive number by a number between zero and one makes it smaller. So multiplying
does not always make things bigger."

**On screen:**
1. 0.0 s: the title "Smaller or bigger?" at (960, 110); a dashed `brass` line at x = 1200 marks 6.
2. 2.0 s: an `ink` bar from x = 560 to 1200 at y = 340 (640 px for 6, to scale), "6 × 1 = 6".
3. 7.0 s: a longer `tile` bar to x = 1520 at y = 540 (960 px for 9), "6 × 1.5 = 9".
4. 12.0 s: a short `successSoft` bar to x = 880 at y = 740 (320 px for 3), "6 × 0.5 = 3".
5. 18.0 s: the rule "Positive number × (between 0 and 1): smaller" in a box at (960, 880).

**Duration:** 27 s

## Scene 6: Related products

**Narration:**
"One fact can give you many more. Suppose you know that twenty-three times forty-seven is one
thousand and eighty-one. Then two point three times four point seven has two decimal places in
total. So it is ten point eight one. What about two hundred and thirty times zero point four
seven? Two hundred and thirty is ten times bigger. Zero point four seven is one hundred times
smaller. So the answer is ten times smaller than the fact. It is one hundred and eight point one."

**On screen:**
1. 0.0 s: "23 × 47 = 1081" in a `brass` outlined box at (960, 200).
2. 8.0 s: "2.3 × 4.7" at (960, 420), "1 + 1 = 2 places", then "= 10.81".
3. 18.0 s: "230 × 0.47" at (960, 620); "× 10" above 230 and "÷ 100" above 0.47 in `skyDeep`.
4. 27.0 s: "÷ 10" beside it, then "= 108.1".

**Duration:** 36 s

## Scene 7: Harder numbers and a common mistake

**Narration:**
"The same steps work for harder numbers. Take four point zero seven times zero point three eight.
Estimate first. Four times zero point four is one point six. Four hundred and seven times
thirty-eight is fifteen thousand, four hundred and sixty-six. There are four decimal places in
total. So the answer is one point five four six six. That is close to one point six. Now watch out
for zeros. Tarek says zero point five times zero point six is zero point zero three. Five times six
is thirty. Place the point first. Zero point three zero is zero point three."

**On screen:**
1. 0.0 s: "4.07 × 0.38" at (960, 160).
2. 4.0 s: "≈ 4 × 0.4 = 1.6" at (960, 270).
3. 8.0 s: "407 × 38 = 15 466" at (960, 380); "2 + 2 = 4 places"; then "= 1.5466".
4. 25.0 s: the working fades; a card "Tarek's working: 0.5 × 0.6 = 0.03" with a `danger` cross.
5. 33.0 s: "5 × 6 = 30", then "0.30 = 0.3" in `success`.

**Duration:** 42 s

## Scene 8: Recap and your turn

**Narration:**
"Let us recap. Leave out the points and multiply the whole numbers. Count the decimal places in
both numbers together. Place the point, then drop any end zeros. Estimate first to check.
Multiplying a positive number by a number between zero and one makes it smaller. And one known product gives many
related ones. Now your turn. Work out one point five times zero point zero six. Pause the video and
try it."

**On screen:**
1. 0.0 s: the title "Recap" at (960, 110).
2. 2.0 s onwards: six rows appear one by one at x = 560, y = 230 to 690, each as it is said.
3. 27.0 s: the rows fade; a `brass` outlined card "Your turn: 1.5 × 0.06" at (960, 540).
4. 30.0 s: a pause sign at the top centre and the brass arc closes round it.

**Duration:** 34 s
