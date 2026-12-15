# Enlarging shapes: video script

- **Lesson:** Year 8, Unit 14 Position and transformation, lesson 14.9 Enlarging shapes, with the
  matching Year 9 section taught in the same lesson (a centre inside the shape, describing an
  enlargement, perimeter and area); scale factors that are fractions go beyond the books and stay
  (the owner's choice)
- **Target length:** 4 to 5 minutes (8 scenes, about 3 700 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4)
- **Learning objectives:**
  - Enlarge a shape on a grid from a centre of enlargement by a whole-number scale factor, by
    counting the moves from the centre.
  - Know that lengths are multiplied by the scale factor and angles stay the same.
  - Use a centre outside, on (an invariant point) or inside the shape.
  - Describe an enlargement by its scale factor and its centre, found with ray lines.
  - Know that the perimeter is multiplied by k and the area by k squared.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook is
  Yara's team flag that must go onto a sports-day banner three times as big and in the right
  place; scene 3 shows how, and the "Your turn" places a corner. Running gag: Sherif adds where
  he should multiply (scene 2: a squashed rectangle; scene 7: area 18 instead of 54), and finds a
  shrinking enlargement unfair. Every number is exact; the humour never changes the maths.
- **Characters (all invented):** Yara and her brother Sherif. They appear in no other lesson.
- **Pronunciation:** none needed. Coordinates are read "two, one".

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Every point comes from its grid coordinates, and every
  image corner is computed as centre + k × (corner − centre). Filled shapes are on the lower
  layer, under every label.
- The object is filled `tile` with an `ink` outline; the image has a `brassDeep` outline; the
  centre is a `brass` dot; rays are dashed `muted` lines.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said. One brass arc
  in the last scene is the only decoration.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).

## Scene 1: Hook

**Narration:**
Yara is painting a banner for her class football team before sports day. Her team logo is a little flag that is three squares long in her notebook. On the banner it must be exactly three times as big, and in exactly the right place. Her brother Sherif says that is easy, just add three to every side. By the end of this video, you will know why Sherif's flag comes out the wrong shape, and how to place Yara's.

**On screen:**
1. 0.0 s: "Enlarging shapes" at (960, 130); a small grid (70 px squares, origin at (300, 640)) with Yara's flag, the triangle (1, 1), (4, 2), (1, 3), and "3 squares" under it.
2. With "three times as big": a card at (1180, 330): "On the banner: 3 times as big, in exactly the right place".
3. With "just add three to every side": "Sherif: “add 3 to every side!”" in muted at (1180, 520).
4. With "how to place": a brass question mark at (1180, 650).

**Duration:** 30 s

## Scene 2: Multiply, do not add

**Narration:**
An enlargement makes a copy where every length is multiplied by the same number, called the scale factor. The angles do not change, so the image is the same shape as the object, only bigger. Take a rectangle two squares long and one square tall. With scale factor three, it becomes six squares by three squares. Sherif adds three instead and gets five by four, which is nearly a square. Adding changes the shape, but multiplying keeps it.

**On screen:**
1. 0.0 s: "Multiply, do not add" at (960, 130); a grid 18 by 5 of 52 px squares, origin at (500, 620).
2. With "Take a rectangle": the 2 by 1 rectangle at (1, 1) and "2 by 1".
3. With "With scale factor three": the 6 by 3 rectangle at (5, 1); with "six squares by three squares": "× 3: 6 by 3".
4. With "Sherif adds three instead": a 5 by 4 rectangle at (13, 1) in danger; with "gets five by four": "+ 3: 5 by 4".
5. With "multiplying keeps it": "same shape: angles stay, lengths × scale factor" at (960, 730).

**Duration:** 32 s

## Scene 3: Count the moves

**Narration:**
The centre of enlargement fixes where the image goes. On a grid, count the moves from the centre to each corner, then multiply them by the scale factor. Here the centre is at two, one, and a corner is at four, two. That is two squares right and one square up. With scale factor three, the image corner is six right and three up from the centre, at eight, four. Do the same for every corner, and lines through matching corners all meet at the centre.

**On screen:**
1. 0.0 s: "Count the moves" at (960, 130); a grid 11 by 7 of 70 px squares, origin at (380, 720); the triangle (4, 2), (5, 2), (4, 3).
2. With "the centre is at two, one": the brass centre at (2, 1).
3. With "two squares right": arrows 2 right and 1 up from the centre to (4, 2); with "six right and three up": "(2, 1) × 3 = (6, 3)" at (1260, 320).
4. With "at eight, four": the image corner (8, 4) and "→ (8, 4)" at (1260, 400).
5. With "Do the same for every corner": the image corners (11, 4) and (8, 7) and the image triangle; with "all meet at the centre": dashed rays through matching corners from the centre.

**Duration:** 34 s

## Scene 4: Where the centre can be

**Narration:**
The centre does not have to be outside the shape. If it sits on a corner, that corner does not move at all, so it is called an invariant point. If the centre is inside the shape, the image grows around it on every side, like a photo you zoom into on a phone. The method is exactly the same, so count the moves from the centre and multiply them. When the centre is the origin, zero, zero, you can simply multiply each coordinate by the scale factor, but from any other centre that shortcut gives the wrong answer.

**On screen:**
1. 0.0 s: "Where the centre can be" at (960, 130); two grids of 60 px squares, origins (260, 680) and (760, 680); a 2 by 2 square at (1, 1) on the first.
2. With "If it sits on a corner": the centre on the corner (1, 1) and the image, a 4 by 4 square from (1, 1); with "called an invariant point": "invariant point" by (1, 1).
3. With "If the centre is inside the shape": the triangle (2, 2), (4, 2), (3, 4) on the second grid and the centre (3, 2.5) inside it; with "grows around it on every side": the image with scale factor 2, (1, 1.5), (5, 1.5), (3, 5.5).
4. With "When the centre is the origin": "centre (0, 0): (2, 1) × 3 = (6, 3)" at (1260, 320); with "that shortcut gives the wrong answer": "other centres: do not multiply the coordinates" in danger at (1260, 420).

**Duration:** 38 s

## Scene 5: Describe it fully

**Narration:**
To describe an enlargement fully, you must give two things, the scale factor and the centre. Here one side of the object is two squares long, and the matching side of the image is six squares. Six divided by two is three, so the scale factor is three. Now draw lines through each pair of matching corners. They cross at one, one, so this is an enlargement with scale factor three, centre one, one.

**On screen:**
1. 0.0 s: "Describe it fully" at (960, 130); a grid 11 by 8 of 58 px squares, origin at (260, 720); the object (2, 2), (4, 2), (2, 3) and its image (4, 4), (10, 4), (4, 7).
2. With "two squares long": the side from (2, 2) to (4, 2) is marked; with "the image is six squares": the side from (4, 4) to (10, 4).
3. With "Six divided by two is three": "6 ÷ 2 = 3" at (1240, 320).
4. With "draw lines through each pair": dashed rays through matching corners; with "They cross at one, one": the brass centre at (1, 1); with "scale factor three, centre one, one": "scale factor 3, centre (1, 1)" in success at (1240, 420).

**Duration:** 32 s

## Scene 6: Scale factor one half

**Narration:**
A scale factor can also be a fraction, and then the image comes out smaller. With scale factor one half, every move from the centre is halved, and so is every length. A side of eight squares becomes a side of four squares, and the lines through matching corners still meet at the centre. It is still called an enlargement, even though the shape shrinks, which Sherif finds very unfair.

**On screen:**
1. 0.0 s: "Scale factor ½" at (960, 130); a grid 11 by 7 of 64 px squares, origin at (300, 700); the 8 by 2 rectangle from (2, 4) and "8 squares"; the centre at (0, 0).
2. With "every move from the centre is halved": the image corners (1, 2), (5, 2), (5, 3), (1, 3) and the image rectangle; with "a side of four squares": "4 squares".
3. With "still meet at the centre": dashed rays from the centre through matching corners.
4. With "It is still called an enlargement": "still an enlargement" at (1360, 320); with "very unfair": "Sherif: “unfair!”" in muted.

**Duration:** 30 s

## Scene 7: Perimeter and area

**Narration:**
What happens to the perimeter and the area? Take a rectangle three squares by two squares. Its perimeter is ten and its area is six squares. With scale factor three, the image is nine by six. Its perimeter is thirty, which is three times as much. Its area is fifty-four, which is nine times as much, because the length and the width were both multiplied by three. Sherif guessed eighteen, so he would buy only a third of the paint that Yara needs.

**On screen:**
1. 0.0 s: "Perimeter and area" at (960, 130); a grid 10 by 7 of 60 px squares, origin at (260, 680); the 3 by 2 rectangle from (1, 1) and the centre (1, 1).
2. With "Its perimeter is ten": "P = 10, A = 6" at (1200, 280).
3. With "the image is nine by six": the image, a 9 by 6 rectangle from (1, 1).
4. With "Its perimeter is thirty": "P = 30 = 10 × 3" at (1200, 370); with "Its area is fifty-four": "A = 54 = 6 × 3²" at (1200, 460).
5. With "Sherif guessed eighteen": "Sherif: area 18?" in muted at (1200, 560); with "a third of the paint": struck through.

**Duration:** 34 s

## Scene 8: Summary and your turn

**Narration:**
To sum up, an enlargement multiplies every length by the scale factor and keeps every angle the same. Count the moves from the centre and multiply them. Describe an enlargement with its scale factor and its centre. The perimeter is multiplied by the scale factor, and the area by the scale factor squared. Here is your turn, with the centre at zero, two, a corner at two, three, and scale factor three. Where does that corner go after the enlargement? Pause the video now and work it out. The moves are two right and one up, which become six right and three up, so the corner goes to six, five. And this time, Yara's flag fits her banner perfectly.

**On screen:**
1. 0.0 s: "Summary" at (960, 150).
2. Four rows at x = 330, y = 240 to 438, each with a brass dot, as they are said: "lengths × scale factor, angles the same", "count the moves from the centre, then multiply", "describe: scale factor and centre", "perimeter × k, area × k²".
3. With "Here is your turn": a card at (960, 560): "Your turn: centre (0, 2), corner (2, 3), scale factor 3. Where does the corner go?"
4. With "Pause the video": the brass arc at (1660, 560).
5. With "become six right and three up": "(2, 1) × 3 = (6, 3)" at (700, 690); with "the corner goes to six, five": "(0, 2) + (6, 3) = (6, 5)" in success at (1220, 690).

**Duration:** 48 s

**Total:** 30 + 32 + 34 + 38 + 32 + 30 + 34 + 48 = 278 s planned.
