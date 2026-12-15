# Making fraction calculations easier, part 2: video script

- **Lesson:** Year 8, Unit 7 Fractions, lesson 7.9 Making fraction calculations easier: part 2
- **Target length:** 4 to 5 minutes planned (8 scenes, 3 566 narrated characters); the recording of 15 Dec 2026 is 230.7 s, a video of 235.5 s (3 min 56 s) with five scene-break silences
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Change a decimal into a fraction (or a fraction into a decimal) to make a calculation easier.
  - Keep to the order of operations with brackets and indices.
  - Split a decimal with the distributive law, and choose between two methods.
  - Choose a decimal or a fraction answer, and use formulas with decimals and fractions.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A mystery in the first ten seconds (a power cut, a dead phone and a decimal homework sum whose answer is a whole number), paid off in scene 2 and again at the end. Running gag: Hossam mixes up decimal and fraction forms (1.25 as one over twenty-five) and keeps hunting for the candle. Everyday Egyptian examples: a power cut, bags of rice, a garden path.
- **Characters (all invented):** Hossam and his sister Aya. They appear in no other lesson.
- **Book check:** the core follows the Year 9 book section "Making calculations easier" (decimals and fractions in one calculation, the order of operations with indices, splitting, contexts and formulas). Part 1 holds the Year 8 section.
- **Pronunciation:** no notes.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Titles in Jost 500, maths in KaTeX, labels in Inter. A wrong step is `danger`, a right one `success`. Shaded areas use `tile` or `successSoft`, never `sky` or `brass` fills.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner zones (x < 520 or x > 1400, with y < 200 or y > 780). Every step that goes with words appears when they are said (`s.said`).

---

## Scene 1: Hook

**Narration:**
There is a power cut, Hossam's phone battery is dead, and his homework still says: one point two five, times one point two five, times sixteen. Hossam groans and goes looking for a candle. His sister Aya says the answer is a whole number, and finishes it before the candle is even lit. By the end of this video, you will know how she did it.

**On screen:**
1. 0.0 s: Title "Making fraction calculations easier" at (960, 150). A phone outline with an empty battery at (700, 450) and a candle (rectangle and flame outline) at (1240, 450).
2. "his homework still says": "1.25 × 1.25 × 16" at (960, 680), Jost.
3. "the answer is a whole number": "= a whole number?" in `brassDeep` at (960, 790).

**Duration:** 26 s

---

## Scene 2: Decimals that are fractions in disguise

**Narration:**
Aya's secret is that many decimals are easy fractions in disguise. Zero point five is one half, zero point two five is one quarter, and zero point two is one fifth. One point five is three halves, and one point two five is five quarters. So her homework is five quarters, times five quarters, times sixteen. Five quarters times five quarters is twenty-five sixteenths, and the sixteens cancel, leaving twenty-five, a whole number. Hossam had written one point two five as one over twenty-five, which would make the answer tiny.

**On screen:**
1. 0.0 s: Heading at (960, 120). Five pairs appear when said, in two columns: "0.5 = 1/2", "0.25 = 1/4", "0.2 = 1/5" at x = 700 and "1.5 = 3/2", "1.25 = 5/4" at x = 1220 (y = 260, 350, 440).
2. "five quarters, times five quarters, times sixteen": "5/4 × 5/4 × 16" at (960, 570); "twenty-five sixteenths": "= 25/16 × 16"; "leaving twenty-five": "= 25" in `success`.
3. "one over twenty-five": "1.25 ≠ 1/25" in `danger` at (960, 720).

**Duration:** 48 s

---

## Scene 3: Brackets and indices

**Narration:**
Always follow the order of operations: brackets, then indices, then multiplying and dividing, then adding and subtracting. Look at three quarters plus one point two five, all in brackets, squared, minus three. In the brackets, three quarters is zero point seven five, and zero point seven five plus one point two five is two. Two squared is four, and four minus three is one. Writing the fraction as a decimal made the brackets easy.

**On screen:**
1. 0.0 s: Heading at (960, 120). The order "brackets, indices, × ÷, + −" appears at (960, 230) when said.
2. "three quarters plus one point two five": "(3/4 + 1.25)² − 3" at (960, 380).
3. "zero point seven five plus one point two five": "= (0.75 + 1.25)² − 3" at (960, 500), "= 2² − 3" when "is two" is said; "Two squared is four": "= 4 − 3 = 1" in `success` at (960, 620).

**Duration:** 40 s

---

## Scene 4: An index and a decimal

**Narration:**
Now zero point three six times five squared. Indices come first, so five squared is twenty-five. Then write zero point three six as thirty-six hundredths, because twenty-five goes into one hundred exactly four times. Thirty-six hundredths of twenty-five is thirty-six divided by four. That is nine, with no long multiplication at all.

**On screen:**
1. 0.0 s: Heading at (960, 120). "0.36 × 5²" at (960, 260).
2. "five squared is twenty-five": "5² = 25" at (960, 380); "thirty-six hundredths": "= 36/100 × 25" at (960, 500).
3. "thirty-six divided by four": "= 36 ÷ 4" at (960, 620); "That is nine": "= 9" in `success`.

**Duration:** 32 s

---

## Scene 5: Two ways to split

**Narration:**
Hossam buys fourteen bags of rice, and each bag weighs two point five kilograms. There are two easy ways to work out two point five times fourteen. One way writes two point five as five halves, and five halves of fourteen is thirty-five. The other way splits two point five into two and a half. Two times fourteen is twenty-eight, half of fourteen is seven, and together that is thirty-five kilograms. Both ways are right, so choose the one that suits the numbers.

**On screen:**
1. 0.0 s: Heading at (960, 120). "14 bags × 2.5 kg" at (960, 240).
2. Two cards (each 580 × 300) at (620, 510) and (1300, 510): "five halves": "2.5 = 5/2", "5/2 × 14 = 35" in the left card; "splits two point five": "2 × 14 = 28", "1/2 × 14 = 7", "28 + 7 = 35" in the right card, each when said.
3. "thirty-five kilograms": "35 kg" in `success` at (960, 760).

**Duration:** 44 s

---

## Scene 6: A fraction of a decimal

**Narration:**
Their garden path is four point eight metres long and five sixths of a metre wide, so what is its area? Area is length times width, so work out four point eight times five sixths. Four point eight divided by six is zero point eight, because forty-eight divided by six is eight. Then zero point eight times five is four, so the path's area is four square metres.

**On screen:**
1. 0.0 s: Heading at (960, 120). A path drawn to scale: a rectangle 4.8 by 5/6 units (1 m = 200 px, so 960 × 167 px) at (960, 330), labelled "4.8 m" below and "5/6 m" at its right.
2. "four point eight times five sixths": "4.8 × 5/6" at (960, 540); "divided by six": "4.8 ÷ 6 = 0.8" at (960, 640); "times five is four": "0.8 × 5 = 4" and "4 m²" in `success` at (960, 750).

**Duration:** 38 s

---

## Scene 7: Decimal or fraction?

**Narration:**
Should an answer be a decimal or a fraction? Zero point six times one third is zero point two, a neat decimal. But zero point five times two thirds is one third, and one third as a decimal recurs. So give that answer as a fraction, which is exact. Formulas with decimals and fractions work in the same way. In science, K equals one half times m times v squared. With m equal to two point four and v equal to one and a half, square first. One and a half squared is nine quarters, and one half of two point four is one point two. One point two times nine quarters is two point seven.

**On screen:**
1. 0.0 s: Heading at (960, 120).
2. "Zero point six times one third": "0.6 × 1/3 = 0.2" at (960, 240) with "decimal" in `success`. "zero point five times two thirds": "0.5 × 2/3 = 1/3" at (960, 340); "recurs": "= 0.333…" in `muted`; "give that answer as a fraction": "fraction" in `success`.
3. "K equals one half times m times v squared": "K = ½ m v²" at (960, 470); "m equal to two point four": "m = 2.4, v = 1½" at (960, 560); "nine quarters": "(1½)² = 9/4" at (960, 650); "one point two times nine quarters": "K = 1.2 × 9/4 = 2.7" in `success` at (960, 760).

**Duration:** 50 s

---

## Scene 8: Recap and your turn

**Narration:**
To recap, change a decimal into a fraction, or a fraction into a decimal, whenever that makes the numbers easy. Follow the order of operations, and choose a fraction answer when the decimal recurs. Your challenge: one point seven five times twelve, with no calculator, even in a power cut. Pause the video now and try it for yourself. One point seven five is seven quarters, and a quarter of twelve is three. Seven times three is twenty-one, so the answer is twenty-one. Well done, and Hossam can finally put the candle away.

**On screen:**
1. 0.0 s: Heading "Recap" at (960, 120). Two recap rows at x = 566 (left), y = 240 and 312, each with a brass dot, each when said.
2. "Your challenge": the rows fade; a card (900 × 190) at (960, 325): "Challenge: 1.75 × 12, no calculator".
3. "Pause the video": a small brass arc at the card's top right.
4. "seven quarters": "1.75 = 7/4" at (960, 540); "a quarter of twelve is three": "12 ÷ 4 = 3" at (960, 640); "Seven times three": "7 × 3 = 21" in `success` at (960, 740).

**Duration:** 46 s

---

**Total:** 26 + 48 + 40 + 32 + 44 + 38 + 50 + 46 = 324 s planned; the voice reads faster than the plan.
