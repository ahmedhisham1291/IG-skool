# Video script: Calculating the volume of prisms: part 2

- **Lesson:** Year 8, Unit 15 Distance, area and volume, lesson 15.4 Calculating the volume of prisms: part 2 (the volume of a cylinder; part 1 is prisms)
- **Target length:** 4 to 5 minutes (8 scenes, about 3 700 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - See that a cylinder has the same circle all the way through, so its volume is the area of the circle times the height: V = πr²h.
  - Give a volume in terms of π, or rounded with the π key on a calculator.
  - Use the radius, not the diameter; change every length to one unit; change cm³ to millilitres and litres.
  - Find a missing height from the volume.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A question in the first ten seconds (which juice cup holds more?), answered in scene 7: they hold exactly the same. Running gag from part 1: Bassel's quick answers come out too big; this time he uses the diameter as the radius and gets four times the truth. Every number, definition and method is exact; the humour never changes the maths.
- **Characters (all invented):** Bassel and his sister Tasneem (as in part 1).
- **Pronunciation:** "pi" is written as a word.

**Canvas:** 1920 × 1080, background `paper`. Every cylinder is computed in `scenes.js` from its stated radius and height: the circle ends are drawn as ellipses with a fixed ratio of 0.3 (a view from slightly above), the width is the true diameter and the height is the true height on one scale per scene, so every edge is in proportion to its label. Radii are `brassDeep` lines from the centre to the rim. Titles Jost, text Inter, maths KaTeX. Every step that goes with words appears when they are said (`s.said`). Corners are kept free of small content (the moving username).

---

## Scene 1: Hook

**Narration:**
Bassel and his sister Tasneem stop at a juice shop on a hot afternoon. Two straight-sided cups of mango juice cost the same. One cup is tall and thin, and the other is short and wide. Bassel grabs the tall one, because he is sure that taller means more juice. Tasneem is not so sure, so which cup really holds more juice? By the end of this video, we will measure them both.

**On screen:**
1. 0.0 s: the title "Volume of a cylinder" at (960, 140) with a brass underline.
2. "One cup is tall and thin": a cylinder of radius 3 and height 12 at the left; "the other is short and wide": a cylinder of radius 6 and height 3 at the right (one scale).
3. "Bassel grabs the tall one": "Bassel: the tall one!" under it.
4. "Which cup really holds more": a large `brassDeep` question mark between them.

**Duration:** 28 s

---

## Scene 2: A cylinder works like a prism

**Narration:**
A cylinder has the same circle all the way through its height, just as a prism has the same cross-section all the way along. Slice it like a stack of coins, and every slice is the same circle. Volume equals the area of the circle times the height. The area of a circle is pi r squared, so the volume of a cylinder is pi r squared h. Some people do not call a cylinder a prism, because its ends are circles and its side is curved, but the rule works the same way.

**On screen:**
1. 0.0 s: the title "A cylinder works like a prism".
2. "Slice it like a stack of coins": a cylinder with slice ellipses drawn up its height.
3. "Volume equals the area of the circle": "V = area of circle × height".
4. "pi r squared h": "V = πr²h" in a brass box; r and h marked on the cylinder.
5. "Some people do not call": "ends are circles, side is curved" in `muted`.

**Duration:** 44 s

---

## Scene 3: Exact and rounded

**Narration:**
Tasneem's tin of beans has a radius of four centimetres and a height of ten. The area of the circle is pi times four squared, which is sixteen pi square centimetres. Times the height of ten, the volume is one hundred and sixty pi cubic centimetres. That is the exact answer, in terms of pi. For a decimal, use the pi key on your calculator. One hundred and sixty pi is five hundred and two point six five and a bit, which is five hundred and two point seven to one decimal place.

**On screen:**
1. 0.0 s: the title "Exact and rounded"; a cylinder r = 4, h = 10 with its labels.
2. "pi times four squared": "A = π × 4²", then "= 16π cm²".
3. "Times the height": "V = 16π × 10", then "= 160π cm³" in a brass box at "the exact answer".
4. "use the pi key": "160π = 502.65…"; "to one decimal place": "≈ 502.7 cm³".

**Duration:** 40 s

---

## Scene 4: Radius, not diameter

**Narration:**
Read each question carefully, because some give the diameter. A candle is six centimetres across and ten centimetres tall. Across means the diameter, so the radius is three centimetres. The volume is pi times three squared times ten, which is ninety pi, about two hundred and eighty-two point seven cubic centimetres. Bassel used six as the radius and got three hundred and sixty pi. That is four times too big, because the radius gets squared. Last time he doubled the answer, and now it is four times bigger!

**On screen:**
1. 0.0 s: the title "Radius, not diameter"; a candle, a cylinder of diameter 6 and height 10.
2. "six centimetres across": the diameter line and "6 cm"; "the radius is three": half of it turns `brassDeep`, "r = 3 cm".
3. "pi times three squared": "V = π × 3² × 10", then "= 90π ≈ 282.7 cm³".
4. "Bassel used six": "π × 6² × 10 = 360π" in `danger`; "four times too big": "360π = 4 × 90π".

**Duration:** 40 s

---

## Scene 5: Units and litres

**Narration:**
Check the units before you start any calculation. A stick of chalk has a radius of five millimetres and a length of eight centimetres. First change five millimetres into nought point five centimetres. The volume is pi times nought point five squared times eight, which is two pi, about six point three cubic centimetres. For containers, remember that one cubic centimetre holds one millilitre. So one thousand cubic centimetres make one litre.

**On screen:**
1. 0.0 s: the title "Units and litres"; a stick of chalk lying down (a cylinder on its side), r = 5 mm, length 8 cm.
2. "five millimetres into": "5 mm = 0.5 cm".
3. "pi times nought point five squared": "V = π × 0.5² × 8", then "= 2π ≈ 6.3 cm³".
4. "one cubic centimetre holds": "1 cm³ = 1 ml"; "one thousand cubic centimetres": "1000 cm³ = 1 litre".

**Duration:** 36 s

---

## Scene 6: A missing height

**Narration:**
Now turn the formula round to find a height. A cooking pot with a radius of ten centimetres holds five litres of soup when it is full, which is five thousand cubic centimetres. The area of the circle is pi times ten squared, which is one hundred pi. So the height is five thousand divided by one hundred pi, which is about fifteen point nine centimetres. Always divide the volume by the area of the circle, never by the radius alone.

**On screen:**
1. 0.0 s: the title "A missing height"; "V = πr²h", then "h = V ÷ πr²" at "turn the formula round".
2. "A cooking pot": a cylinder r = 10 with height "h = ?".
3. "five thousand cubic centimetres": "5 litres = 5000 cm³".
4. "pi times ten squared": "πr² = π × 10² = 100π cm²".
5. "five thousand divided by one hundred pi": "h = 5000 ÷ 100π", then "≈ 15.9 cm" when said.

**Duration:** 36 s

---

## Scene 7: Back to the juice shop

**Narration:**
Back at the juice shop, the tall cup has a radius of three centimetres and a height of twelve. Its volume is pi times nine times twelve, which is one hundred and eight pi. The wide cup has a radius of six and a height of three. Its volume is pi times thirty-six times three, which is also one hundred and eight pi. They hold exactly the same, about three hundred and thirty-nine millilitres each! Doubling the radius makes the circle four times bigger, so the wide cup needs only a quarter of the height.

**On screen:**
1. 0.0 s: the two cups of scene 1 with "r = 3 cm, h = 12 cm" and "r = 6 cm, h = 3 cm".
2. "pi times nine times twelve": "V = π × 3² × 12", then "= 108π" under the tall cup.
3. "pi times thirty-six times three": "V = π × 6² × 3", then "= 108π" under the wide cup.
4. "exactly the same": "108π ≈ 339 ml each" in `success`.
5. "four times bigger": "radius × 2 → circle × 4" in `muted`.

**Duration:** 44 s

---

## Scene 8: Recap and your turn

**Narration:**
To recap, the volume of a cylinder is the area of its circle times its height, pi r squared h. Halve the diameter to get the radius, and use one unit for every length. Here is your challenge: a round cake tin has a diameter of twenty centimetres and a height of eight. Will it hold two litres of cake mix? Pause the video now and work it out. The radius is ten, so the volume is pi times one hundred times eight, which is eight hundred pi. That is about two thousand five hundred and thirteen cubic centimetres, or two and a half litres. So yes, it fits, and you are ready for the quiz.

**On screen:**
1. Recap rows at x = 240, as said: "V = πr²h" and "radius = diameter ÷ 2; one unit for every length".
2. "Here is your challenge": the rows fade; a card: "A cake tin: diameter 20 cm, height 8 cm. Will 2 litres of mix fit?"
3. "Pause the video": a brass arc closes at the card's top right.
4. "The radius is ten": "r = 10 cm"; "V = π × 10² × 8", then "= 800π"; "≈ 2513 cm³ ≈ 2.5 litres"; "it fits" with a `success` tick.

**Duration:** 50 s

---

**Total:** 28 + 44 + 40 + 40 + 36 + 36 + 44 + 50 = 318 seconds planned; the voice reads faster than the plan, so the video should come out at about 4 to 5 minutes.
