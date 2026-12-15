# Constructions, part 2: video script

- **Lesson:** Year 8, Unit 5 Angles and constructions, lesson 5.6 Constructions: part 2 (after part 1, with the Year 9 constructions)
- **Target length:** about 4 minutes 30 seconds (8 scenes)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Construct the perpendicular from a point to a line and the perpendicular at a point on a line.
  - Construct a right-angled triangle from the hypotenuse and one other side (RHS), and name the hypotenuse.
  - Construct angles of 60°, 30°, 45° and others built from them, with a ruler and compasses only.
  - Inscribe a regular polygon in a circle: a square, an octagon and a hexagon.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook: Seif wants a kite shaped like a regular hexagon but left his protractor at school; Malak says compasses are enough. The payoff (a perfect hexagon) comes in scene 7 and the kite in scene 8. Running gag from part 1: Seif wants to guess instead of construct, and Malak hides his pencil. Everyday example: a kite for the holiday.
- **Characters (all invented):** Malak and Seif (as in part 1).
- **Pronunciation:** points are read as letters ("A B" for the segment AB).

**Canvas:** 1920 × 1080, background `paper`. Given lines `ink` 4 px; compass arcs `skyDeep` 4 px; constructed lines `brassDeep` 4 px. Every point is computed from its centre, radius or angle, so each drawing is true (lengths at 50 px per centimetre). Nothing small in the corner zones (x < 520 or x > 1400, with y < 200 or y > 780). Every step that goes with words appears when they are said (`s.said`).

---

## Scene 1: Hook

**Narration:**
"Seif wants to build a kite for the holiday. A regular hexagon, six equal sides and six equal angles. One problem. He left his protractor at school. Malak just smiles. You don't need one, she says. Compasses can make right angles, sixty degrees, thirty, forty-five, and a perfect hexagon. Seif does not believe her. Let's find out who is right."

**On screen:**
1. 0.0 s: Title "Constructions, part 2" at (960, 96).
2. "A regular hexagon": a faint hexagon outline (radius 220) centred at (960, 520).
3. "protractor": "no protractor" in `danger` at (1300, 330).
4. "Compasses can make": "90°, 60°, 30°, 45°, hexagon" at (960, 770).

**Duration:** 26 s

---

## Scene 2: The perpendicular from a point

**Narration:**
"First, a right angle from a point P to a line. Put the compass point on P. Draw an arc that cuts the line twice, at A and B. Now bisect A B. Draw equal arcs from A and from B, below the line. They cross at Q. Join P to Q. It meets the line at ninety degrees. This is the shortest distance from P to the line. Why does it work? P A equals P B, and Q A equals Q B. So P A Q B is a kite, and the diagonals of a kite cross at right angles."

**On screen:**
1. 0.0 s: Title; the line y = 560 from x = 520 to 1400; P at (960, 300).
2. Arc radius 340 from P cutting the line at A and B (computed); equal arcs radius 300 from A and B crossing at Q below the line.
3. "Join P to Q": the `brassDeep` line; "ninety degrees": a right-angle mark at F.

**Duration:** 30 s

---

## Scene 3: The perpendicular at a point

**Narration:**
"What if P is on the line? Draw arcs from P that cut the line on both sides, at A and B. Open the compasses wider. Draw equal arcs from A and from B above the line. Join their crossing point to P. That is a right angle at P. The two angles at P are equal, and together they make a straight line. So each one is ninety degrees. Seif asks if he can just guess ninety degrees. Malak hides his pencil."

**On screen:**
1. 0.0 s: Title; the line; P at (960, 700).
2. Arcs radius 200 from P meet the line at A and B; arcs radius 320 from A and B cross at Q above.
3. "Join their crossing point": the `brassDeep` line; right-angle mark at P.
4. "Seif asks": "Seif: just guess?" in `danger` at (1300, 300).

**Duration:** 26 s

---

## Scene 4: The hypotenuse and RHS

**Narration:**
"In a right-angled triangle, the side opposite the right angle is the hypotenuse. It is always the longest side. You can construct a triangle from the right angle, the hypotenuse and one other side. Draw the side A B, six centimetres. Construct a right angle at A. Set the compasses to the hypotenuse, ten centimetres. Put the point on B, and draw an arc that cuts the upright arm at C. Join B to C. This is right angle, hypotenuse, side. Measure A C. It is eight centimetres. Watch out. The hypotenuse must be the longest side. If it is shorter than A B, the arc never reaches the arm."

**On screen:**
1. 0.0 s: Title "Right angle, hypotenuse, side".
2. AB = 6 cm (300 px) from A (700, 780) to B (1000, 780); the right angle at A, the upright arm to y = 300.
3. "ten centimetres": arc radius 500 from B cutting the arm at C (700, 380).
4. "Join B to C": BC in `brassDeep`, "hypotenuse 10 cm"; "eight centimetres": "AC = 8 cm".

**Duration:** 40 s

---

## Scene 5: Sixty and thirty degrees

**Narration:**
"Now sixty degrees. Draw a line segment, A B. Keep the compasses at the length of A B. Draw an arc from A, and an arc from B. They cross at C. Join C to A and to B. Triangle A B C has three equal sides, so it is equilateral. Each of its angles is sixty degrees. Bisect the sixty-degree angle at A, and you get thirty degrees."

**On screen:**
1. 0.0 s: Title "Sixty and thirty degrees".
2. AB from (700, 720) to (1100, 720); arcs radius 400 from A and B cross at C; triangle drawn; "60°" at each corner.
3. "Bisect the sixty-degree angle": the bisector from A at 30° in `brassDeep`; "30°".

**Duration:** 28 s

---

## Scene 6: Forty-five and more

**Narration:**
"For forty-five degrees, construct a right angle, then bisect it. Bisect again, and you get twenty-two and a half degrees. Put two sixty-degree angles side by side, and you have one hundred and twenty. Bisect thirty, and you have fifteen. Sixty and forty-five side by side make one hundred and five. Seif tries to guess forty-five instead. He gets fifty-two. Malak hides his pencil again."

**On screen:**
1. 0.0 s: Title "Forty-five and more".
2. Left: a right angle at (600, 760); its bisector at 45° and "45°"; the next bisector at 22.5° and "22.5°".
3. Right: two 60° angles side by side at (1240, 760), "120°".
4. "Seif tries to guess": "Seif: 52°" in `danger` at (960, 300).

**Duration:** 30 s

---

## Scene 7: Regular polygons in a circle

**Narration:**
"Regular polygons fit inside a circle. Draw a circle and a diameter. Construct the perpendicular bisector of the diameter. The two diameters cut the circle at four points. Join them, and you have a square. Bisect the right angles at the centre, and you get eight points: a regular octagon. For a hexagon, keep the compasses at the radius. Step it round the circle. It fits exactly six times, because each side makes an equilateral triangle with the centre. Bisect the angles at the centre of the hexagon, and you get twelve points: a regular dodecagon."

**On screen:**
1. 0.0 s: Title "Polygons in a circle"; circle radius 260 centred at (700, 530).
2. Square: the diameter, its perpendicular bisector, the square drawn; then the octagon points.
3. Right: a circle radius 260 centred at (1260, 530); arcs of radius 260 step round it; the hexagon drawn; one equilateral triangle from the centre shaded `tile`.

**Duration:** 40 s

---

## Scene 8: Recap and your turn

**Narration:**
"To recap. Bisect a line to make a right angle. An equilateral triangle gives sixty degrees. Bisect any angle to halve it. Your turn. How can you construct an angle of fifteen degrees? Pause the video and think. Construct sixty degrees. Bisect it to get thirty. Bisect thirty to get fifteen. And Seif's kite? Six steps of the radius round a circle. A perfect hexagon, and every angle is one hundred and twenty degrees. No protractor needed. Malak gives him his pencil back. Seif admits she was right, again."

**On screen:**
1. 0.0 s: Title "Recap"; three rows, each when said.
2. "Your turn": a card "Your turn: construct 15°".
3. "Pause the video": a brass arc closes above the card.
4. "Construct sixty degrees": "60° → 30° → 15°" built part by part.
5. "And Seif's kite": a hexagon kite with a tail at (960, 600); "no protractor" in `success`.

**Duration:** 36 s

---

**Total planned:** 26 + 30 + 26 + 40 + 28 + 30 + 40 + 36 = 256 seconds; the voice usually reads a little faster than the plan.
