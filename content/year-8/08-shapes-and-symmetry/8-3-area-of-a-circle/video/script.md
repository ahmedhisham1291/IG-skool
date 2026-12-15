# The area of a circle: video script

- **Lesson:** Year 8, Unit 8 Shapes and symmetry, lesson 8.3 The area of a circle (the Year 9 topic, placed in Year 8 by the owner's decision)
- **Target length:** about 4 minutes 30 seconds (8 scenes)
- **Voice:** "Sattar - Warm Egyptian explainer", model `eleven_v4`, about 145 words a minute
- **Learning objectives:**
  - Know that the area of a circle is a little more than three squares of side r, and see why it is πr² by cutting it into slices.
  - Use A = πr² from a radius or a diameter, exactly in terms of π or rounded, with the value of π a question gives.
  - Avoid the two classic mistakes (2r in place of r², squaring πr) and check with an estimate.
  - Work backwards from an area to the radius, and find the areas of semicircles, quarter circles and shapes made of parts.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook: a round konafa tray 30 cm across or a square one with 27 cm sides, same price (answered in scene 4: the square holds more). Running gag: Hazem's formula slips (2 × 15, (π × 15)², the diameter squared). Everyday examples: konafa trays, a rug, a mirror.
- **Characters (all invented):** Hazem and his sister Nada. They appear in no other lesson.
- **Pronunciation:** "pi" is said like the word "pie"; "konafa" as written.

**Canvas:** 1920 × 1080, background `paper`. Shapes `ink` outlines filled `tile`; radii `brass-deep`, diameters `sky-deep`. Titles in Jost, maths in KaTeX, labels in Inter. Every step that goes with words appears when they are said (`s.said`). The trays are drawn to the same scale (30 cm = 380 px, 27 cm = 342 px); every circle element is computed from its centre and radius. Nothing small in the corner zones.

## Scene 1: Hook

**Narration:**
"Hazem and his sister Nada are choosing a tray of konafa for the family. The round tray is thirty centimetres across, and the square tray has sides of twenty-seven centimetres, and both trays cost the same. Hazem picks the round one at once, because thirty is bigger than twenty-seven. Nada says that what matters is the area of each tray, not its width. So which of the two trays really holds more konafa? By the end of this video, you will know for sure."

**On screen:**
1. 0.0 s: the title; "thirty centimetres across": the round tray (600, 440), radius 190, with its diameter and "30 cm"; "the square tray": a square with side 342 px (to scale) at (1300, 440), "27 cm".
2. "Hazem picks": "Hazem: round! 30 is bigger than 27"; "what matters is the area": "Nada: compare the areas".
3. "really holds more": "Which tray holds more?" at (960, 880), underlined.

**Duration:** 34 s

---

## Scene 2: About three squares of side r

**Narration:**
"The area of a circle is the space inside it, measured in square units. Draw a square on the radius of a circle, with sides of length r, so its area is r squared. Four of these squares would cover the whole circle and more, but three of them are not quite enough. So the area of a circle is a little more than three times r squared."

**On screen:**
1. 0.0 s: a circle at (720, 540), radius 200; "area: the space inside, in square units".
2. "Draw a square on the radius": a radius and the square on it; "r²" in it.
3. "Four of these squares": the dashed 2r by 2r square round the circle; "4 squares: too much", "3 squares: not quite enough", "Area: a little more than 3r²".

**Duration:** 28 s

---

## Scene 3: Slices make a rectangle

**Narration:**
"To find the exact rule, cut the circle into many thin slices, like a cake. Lay the slices in a row, pointing up and down in turn. They make a shape that is almost a rectangle. Its height is the radius, r, and its length is half of the circumference, which is pi times r. So the area is pi times r times r, which is pi r squared. The more slices you cut, the closer the shape gets to a real rectangle."

**On screen:**
1. 0.0 s: a circle cut into 16 slices at (960, 330).
2. "Lay the slices in a row": the slices turn and slide into a near-rectangle; "Its height is the radius": a bracket and "r"; "half of the circumference": a brace under the row and "πr".
3. "pi times r times r": "A = πr × r", then "= πr²".

**Duration:** 34 s

---

## Scene 4: The round tray

**Narration:**
"Now back to the round tray: its diameter is thirty centimetres, so its radius is fifteen centimetres. The area is pi times fifteen squared, which is two hundred and twenty-five pi. With the pi key, that is seven hundred and six point nine square centimetres. The square tray has an area of twenty-seven times twenty-seven, which is seven hundred and twenty-nine. So the square tray holds more konafa, by about twenty-two square centimetres, sorry Hazem."

**On screen:**
1. 0.0 s: "A = πr²" in a hairline box; the tray circle at (540, 520).
2. As said at x = 860: "r = 30 ÷ 2 = 15 cm" with the radius drawn; "A = π × 15² = 225π"; "= 706.9 cm²"; "Square: 27 × 27 = 729 cm²"; "The square tray holds more, by about 22 cm²" in `success`.

**Duration:** 38 s

---

## Scene 5: Hazem's two mistakes and an estimate

**Narration:**
"Hazem then tries the formula himself, and he makes the two classic mistakes. First, he works out two times fifteen in place of fifteen squared, and gets only ninety-four square centimetres. That tray would hold about one piece of konafa. Then he squares pi times fifteen, and gets more than two thousand. Always square only the radius, and then multiply by pi. An estimate catches both mistakes: pi is about three, so three times two hundred and twenty-five is six hundred and seventy-five."

**On screen:**
1. "two times fifteen in place": "Hazem: 2 × 15 × π = 94 cm²" in `danger`, "one piece of konafa!".
2. "Then he squares": "Hazem: (π × 15)² = 2221 cm²" in `danger`.
3. "Always square only the radius": "Square only the radius: π × 15² = 706.9 cm²" in `success`.
4. "An estimate catches both": "Estimate: π ≈ 3, so 3 × 225", "= 675 cm²"; "706.9 is close; 94 and 2221 are far off"; both wrong lines crossed out.

**Duration:** 40 s

---

## Scene 6: Exact answers, values of pi, working backwards

**Narration:**
"A question may ask for the answer in terms of pi, like two hundred and twenty-five pi square centimetres. Otherwise, use the value of pi that it gives, or the pi key. The approximate values three point one four, three point one four two and twenty-two sevenths each give a slightly different answer. To work backwards from an area, divide by pi, then take the square root to find the radius. A round rug with an area of two square metres has a radius of about nought point eight metres."

**On screen:**
1. As said at x = 360: "Exact: 225π cm²"; "Or use the value given, or the π key:"; the three areas with 3.14, 3.142 and 22/7 (706.5, 706.95, 707.14 cm²).
2. "take the square root": "Backwards: r = √(A ÷ π)"; "Rug: r = √(2 ÷ π) = 0.80 m" in `success`.

**Duration:** 36 s

---

## Scene 7: Semicircles, quarter circles and shapes made of parts

**Narration:**
"A semicircle has half the area of its circle, and a quarter circle has a quarter. For a quarter circle with radius eight centimetres, the area is a quarter of pi times sixty-four, which is sixteen pi. That is about fifty point three square centimetres. For a shape made of parts, find the area of each part, then add or take away."

**On screen:**
1. 0.0 s: a semicircle at (560, 560), radius 200; "semicircle: ½ × πr²".
2. "a quarter circle has a quarter": a quarter circle at (1140, 560), radius 200; "quarter circle: ¼ × πr²"; "8 cm".
3. "¼ × π × 64", "= 16π", "≈ 50.3 cm²" as said; "Shapes made of parts: add or take away the areas".

**Duration:** 30 s

---

## Scene 8: Recap and your turn

**Narration:**
"To recap, the area of a circle is pi r squared, so always square the radius first. Halve the diameter to find the radius, and check your answer with an estimate. Now your turn: a round mirror has a diameter of forty centimetres. What is the area of the mirror, in terms of pi? Pause the video now and work it out yourself. The radius is twenty, and twenty squared is four hundred, so the area is four hundred pi square centimetres. Hazem squared the diameter and got four times too much. Well done, now you are ready to try the practice quiz."

**On screen:**
1. Three recap rows at x = 300, as said.
2. "Now your turn": a brass card "Your turn: a round mirror, 40 cm across. Its area, in terms of π?".
3. "Pause the video": a pause sign with the brass arc closing at (1510, 300).
4. As said: "r = 40 ÷ 2 = 20 cm", "A = π × 20² = 400π cm²" in `success`, "Hazem: π × 40² = 1600π, four times too much" in `danger`.

**Duration:** 48 s

**Total:** 288 s planned; the voice reads faster than the plan.
