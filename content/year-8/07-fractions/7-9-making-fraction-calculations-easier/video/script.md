# Making fraction calculations easier, part 1: video script

- **Lesson:** Year 8, Unit 7 Fractions, lesson 7.9 Making fraction calculations easier: part 1
- **Target length:** 4 to 5 minutes planned (8 scenes, 3 623 narrated characters); the recording of 15 Dec 2026 is 230.8 s, a video of 232.9 s (3 min 53 s)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Add and subtract fractions mentally: change one denominator when it is a multiple of the other, or multiply across.
  - Divide a whole number by a fraction: multiply by the denominator, then divide by the numerator.
  - Keep to the order of operations, brackets first.
  - Use the laws of number to make wholes and take out a common factor.
  - Solve a word problem that hides a fraction sum.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A race in the first ten seconds (Marwan's head against his sister Reem's calculator), paid off in scene 2 (he was right) and scene 5 (the one race he lost, by ignoring brackets). Running gag: Marwan is fast but, when he rushes, he makes the classic mistake (adding tops and bottoms, multiplying instead of dividing, ignoring brackets) and gets a funny result. Everyday Egyptian examples: Eid bows, juice cartons, the microbus to school.
- **Characters (all invented):** Marwan and his sister Reem. They appear in no other lesson.
- **Book check:** the core follows the Year 8 book section "Making fraction calculations easier" (mental strategies for the four operations with fractions, and the order of operations). The Year 9 part (decimals and fractions together) is lesson "Making fraction calculations easier: part 2".
- **Pronunciation:** no notes.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Bars and ribbons are drawn to scale from their fractions. Shaded parts use `tile` or `successSoft` fills, never `sky` or `brass` fills.
- Titles in Jost 500, never in a corner; maths in KaTeX, labels in Inter. A wrong step is `danger`, a right one `success`.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner zones (x < 520 or x > 1400, with y < 200 or y > 780). Every step that goes with words appears when they are said (`s.said`).

---

## Scene 1: Hook

**Narration:**
Marwan says he can do fraction sums in his head faster than his sister Reem's calculator. The first race is three quarters plus three eighths, done in his head. Reem is still typing when Marwan shouts one and an eighth. Is he right, and how did he do it so fast? By the end of this video, you will know all his tricks, and the one race he lost.

**On screen:**
1. 0.0 s: Title "Making fraction calculations easier" at (960, 150). Two cards: "Marwan: in his head" at (700, 330) and "Reem: calculator" at (1220, 330).
2. "three quarters plus three eighths": "3/4 + 3/8 = ?" at (960, 520), Jost.
3. "Marwan shouts": "1 1/8!" pops in `skyDeep` at (960, 650). "the one race he lost": a brass question mark at (960, 800).

**Duration:** 24 s

---

## Scene 2: One denominator is a multiple of the other

**Narration:**
Here is his first trick, for denominators where one is a multiple of the other. Eight is a multiple of four, so change three quarters into six eighths. Six eighths plus three eighths is nine eighths, which is one and one eighth. So Marwan was right, and Reem's calculator agrees. It works for subtraction too: five sixths minus one third is five sixths minus two sixths. That is three sixths, which simplifies to one half.

**On screen:**
1. 0.0 s: Heading at (960, 120). A bar of one whole (600 px wide, x = 660 to 1260) at y = 300 cut into quarters, 3 shaded.
2. "change three quarters into six eighths": the quarters split into eighths; "3/4 = 6/8" at (960, 420).
3. "Six eighths plus three eighths": a second bar of eighths, 3 shaded, at y = 520; "6/8 + 3/8 = 9/8 = 1 1/8" at (960, 640), each part when said.
4. "five sixths minus one third": "5/6 − 1/3 = 5/6 − 2/6 = 3/6 = 1/2" at (960, 800), each part when said.

**Duration:** 42 s

---

## Scene 3: A shortcut for any two fractions

**Narration:**
When neither denominator is a multiple of the other, use a shortcut. Take two thirds plus one fifth, and multiply across: two times five is ten, and one times three is three. Add them to get thirteen, the new numerator. The new denominator is three times five, so the answer is thirteen fifteenths. Marwan once rushed one half plus one third, and added the tops and the bottoms. He got two fifths, which is less than the one half he started with! The right answer is three plus two, over six, which is five sixths.

**On screen:**
1. 0.0 s: Heading at (960, 120). "2/3 + 1/5" large at (700, 330), the 2 and 5 in `skyDeep`, the 1 and 3 in `brassDeep`.
2. "two times five is ten": "2 × 5 = 10" at (1240, 280); "one times three is three": "1 × 3 = 3" at (1240, 350); "thirteen, the new numerator": "top 13"; "three times five": "bottom 15", and "= 13/15" at (960, 470).
3. "added the tops and the bottoms": "1/2 + 1/3 = 2/5" in `danger` at (960, 620); "less than the one half": "2/5 < 1/2" in `danger`.
4. "three plus two, over six": "1/2 + 1/3 = (3 + 2)/6 = 5/6" in `success` at (960, 790).

**Duration:** 46 s

---

## Scene 4: Dividing a whole number by a fraction

**Narration:**
Next comes the trick for dividing a whole number by a fraction. Reem has nine metres of ribbon, and each Eid bow needs three fifths of a metre. To find how many bows she can make, work out nine divided by three fifths. Multiply nine by the denominator, five, to get forty-five. Then divide by the numerator, three, to get fifteen bows. Marwan multiplied nine by three fifths instead, and got five point four bows. Nobody wants four tenths of a bow on their gift.

**On screen:**
1. 0.0 s: Heading at (960, 120). A ribbon 9 m long drawn to scale (x = 360 to 1560, 1 m = 133⅓ px) at y = 330, with metre marks 0 to 9.
2. "each Eid bow needs three fifths of a metre": bow marks every 3/5 m (80 px), counted in at "fifteen bows".
3. "nine divided by three fifths": "9 ÷ 3/5" at (960, 500); "Multiply nine by the denominator": "= 9 × 5 ÷ 3"; "forty-five": "= 45 ÷ 3"; "fifteen bows": "= 15" in `success`.
4. "Marwan multiplied": "9 × 3/5 = 5.4 bows" in `danger` at (960, 690); "four tenths of a bow": "0.4 of a bow?" in `muted`.

**Duration:** 44 s

---

## Scene 5: Brackets first

**Narration:**
Now here is the one race that Marwan lost to the calculator. The question was three quarters times, in brackets, one half plus five sixths. Marwan multiplied first and then added, and got one and five twenty-fourths. But brackets always come first in the order of operations. One half plus five sixths is eight sixths, which is four thirds. Three quarters times four thirds is exactly one. Reem's calculator follows the order of operations, so the calculator won this race.

**On screen:**
1. 0.0 s: Heading at (960, 120). "3/4 × (1/2 + 5/6)" at (960, 260), Jost.
2. "Marwan multiplied first": "3/4 × 1/2 + 5/6 = 3/8 + 5/6 = 1 5/24" in `danger` at (960, 400), struck through at "brackets always come first".
3. "One half plus five sixths": "1/2 + 5/6 = 8/6 = 4/3" at (960, 560); "Three quarters times four thirds": "3/4 × 4/3 = 1" in `success` at (960, 680).
4. "the calculator won": "Calculator 1, Marwan 1" in `skyDeep` at (960, 820).

**Duration:** 42 s

---

## Scene 6: Make wholes and take out a common factor

**Narration:**
Two more tricks come from the laws of number. You can add in any order, so look for fractions that make a whole. Two sevenths plus three fifths plus five sevenths: the sevenths make one, so the answer is one and three fifths. Juice cartons hold three quarters of a litre each, and Reem buys seventeen, then three more. Three quarters is a common factor of both parts, so add the cartons first. So three quarters times twenty gives fifteen litres of juice.

**On screen:**
1. 0.0 s: Heading at (960, 120). "2/7 + 3/5 + 5/7" at (960, 250).
2. "the sevenths make one": "(2/7 + 5/7) + 3/5 = 1 + 3/5 = 1 3/5" at (960, 370), each part when said.
3. "Juice cartons hold three quarters": "3/4 × 17 + 3/4 × 3" at (960, 540); "common factor": "3/4" ringed twice; "add the cartons first": "= 3/4 × (17 + 3)" at (960, 650); "fifteen litres": "= 3/4 × 20 = 15" in `success` at (960, 760).

**Duration:** 42 s

---

## Scene 7: A word problem

**Narration:**
A word problem can hide a fraction sum. In Reem's class, one third of the students walk to school and one quarter take the microbus. The rest come by car, so what fraction come by car? First add one third and one quarter with the shortcut. Four plus three is seven, over twelve, so seven twelfths walk or ride. The rest is one whole minus seven twelfths, which is five twelfths.

**On screen:**
1. 0.0 s: Heading at (960, 120). A bar for the class (x = 480 to 1440) at y = 320, cut into 12 equal parts.
2. "one third of the students walk": 4 parts shaded `tile`, "walk 1/3"; "one quarter take the microbus": 3 parts shaded `successSoft`, "microbus 1/4"; "The rest come by car": 5 parts outlined, "car ?".
3. "First add one third and one quarter": "1/3 + 1/4 = (4 + 3)/12 = 7/12" at (960, 540); "one whole minus seven twelfths": "1 − 7/12 = 5/12" at (960, 660), and "car 5/12" replaces the question mark.

**Duration:** 40 s

---

## Scene 8: Recap and your turn

**Narration:**
To recap: change to a common denominator when one is a multiple of the other, or use the shortcut. To divide a whole number by a fraction, multiply by the denominator, then divide by the numerator. Brackets come first, and look for wholes and common factors. Your challenge: Reem pours twelve litres of juice into glasses of two thirds of a litre, so how many glasses can she fill? Pause the video now and try it for yourself. Twelve times three is thirty-six, and thirty-six divided by two is eighteen. So she fills eighteen glasses, and Marwan finally beats the calculator.

**On screen:**
1. 0.0 s: Heading "Recap" at (960, 120). Three recap rows at x = 566 (left), y = 240, 312, 384, each with a brass dot, each when said.
2. "Your challenge": the rows fade; a card (900 × 190) at (960, 325): "Challenge: 12 litres of juice in glasses of 2/3 litre. How many glasses?".
3. "Pause the video": a small brass arc at the card's top right.
4. "Twelve times three": "12 ÷ 2/3 = 12 × 3 ÷ 2" at (960, 560), "= 36 ÷ 2" at "thirty-six divided by two", "= 18" in `success` at "eighteen glasses"; "Marwan finally beats": "Marwan 2, Calculator 1" in `skyDeep` at (960, 760).

**Duration:** 52 s

---

**Total:** 24 + 42 + 46 + 44 + 42 + 42 + 40 + 52 = 332 s planned; the voice reads faster than the plan.
