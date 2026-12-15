# Making fraction calculations easier: video script

- **Lesson:** Year 8, Unit 7 Fractions, lesson 7.9 Making fraction calculations easier (with the Year 9 extension)
- **Target length:** about 4 minutes 40 seconds (8 scenes, 280 seconds, about 616 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Use the commutative and associative laws to reorder and regroup fractions that make whole numbers.
  - Use the distributive law to take out a common factor, and to split a mixed number.
  - Cancel a numerator with a denominator before multiplying.
  - Estimate to check an answer.
  - Choose and explain a strategy for harder calculations with mixed numbers and all four operations.
- **Pronunciation:** fractions are read as words ("three quarters", "twenty-eight ninths"); no notes were needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Text and lines `ink`. Bars and squares are drawn to scale
  from their fractions (one whole = 600 px in scene 2, one square = 80 px in scene 4, one unit = 80 px
  on the number line of scene 6). Shaded parts are `tile` or `successSoft` fills, never `sky` or
  `brass` fills.
- Titles in Jost 500, never in a corner; body and maths in Inter and KaTeX.
- A wrong step is `danger`, a right one `success`; cancelled numbers are struck through in `skyDeep`
  or `brassDeep`. Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner zones
  (x < 520 or x > 1400, with y < 200 or y > 780).

## Scene 1: Hook

**Narration:**
"Laila is helping at her aunt's bakery in Alexandria. Each tray of basbousa needs three quarters of a kilogram of semolina. They bake seventeen trays on Friday and three trays on Saturday. Laila writes three quarters times seventeen, plus three quarters times three. Her aunt works it out in her head. Today you will learn her tricks. They make fraction calculations easier, without a calculator."

**On screen:**
1. 0.0 s: the title "Making fraction calculations easier" at (960, 250), Jost 56 px.
2. 3.0 s: a card at (960, 420): "One tray of basbousa" and "3/4 kg of semolina".
3. 9.0 s: "Friday: 17 trays" at (740, 570) in `skyDeep` and "Saturday: 3 trays" at (1180, 570) in `success`.
4. 14.0 s: "3/4 × 17 + 3/4 × 3 = ?" at (960, 690), the question mark in `brassDeep`.
5. 25.0 s: "no calculator" at (960, 800) in `muted`.

**Duration:** 30 s

## Scene 2: Reorder and regroup

**Narration:**
"Look at two sevenths, plus three fifths, plus five sevenths. You can add in any order. This is the commutative law. You can also choose which pair to add first. This is the associative law. So add the sevenths first. Two sevenths plus five sevenths fills one whole bar. That leaves one, plus three fifths. The answer is one and three fifths."

**On screen:**
1. 0.0 s: "2/7 + 3/5 + 5/7" at (960, 250).
2. 4.0 s: "commutative law: any order" at (960, 335); 8.0 s: "associative law: any pair first" at (960, 385), both `muted`.
3. 13.0 s: a bar 600 px long (one whole) from x = 560, y = 440 to 520, cut into 7 equal cells (85.7 px):
   2 cells `tile`, then 5 cells `successSoft`, labelled "2/7" and "5/7" under them at y = 565; "= 1" at (1250, 480).
4. 19.0 s: a bar of 3/5 (360 px, 3 cells of 120 px) from x = 560, y = 610 to 690, with the dashed outline
   of the whole; "3/5" at (1250, 650).
5. 23.0 s: "1 + 3/5 = 1 3/5" at (960, 775), the answer in `success`.

**Duration:** 29 s

## Scene 3: Reorder a product, keep the signs

**Narration:**
"Multiplying works the same way. Look at five ninths, times thirteen, times nine. Move the nine next to five ninths. Five ninths of nine is five. Then five times thirteen is sixty-five. Watch the signs when you reorder. In five eighths, minus one third, plus three eighths, the minus belongs to one third. Keep it with that number. Five eighths plus three eighths is one. So the answer is one minus one third, which is two thirds."

**On screen:**
1. 0.0 s: "5/9 × 13 × 9" at (960, 250).
2. 5.0 s: "= (5/9 × 9) × 13" at (960, 370).
3. 8.0 s: "= 5 × 13" then "= 65" at (960, 490).
4. 14.0 s: the working fades; "5/8 − 1/3 + 3/8" at (960, 300), with a ring round "− 1/3".
5. 23.0 s: "= 5/8 + 3/8 − 1/3" at (960, 440).
6. 26.0 s: "= 1 − 1/3" then "= 2/3" at (960, 580).

**Duration:** 35 s

## Scene 4: Take out a common factor

**Narration:**
"Back to the bakery. Three quarters times seventeen, plus three quarters times three. Both parts are multiplied by three quarters. So add the trays first. Seventeen plus three is twenty. Each square here is one whole, with three quarters shaded. Twenty lots of three quarters is fifteen. So the bakery needs fifteen kilograms. This is the distributive law. It also helps to split a mixed number. Twelve times two and five sixths is twelve times two, plus twelve times five sixths. That is twenty-four, plus ten, which is thirty-four."

**On screen:**
1. 0.0 s: "3/4 × 17 + 3/4 × 3" at (960, 230).
2. 7.0 s: "= 3/4 × (17 + 3) = 3/4 × 20" at (960, 320).
3. 12.0 s: 20 squares of 80 px in two rows of 10 (gap 16 px), from x = 488, rows at y = 380 and 480;
   the bottom 60 px (three quarters) of each shaded, quarter lines in `line`. 17 squares outlined
   `skyDeep`, 3 outlined `success`.
4. 17.0 s: "20 × 3/4 = 15 kg" at (960, 650), "15 kg" in `success`.
5. 22.0 s: "distributive law" at (960, 740).
6. 25.0 s: the picture fades; "12 × 2 5/6" at (960, 300), "= 12 × 2 + 12 × 5/6" at (960, 420),
   "= 24 + 10" and "= 34" at (960, 540).

**Duration:** 40 s

## Scene 5: Cancel before you multiply

**Narration:**
"Now multiply fourteen fifteenths by twenty-five twenty-eighths. Before you multiply, look for a top and a bottom with a common factor. Fourteen and twenty-eight share fourteen. They become one and two. Twenty-five and fifteen share five. They become five and three. Now one times five is five, and three times two is six. The answer is five sixths, already in its simplest form."

**On screen:**
1. 0.0 s: the title "Cancel before you multiply" at (960, 230).
2. 0.0 s: "14/15 × 25/28" drawn as two stacked fractions centred at x = 700 and x = 1020, bars at y = 460.
3. 10.0 s: 14 and 28 struck through in `skyDeep`; "1" above 14 and "2" below 28.
4. 15.0 s: 25 and 15 struck through in `brassDeep`; "5" above 25 and "3" below 15.
5. 20.0 s: "1 × 5 = 5" and "3 × 2 = 6" at (960, 730).
6. 24.0 s: "= 5/6" in `success` at x = 1300.

**Duration:** 29 s

## Scene 6: Estimate to check

**Narration:**
"Always estimate to check. Take two and seven eighths, times three and one ninth. Round each number. That is about three times three, which is nine. Now the exact answer. Twenty-three eighths times twenty-eight ninths is one hundred and sixty-one eighteenths. That is eight and seventeen eighteenths, close to nine. A common mistake multiplies only the whole parts and the fraction parts. That gives about six, far from the estimate. So it must be wrong."

**On screen:**
1. 0.0 s: a number line from 0 to 10, x = 560 to 1360 (80 px for 1), at y = 600.
2. 2.0 s: "2 7/8 × 3 1/9" at (960, 240); then "≈ 3 × 3 = 9", and a `brass` marker under 9 labelled "estimate".
3. 12.0 s: "= 23/8 × 28/9 = 161/18 = 8 17/18" at (960, 350); a `success` dot at 8 17/18 (x = 1275.6), labelled "exact".
4. 23.0 s: a `danger` dot at 6 7/72 (x = 1047.8), labelled "wrong: 6 7/72", then a cross.

**Duration:** 34 s

## Scene 7: Harder calculations

**Narration:**
"Now some harder ones. Look at the whole calculation before you start. Two and three fifths, times one and a quarter, minus three fifths, times one and a quarter. One and a quarter is in both parts, so take it out. Two and three fifths minus three fifths is two. Two times five quarters is two and a half. Next, three and three quarters, divided by five eighths, times two thirds. Use improper fractions, and multiply by the reciprocal. Fifteen quarters, times eight fifths, times two thirds. Cancel everything you can. Only two times two is left, so the answer is four. Be careful. A sum divided by a number can be split. A number divided by a sum cannot."

**On screen:**
1. 0.0 s: the label "Harder calculations" at (960, 230) in `muted`.
2. 4.0 s: "2 3/5 × 1 1/4 − 3/5 × 1 1/4" at (960, 330), both "1 1/4" ringed when they are named.
3. 14.0 s: "= (2 3/5 − 3/5) × 1 1/4" at (960, 460); "= 2 × 5/4 = 2 1/2" at (960, 590).
4. 23.0 s: the working fades; "3 3/4 ÷ 5/8 × 2/3" at (960, 330); "= 15/4 × 8/5 × 2/3" at (960, 460);
   "= 2 × 2 = 4" at (960, 590).
5. 46.0 s: the working fades; "(a + b) ÷ c = a ÷ c + b ÷ c" in `success` at (960, 400) and "a ÷ (b + c) ≠ a ÷ b + a ÷ c" in `danger` at (960, 540).

**Duration:** 53 s

## Scene 8: Recap and your turn

**Narration:**
"Let us recap. Add or multiply in any order to make whole numbers. Keep each minus sign with its number. Take out a common factor. Cancel a top with a bottom before you multiply. Estimate to check. And say which strategy you chose, and why. Now your turn. Work out five eighths times eleven, plus five eighths times five. Pause the video and try it."

**On screen:**
1. 0.0 s: the title "Recap" at (960, 230).
2. 2.0 s onwards: six rows appear one by one at x = 560, y = 320 to 720, each as it is said.
3. 20.0 s: the rows fade; a `brass` outlined card "Your turn: 5/8 × 11 + 5/8 × 5" at (960, 560).
4. 26.0 s: a pause sign at (960, 300) and the brass arc closes round it.

**Duration:** 30 s
