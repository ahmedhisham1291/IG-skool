# Constructions, part 1: video script

- **Lesson:** Year 8, Unit 5 Angles and constructions, lesson 5.6 Constructions: part 1 (part 2 is the next lesson)
- **Target length:** about 4 minutes 30 seconds (8 scenes)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Construct the perpendicular bisector of a line segment and the bisector of an angle with a ruler and compasses.
  - Construct a triangle from three sides (SSS), two sides and the angle between them (SAS), and two angles and the side between them (ASA), and know when three lengths cannot make a triangle.
  - Explain why the bisector constructions work, using the rhombus and the kite.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook: Malak and Seif want to meet at a spot the same distance from both their houses; Seif says "halfway, the only one". The answer (every point on the perpendicular bisector, so Malak is right) comes in scene 8. Running gag: Seif changes the compass width halfway and his lines go astray. Everyday Egyptian examples: two houses by a park, a triangle flag for the school football team.
- **Characters (all invented):** Malak and Seif.
- **Pronunciation:** points are read as letters ("A B" for the segment AB). SSS, SAS and ASA are spoken as their words ("side, side, side").

**Canvas:** 1920 × 1080, background `paper`. Given lines `ink` 4 px; compass arcs `skyDeep` 4 px; the constructed line `brassDeep` 4 px. Every drawing is true to its labels: arcs are computed from their centres and radii, lengths in centimetres are drawn at 40 px per centimetre, and angles are drawn at their size. Nothing small in the corner zones (x < 520 or x > 1400, with y < 200 or y > 780). Every step that goes with words appears when they are said (`s.said`).

---

## Scene 1: Hook

**Narration:**
"Malak lives on one side of the park. Her friend Seif lives on the other side. They want to meet at a spot exactly the same distance from both houses. Easy, says Seif. Halfway, and that's the only one. Malak says there are lots more. Who is right? By the end, you will find every one of those spots, with just a ruler and compasses."

**On screen:**
1. 0.0 s: Title "Constructions" at (960, 96).
2. "Malak lives": house A at (640, 560); "Seif lives": house B at (1280, 560), labels under each.
3. "the same distance": the midpoint dot M with two equal `skyDeep` lines, "halfway" at "Halfway".
4. "lots more": three `brass` question marks on the line x = 960 above and below M.

**Duration:** 24 s

---

## Scene 2: The perpendicular bisector

**Narration:**
"Draw a line segment from Malak's house, A, to Seif's house, B. Open the compasses to more than half of A B. With the point on A, draw an arc above the line and an arc below it. Without changing the width, do the same from B. The arcs cross at two points. Join them. This line cuts A B in half at a right angle. It is the perpendicular bisector of A B. Every point on it is the same distance from A and from B."

**On screen:**
1. 0.0 s: Title; segment A (600, 560) to B (1240, 560) with labels.
2. "more than half": note "width more than half of AB" at (960, 200).
3. Arcs from A ("With the point on A") and from B ("do the same from B"), radius 400, computed.
4. "The arcs cross": dots P and Q. "Join them": the `brassDeep` line through P and Q.
5. "cuts A B in half at a right angle": tick marks on AM and MB and a right-angle mark at M.

**Duration:** 34 s

---

## Scene 3: The angle bisector

**Narration:**
"To bisect an angle, put the compass point on the corner, O. Draw an arc that crosses both arms. Now put the point on each crossing, and draw an arc inside the angle. Keep the same width for both! Seif changed his compasses between the two arcs. His line missed the middle completely. Join O to the point where the arcs meet. This line cuts the angle into two equal angles."

**On screen:**
1. 0.0 s: Title "The angle bisector"; angle AOB of 70° with O at (640, 760), arms 760 px long.
2. "Draw an arc that crosses both arms": arc radius 360 from O, crossings X and Y.
3. "draw an arc inside the angle": equal arcs from X and Y meeting at C.
4. "Seif changed his compasses": a `danger` note at (1250, 330), "Seif: two widths, wrong line", and his line drawn off the middle in `danger`.
5. "Join O": the `brassDeep` bisector OC; "two equal angles": "35°" and "35°".

**Duration:** 32 s

---

## Scene 4: Three sides

**Narration:**
"Now triangles. Malak designs a triangle flag for the school football team. Its sides are eight, six and five centimetres. Draw the longest side, eight centimetres. Open the compasses to six centimetres, and draw an arc from one end. Then five centimetres, from the other end. The arcs cross at the third corner. Join it to both ends. This is side, side, side. Every triangle with these three sides is exactly the same shape and size. Can any three lengths work? Try three, four and eight. The arcs never meet, because three plus four is less than eight."

**On screen:**
1. 0.0 s: Title "Side, side, side".
2. "Draw the longest side": AB = 8 cm at 40 px per cm, A (640, 720), B (960, 720).
3. "Open the compasses to six": arc radius 240 from A; "Then five": arc radius 200 from B; C where they cross; sides drawn.
4. "Try three, four and eight": on the right, a side of 8 cm (1040 to 1360, y 720) with arcs of 3 cm and 4 cm that do not meet; "3 + 4 < 8" in `danger`.

**Duration:** 40 s

---

## Scene 5: Two sides and the angle between

**Narration:**
"If you know two sides and the angle between them, that is side, angle, side. Draw the angle first, fifty degrees at A. Measure seven centimetres along one arm to mark B. Measure five centimetres along the other arm to mark C. Join B to C. The triangle is fixed. Careful: the angle must be between the two sides you know. With the angle somewhere else, you may get two different triangles, or none."

**On screen:**
1. 0.0 s: Title "Side, angle, side".
2. "fifty degrees at A": A at (700, 760), one arm along the line, the other at 50°, "50°".
3. "seven centimetres": B at 280 px along the base; "five centimetres": C at 200 px along the other arm.
4. "Join B to C": BC drawn; labels "7 cm" and "5 cm".

**Duration:** 24 s

---

## Scene 6: Two angles and the side between

**Narration:**
"If you know two angles and the side between them, that is angle, side, angle. Draw the side, nine centimetres. Draw an angle of forty degrees at one end. Draw an angle of sixty-five degrees at the other end. Where the two arms cross is the third corner. Check it with a protractor. The angles add up to one hundred and eighty degrees, so the third angle is seventy-five degrees. Use a sharp pencil and leave your construction lines on the drawing."

**On screen:**
1. 0.0 s: Title "Angle, side, angle".
2. "nine centimetres": PQ from (600, 760) to (960, 760), "9 cm".
3. "forty degrees": a ray from P at 40°, "40°"; "sixty-five degrees": a ray from Q at 65°, "65°".
4. "Where the two arms cross": R, computed as the crossing of the rays; the triangle drawn.
5. "leave your construction lines": a note at (1300, 400).

**Duration:** 28 s

---

## Scene 7: Why they work

**Narration:**
"Why does the perpendicular bisector work? The four arcs all have the same radius. So the four sides of A P B Q are equal. It is a rhombus. The diagonals of a rhombus cut each other in half, at right angles. For the angle bisector, O X equals O Y, and X C equals Y C. That shape is a kite. A kite's line of symmetry cuts its angle into two equal halves. Here is a surprise to try at home. Draw any triangle, and bisect all three of its sides. The three bisectors meet at one point! Bisect all three angles, and those lines meet at one point too."

**On screen:**
1. 0.0 s: Title "Why they work".
2. Left: the rhombus APBQ with four equal sides, tick marks on each side as said; its diagonals with a right-angle mark.
3. Right: the kite OXCY; "O X equals O Y": one tick each; "X C equals Y C": two ticks each; the symmetry line OC in `brassDeep`.

**Duration:** 30 s

---

## Scene 8: Recap and your turn

**Narration:**
"To recap. Compasses keep a distance the same, so never change the width halfway. Bisect a line or an angle with equal arcs. Build triangles from side, side, side, side, angle, side, or angle, side, angle. Your turn. Can you construct a triangle with sides five, six and twelve centimetres? Pause the video and think. No. Five plus six is eleven, which is less than twelve. And the meeting spot? Every point on the perpendicular bisector is the same distance from both houses. Halfway is just one of them. Malak was right, and Seif now owes her a juice."

**On screen:**
1. 0.0 s: Title "Recap"; three recap rows at x = 560 (left), each when said.
2. "Your turn": the rows go; a card with a brass edge: "Your turn: a triangle with sides 5 cm, 6 cm, 12 cm?"
3. "Pause the video": a brass arc closes above the card.
4. "Five plus six is eleven": "5 + 6 = 11 < 12: no triangle" in `danger`.
5. "And the meeting spot": the houses and the perpendicular bisector; equal `skyDeep` lines from three points on it; "Malak was right" in `success`.

**Duration:** 42 s

---

**Total planned:** 24 + 34 + 32 + 40 + 24 + 28 + 30 + 42 = 254 seconds; the voice usually reads a little faster than the plan.
