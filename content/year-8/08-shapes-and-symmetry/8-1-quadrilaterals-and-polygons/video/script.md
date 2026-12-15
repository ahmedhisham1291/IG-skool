# Quadrilaterals and polygons: video script

- **Lesson:** Year 8, Unit 8 Shapes and symmetry, lesson 8.1 Quadrilaterals and polygons
- **Target length:** about 4 minutes 45 seconds (8 scenes, 285 seconds, about 690 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Name polygons up to the decagon and tell regular from irregular polygons.
  - Read the marks on a diagram and use the angle sum of a quadrilateral, 360 degrees.
  - Describe the special quadrilaterals by their sides, angles and diagonals, and see how the
    families fit together (every square is a rectangle and a rhombus).
  - Find lines of symmetry and the order of rotational symmetry of quadrilaterals and regular
    polygons.
  - Name a quadrilateral from the coordinates of its vertices.
- **Pronunciation:** none needed. Vertex names are written with a space ("A B") so that the voice
  reads two letters.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Shapes are drawn with a 4 px `ink` stroke and a
  `surface` or `tile` fill. Ticks are short `ink` strokes, parallel marks are `sky-deep` chevrons,
  lines of symmetry are dashed `brass-deep`, diagonals `sky-deep`.
- Titles and numbers in Jost 500, words in Inter. Sentence case.
- Labels sit outside shapes and between grid lines, never on a line. Nothing small in the four
  corner zones of section 9 of the content brief.
- Motion 260 ms ease-out for moves, 300 ms for fades. Nothing loops. One brass arc at the very end
  closes over 600 ms.
- Grid: x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"In a tile shop in Khan el-Khalili, the owner sorts his tiles into boxes. One box says square. One
says rhombus. One says kite. But some tiles look very alike. How can you tell a rhombus from a
square, or a kite from a rhombus, without guessing? Today we learn the exact names of flat shapes,
and the clues that prove each name."

**On screen:**
1. 0.0 s: the title "Quadrilaterals and polygons" at (960, 130), Jost 60 px.
2. At "One box says square": a square tile at (480, 470); at "rhombus" a rhombus at (840, 470);
   at "kite" a kite at (1200, 470); a rectangle at (1530, 470) follows at "some tiles".
3. Under each tile its box label in `muted`, Inter 34 px, at y = 650, each with a question mark.
4. At "How can you tell": the question "Rhombus or square? Kite or rhombus?" at (960, 820),
   Jost 44 px.
5. At "the clues that prove": a brass underline under the question.

**Duration:** 26 seconds

## Scene 2: Naming polygons

**Narration:**
"A polygon is a flat, closed shape with straight sides. We name it by counting its sides. Three
sides make a triangle. Four make a quadrilateral. Then come the pentagon with five, the hexagon
with six, the heptagon with seven, the octagon with eight, the nonagon with nine, and the decagon
with ten. A polygon is regular when all its sides are equal and all its angles are equal. If
either one fails, the polygon is irregular."

**On screen:**
1. 0.0 s: the heading "Polygons" at (960, 130), Jost 56 px.
2. Each polygon pops in when its name is said, in two rows of four (columns x = 600, 840, 1080,
   1320; rows y = 300 and 590), `tile` fill, with its name under it (Inter 32 px) and its number of
   sides in `muted`.
3. At "A polygon is regular": the rows fade; a regular hexagon at (680, 460) labelled "regular"
   in `success`, and a stretched hexagon at (1240, 460) labelled "irregular" in `danger`.
4. At "all its sides are equal": the rule "Regular: equal sides and equal angles" at (960, 740),
   Jost 40 px.

**Duration:** 36 seconds

## Scene 3: Marks and the angle sum

**Narration:**
"On a diagram, small ticks show equal sides. Matching arrows show parallel sides, which never
meet. A small square in a corner shows a right angle. Now draw a diagonal across any
quadrilateral. It cuts the shape into two triangles. The angles of each triangle add up to one
hundred and eighty degrees. So the four angles of a quadrilateral add up to three hundred and
sixty degrees."

**On screen:**
1. 0.0 s: a parallelogram at (720, 420) and an L-shaped corner at (1300, 420).
2. At "small ticks": one tick on each long side, two on each short side; label "equal sides" at
   (720, 620).
3. At "Matching arrows": `sky-deep` chevrons on the parallel sides; label "parallel sides" at
   (720, 680).
4. At "A small square": the right-angle mark in the corner; label "right angle" at (1300, 620).
5. At "Now draw a diagonal": the first group fades; quadrilateral ABCD at the centre; the dashed
   `brass` diagonal AC draws on.
6. At "two triangles": the two triangles fill `successSoft` and `tile`.
7. At "one hundred and eighty": "180°" appears in each triangle.
8. At "three hundred and sixty": "180° + 180° = 360°" at (960, 860), Jost 56 px, in a hairline box.

**Duration:** 34 seconds

## Scene 4: The parallelogram family

**Narration:**
"Start with a parallelogram. Its opposite sides are equal and parallel, and its opposite angles
are equal. Give it four right angles, and it becomes a rectangle. Make all four sides equal
instead, and it becomes a rhombus. Do both, and you get a square. So every square is a rectangle,
and every square is a rhombus too. But most rectangles are not squares. When you name a shape,
give the most exact name."

**On screen:**
1. 0.0 s: a parallelogram at (960, 220) with its name under it at (960, 320).
2. At "four right angles": an arrow down-left to a rectangle at (600, 520), label "four right
   angles" beside the arrow; name under the rectangle.
3. At "all four sides equal": an arrow down-right to a rhombus at (1320, 520), label "four equal
   sides"; name under it.
4. At "Do both": arrows from both into a square at (960, 760); its name under it at (960, 880).
5. At "every square is a rectangle": the square's outline turns `brass` and pulses.
6. At "most exact name": a brass box round the square and its name.

**Duration:** 36 seconds

## Scene 5: Kites, trapeziums and diagonals

**Narration:**
"A kite has two pairs of equal sides, and each pair sits side by side. A trapezium has exactly one
pair of parallel sides. If its two sloping sides are equal, it is an isosceles trapezium. The
diagonals are strong clues. In a rectangle they are equal. In a rhombus they cut each other in half
at right angles. In a kite they cross at right angles, but only one is cut in half. In a square,
all three are true."

**On screen:**
1. 0.0 s: a kite at (520, 420) with ticks, name under it.
2. At "A trapezium has": a trapezium at (960, 420) with `sky-deep` chevrons; at "isosceles
   trapezium" one at (1400, 420) with ticks on its sloping sides.
3. At "The diagonals are": the row fades; a rectangle, a rhombus, a kite and a square at
   x = 480, 800, 1120, 1440 (y = 400), each with `sky-deep` diagonals that draw on when it is
   named, and a caption under it (y = 600 and 650): "equal"; "cut in half", "at right angles";
   "at right angles", "one cut in half"; "all three".

**Duration:** 36 seconds

## Scene 6: Symmetry

**Narration:**
"Fold a shape along a line of symmetry, and the two halves match. A rectangle has two lines. A kite
has one. A parallelogram has none, even along its diagonals. Now turn a shape about its centre.
Count how many times it fits in one full turn. That is its order of rotational symmetry. A
parallelogram fits twice, so its order is two. A kite fits only once, so its order is one. A
regular polygon has as many lines of symmetry as it has sides, and the same order. A regular
hexagon has six lines and order six."

**On screen:**
1. 0.0 s: a rectangle at (520, 400), a kite at (960, 400), a parallelogram at (1400, 400).
2. Dashed lines of symmetry draw on as each shape is named; counts under each (y = 600): "2
   lines", "1 line", "no lines".
3. At "Now turn a shape": the row fades; a parallelogram at (700, 430) with a dashed `brass` copy
   that turns half a turn about its centre, then on to a full turn; "order 2" under it at "order is
   two". A kite at (1240, 430) with its copy turning a full turn; "order 1" at "order is one".
4. At "A regular polygon has": both fade; a regular hexagon at (960, 430) with its six dashed
   lines drawing on; "6 lines, order 6" at (960, 700) at "six lines".

**Duration:** 41 seconds

## Scene 7: Worked example on a grid

**Narration:**
"Let us name a shape on a grid. Plot A at one, one. B at five, one. C at six, four. And D at two,
four. Now count the moves along each side. A B goes four right, and so does D C. A D goes one right
and three up, and so does B C. Two pairs of equal, parallel sides: a parallelogram. There is no
right angle, so it is not a rectangle. A D is shorter than four, so it is not a rhombus. Its exact
name is parallelogram."

**On screen:**
1. 0.0 s: a grid from 0 to 7 across and 0 to 5 up, unit 100 px, origin at (560, 860), with its
   numbers; the heading "Name the shape" at (1600, 300).
2. The four points pop in as they are said, each with its letter in the grid square beside it;
   the coordinates are listed on the right at x = 1330, y = 360 to 570.
3. At "Now count the moves": the list is replaced by the moves, each side turning `sky-deep` or
   `brass` as it is read.
4. At "a parallelogram": the shape fills `tile`; "parallelogram" at (1600, 680) in a brass box.
5. At "no right angle" and "shorter than four": two short notes at (1600, 740) and on the grid.

**Duration:** 36 seconds

## Scene 8: Common mistakes and summary

**Narration:**
"Watch out for three mistakes. A rhombus that is not a square is not regular, because its angles are not all equal. A
square standing on a corner is still a square. And the lowest order of rotational symmetry is one,
not zero. So, remember. Name a polygon by its number of sides. The angles of a quadrilateral add up
to three hundred and sixty degrees. Use sides, angles, diagonals and symmetry to find the most
exact name. Now your turn. Pause the video. A quadrilateral has exactly one pair of parallel
sides and one line of symmetry. What is it?"

**On screen:**
1. 0.0 s: the heading "Watch out" at (960, 140).
2. Three rows at x = 300, y = 300, 420 and 540, each with a small drawing on the right (a rhombus,
   a square on its corner, "order 1") as the mistake is said. The first row reads "A rhombus that is
   not a square is not regular."
3. At "So, remember": the rows fade; three summary lines at y = 300, 400 and 500.
4. At "Now your turn": a `brass`-bordered card at (960, 560) with the question "One pair of
   parallel sides and one line of symmetry: which quadrilateral?".
5. At "Pause the video": a pause icon at (1640, 560) and a thin `brass` arc that closes once
   around it over 600 ms.
6. The answer is not shown (an isosceles trapezium).

**Duration:** 40 seconds

## Timing check

| Scene | Seconds |
| ----- | ------- |
| 1     | 26      |
| 2     | 36      |
| 3     | 34      |
| 4     | 36      |
| 5     | 36      |
| 6     | 41      |
| 7     | 36      |
| 8     | 40      |
| Total | 285     |

Total about 4 minutes 45 seconds, inside the 4 to 5 minute target.
