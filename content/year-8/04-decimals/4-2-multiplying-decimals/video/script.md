# Multiplying decimals: video script

- **Lesson:** Year 8, Unit 4 Decimals, lesson 4.2 Multiplying decimals (with the Year 9 extension)
- **Target length:** about 4 minutes 30 seconds (8 scenes)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Multiply decimals by whole numbers and by decimals, positive and negative, mentally and with a written method.
  - Place the decimal point by counting the digits after the decimal points in the question, and explain it with place value.
  - Check an answer by estimation, rounding each number to one significant figure.
  - Say, without working it out, whether a product of a positive number is bigger or smaller than that number.
  - Use one known product to find related products.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook: a sale sign says "pay 0.8 × the price" and Ziad is sure it is a trap, because "multiplying always makes things bigger". The answer comes in scene 7. Running gag: Ziad trusts his rule and forgets to estimate; the estimate saves him each time (444 pounds of tomatoes). Everyday Egyptian examples: football boots in a sale, a phone quiz game, tomatoes at the market.
- **Characters (all invented):** Ziad and his cousin Laila.
- **Pronunciation:** decimals are read digit by digit after the point ("four point four four"); "zero point" is used, never "nought" or "oh".

**Canvas:** 1920 × 1080, background `paper`. Text `ink`, Jost for titles and numbers, Inter for labels, KaTeX for maths. Digits after the decimal point that matter are `skyDeep`; wrong is `danger`, right is `success`. Fills are `tile`, `surface` or `successSoft`, never `sky` or `brass`. Positions are (x, y) from the top left. Every step that goes with words appears when they are said (`s.said`). Nothing small in the corner zones (x < 520 or x > 1400, with y < 200 or y > 780).

---

## Scene 1: Hook

**Narration:**
"Ziad has saved for new football boots. They cost four hundred and fifty pounds. The shop has a sign. Pay zero point eight times the price. Ziad is not happy. Multiplying always makes things bigger, he says. It's a trap! His cousin Laila is not so sure. Who is right? By the end, you will know exactly what Ziad pays."

**On screen:**
1. 0.0 s: Title "Multiplying decimals" at (960, 110), Jost 64 px.
2. "football boots": a price card at (960, 330): "Boots: 450 pounds".
3. "the shop has a sign": a sign card with a brass edge at (960, 540): "Sale: pay 0.8 × the price".
4. "Multiplying always makes things bigger": "Ziad: multiplying makes it bigger!" at (960, 720), `danger`. "It's a trap!": the sign card shakes.
5. "Who is right?": a large `brassDeep` question mark at (1300, 540).

**Duration:** 25 s

---

## Scene 2: Tenths times tenths

**Narration:**
"Four times three is twelve. Make the four ten times smaller. Zero point four times three is one point two. The answer is ten times smaller too. Now make the three ten times smaller. Zero point four times zero point three is zero point one two. Look at the square. Each side is cut into tenths, so each small square is one hundredth. Four tenths by three tenths covers twelve small squares. Tenths times tenths make hundredths."

**On screen:**
1. 0.0 s: Heading "Place value" at (1300, 150).
2. The three lines of the pattern at x = 1020 (left), y = 300, 420, 540, each part when it is said; "÷ 10" in `skyDeep` beside the second and third lines.
3. "Look at the square": a unit square (500 px) at (420 to 920, 250 to 750) is cut into tenths each way.
4. "Four tenths by three tenths": a rectangle 0.4 wide and 0.3 high is shaded `tile` and outlined `skyDeep`; labels "0.4" and "0.3". "twelve small squares": "12 hundredths = 0.12".
5. "Tenths times tenths": "tenths × tenths = hundredths" at (1300, 700).

**Duration:** 36 s

---

## Scene 3: The method

**Narration:**
"Leave out the decimal points and multiply the whole numbers. Then count the digits after the decimal points in the question. The answer gets the same number of digits after its point. Try three point five times zero point zero two. Thirty-five times two is seventy. The question has three digits after its points, so the answer has three. Zero point zero seven zero. Now the end zero can go. The answer is zero point zero seven."

**On screen:**
1. 0.0 s: Heading "The method" at (960, 110).
2. Three numbered steps at x = 560 (left), y = 230, 320, 410, each when said.
3. "Try three point five": "3.5 × 0.02" at (960, 560), the digits after the points in `skyDeep`.
4. "Thirty-five times two": "35 × 2 = 70" at (960, 660). "three digits after its points": "1 + 2 = 3".
5. "Zero point zero seven zero": "0.070" at (960, 780) then "= 0.07" in `success` at "The answer is".

**Duration:** 36 s

---

## Scene 4: Negative numbers

**Narration:**
"Negative numbers work the same way. Laila plays a quiz game on her phone. A wrong answer scores negative zero point two five points. She gets six wrong. Six times twenty-five is one hundred and fifty. Two digits after the point give one point five zero. A positive times a negative is negative. So her score is negative one point five. Ouch. And a negative times a negative is positive. Negative zero point three times negative four is one point two."

**On screen:**
1. 0.0 s: Heading "Negative numbers" at (960, 110).
2. "quiz game": a phone card at (600, 420) with six red crosses, each "−0.25".
3. "Six times twenty-five": "6 × 25 = 150" at (1280, 330); "1.50"; "positive × negative = negative" in `skyDeep`; "6 × (−0.25) = −1.5" in `success`.
4. "negative times a negative": "(−0.3) × (−4) = 1.2" at (1280, 700), the answer when said.

**Duration:** 34 s

---

## Scene 5: Written method and estimate

**Narration:**
"Bigger numbers need a written method. Ziad buys two point four kilograms of tomatoes. They cost eighteen point five pounds a kilogram. First, estimate. Round each number to one significant figure. Two times twenty is forty pounds. Now one hundred and eighty-five times twenty-four. Four lots give seven hundred and forty. Twenty lots give three thousand seven hundred. Total: four thousand four hundred and forty. Ziad puts the point in the wrong place. Four hundred and forty-four pounds for tomatoes? The estimate says about forty. Two digits after the points, so forty-four point four zero. He pays forty-four point four pounds."

**On screen:**
1. 0.0 s: "2.4 kg × 18.5 pounds per kg" at (960, 110).
2. "Round each number": "≈ 2 × 20 = 40" at (960, 220), the 40 when said.
3. "one hundred and eighty-five times": a column multiplication at x = 760 (right-aligned digits): 185, × 24, 740, 3700, 4440, each row when said.
4. "Ziad puts the point": "444 pounds?" in `danger` at (1300, 520), then crossed at "about forty".
5. "forty-four point four zero": "44.40" at (1300, 700); "= 44.4 pounds" in `success`.

**Duration:** 46 s

---

## Scene 6: Related products

**Narration:**
"One fact gives many more. One hundred and eighty-five times twenty-four is four thousand four hundred and forty. So one point eight five times two point four has three digits after the points. It is four point four four. Eighteen point five times zero point two four has three as well. Same answer! Now one point eight five times zero point zero two four. Five digits after the points. Zero point zero four four four. The digits stay the same. Only the point moves."

**On screen:**
1. 0.0 s: The fact "185 × 24 = 4440" at (960, 170) in a brass outline box.
2. Three cards on spokes from the fact, each when said: "1.85 × 2.4 = 4.44" at (560, 450), "18.5 × 0.24 = 4.44" at (1360, 450), "1.85 × 0.024 = 0.0444" at (960, 700); the place count in `skyDeep` under each.
3. "Same answer!": the first two cards ring `success`.
4. "Only the point moves": the 4, 4, 4 digits pulse.

**Duration:** 35 s

---

## Scene 7: Bigger or smaller?

**Narration:**
"Back to the boots. Does multiplying always make things bigger? Take a positive number, four hundred and fifty. Times one point two gives five hundred and forty. Bigger. Times one gives four hundred and fifty. The same. Times zero point eight gives three hundred and sixty. Smaller! Multiplying a positive number by a number between zero and one makes it smaller. So Ziad pays three hundred and sixty pounds. He saves ninety. With a negative number it goes the other way. Negative six times zero point five is negative three, which is bigger than negative six."

**On screen:**
1. 0.0 s: Heading "Bigger or smaller?" at (960, 110); a dashed brass line at x = 1110 marks 450 (bars to scale, 2 px per pound from x = 210).
2. Bars at y = 300, 470, 640, each when said: 450 × 1.2 = 540 (to x = 1290), 450 × 1 = 450 (to x = 1110), 450 × 0.8 = 360 (to x = 930, `successSoft`).
3. "Multiplying a positive number": the rule card at (960, 790).
4. "Ziad pays": "Ziad pays 360 pounds, saves 90" in `success` replaces the rule card.
5. "With a negative number": "(−6) × 0.5 = −3, bigger than −6" at (960, 880), above the caption band.

**Duration:** 40 s

---

## Scene 8: Recap and your turn

**Narration:**
"To recap. Leave out the points and multiply. Count the digits after the points in the question. Give the answer the same number. Check with an estimate. Now your turn. Work out zero point zero six times four point five. Is it bigger or smaller than four point five? Pause the video and try it. Six times forty-five is two hundred and seventy. Three digits after the points give zero point two seven. It is smaller, because zero point zero six is between zero and one. Ziad has new boots and a new rule. Estimate first!"

**On screen:**
1. 0.0 s: Heading "Recap" at (960, 110).
2. Four recap rows at x = 560 (left), y = 230 to 506, each when said.
3. "Now your turn": the rows go; a card with a brass edge at (960, 330): "Your turn: 0.06 × 4.5. Bigger or smaller than 4.5?"
4. "Pause the video": a brass arc closes above the card.
5. "Six times forty-five": "6 × 45 = 270" at (960, 560); "= 0.27" in `success`; "smaller than 4.5" at (960, 760).

**Duration:** 40 s

---

**Total planned:** 25 + 36 + 36 + 34 + 46 + 35 + 40 + 40 = 292 seconds (about 4 minutes 52 seconds); the voice usually reads a little faster than the plan.
