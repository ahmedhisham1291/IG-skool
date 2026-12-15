# Year 8, lesson 8.1: Quadrilaterals and polygons

This folder holds the complete lesson 8.1 "Quadrilaterals and polygons" of Year 8, Unit 8 Shapes
and symmetry: `pack.json` is the lesson pack (notes with 8 worked examples, 46 questions with
worked solutions, a 16-question practice quiz and a 20-question exam of other questions, 30 marks,
30 minutes and 2 attempts, and 10 spare questions for the end-of-unit test); `diagrams/` holds the
7 SVG pictures the notes use (polygon names, the angle sum of a quadrilateral, the seven special
quadrilaterals with their marks, their diagonals, lines of symmetry, the hierarchy of
quadrilaterals, and a parallelogram on a coordinate grid); `lab.html` is a self-contained
interactive lab (a quadrilateral with four draggable corners on a grid whose name changes as it
moves, in four steps, Sides and angles, Diagonals, Symmetry and Regular polygons, then 6 guided
practice challenges that report progress to the app); and `video/script.md` is the plan for a
narrated animation in 8 scenes (about 4 minutes 45 seconds), in the "lively lessons" style: Rana
and her brother Tarek play "guess my shape" on the road to Alexandria, and Tarek always shouts
"square" before the clues prove it.

Definitions used: a trapezium has exactly one pair of parallel sides (so a parallelogram is not
called a trapezium; the notes and the video say that some hierarchy charts use "at least one pair",
and to follow the chart a question gives); a kite has two pairs of equal adjacent sides (so a
rhombus is a special kite). The lab and the questions always ask for the most exact name.

## Coverage

Checked against the owner's Year 8 learner's book, section "Quadrilaterals and polygons" (pages
174 to 180). The Year 9 book does not continue this topic. Ideas are in our own words; nothing is
copied from the book.

- Side length and symmetry of a regular polygon: equal sides, lines of symmetry, order of
  rotational symmetry (pp. 174 to 175): video, scenes 2 and 3; notes, steps 1 and 5, example 1;
  quiz (hexagon lines, octagon order); exam (nonagon lines, hendecagon order); lab, Regular
  polygons.
- Names of regular polygons from the pentagon to the decagon, and the hendecagon (11) and the
  dodecagon (12) (pp. 176): video, scene 2; notes, step 1; quiz (8 and 12 sides); exam (10 sides,
  hendecagon).
- Number of sides = number of lines of symmetry = order of rotational symmetry, and working back
  from lines or order to sides (p. 176): video, scene 3; notes, step 5; exam (`e14`, `e22`); spare
  (`s05`).
- Regular and irregular; a rhombus that is not a square is not regular (p. 174): video, scene 2;
  notes, step 1 and common mistake 1; quiz (`q03`).
- The seven quadrilaterals: square, rectangle, parallelogram, rhombus, kite, trapezium, isosceles
  trapezium (p. 174): video, scenes 4 and 5; notes, step 3; lab.
- Properties of sides and angles: pairs of equal sides, pairs of parallel sides, right angles,
  equal angles, for all seven (pp. 175 to 178): video, scenes 4 and 5; notes, step 3, example 3;
  quiz (`q06`, `q10`, `q16`); exam (`e08`, `e09`, `e13`, `e16`).
- True or false statements about the sides and angles of a lettered shape (pp. 176, 178): notes,
  step 3; quiz (`q16`).
- Is a square a rectangle, is a rhombus a kite, and the like (pp. 177 to 178): video, scene 6;
  notes, step 6, example 8; quiz (`q12`, `q14`).
- Enough information to name a shape (pp. 177, 179): video, scenes 1 and 7 (the hook and its
  payoff); notes, step 6 ("Enough clues?"), examples 6 and 7, common mistake 6; exam (`e18`,
  `e21`).
- Sorting quadrilaterals with a yes or no flow chart (p. 179): notes, step 6; spare (`s08`).
- Hierarchy of quadrilaterals, a shape below is a special case of the one above, key word
  "hierarchy" (pp. 174, 180): video, scene 6; notes, key words, step 6 with the family-tree
  diagram, example 8; quiz (`q14`). Trapezium: the book's property list and flow chart use one
  pair of parallel sides, its chart puts the parallelogram under the trapezium; the lesson keeps
  "exactly one pair" and says to follow a chart that a question gives (video scene 6, notes step 6).

Beyond the book section (kept from the earlier lesson, taught in the notes): the angle sum of a
quadrilateral, the diagonals, rotational symmetry of each quadrilateral, and naming a
quadrilateral from coordinates. The book section fits in one lesson: the video teaches the core
(names, regular polygons and their symmetry, the properties, the hierarchy and enough clues) and the
notes carry the rest.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams, the lab and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the
  owner's ElevenLabs plan.
