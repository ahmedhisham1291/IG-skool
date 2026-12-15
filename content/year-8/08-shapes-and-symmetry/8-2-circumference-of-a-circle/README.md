# Year 8, lesson 8.2: The circumference of a circle

This folder holds the complete lesson 8.2 "The circumference of a circle" of Year 8, Unit 8
Shapes and symmetry: `pack.json` is the lesson pack (notes with 10 worked examples, 44 questions
with worked solutions, a 14-question practice quiz and an 18-question exam of other questions,
30 marks, 30 minutes and 2 attempts, and 12 spare questions for the end-of-unit test); `diagrams/`
holds the 5 SVG pictures the notes use (the parts of a circle, rolling a circle one turn, pi for
every circle, the formula, and semicircles and quarter circles); `lab.html` is a self-contained
interactive lab (a circle on a centimetre grid with a draggable centre and radius handle, four
steps, Parts, Roll, Formula and Shapes, live cards for the radius, diameter and circumference,
a words-and-formulas list, then 6 guided practice challenges that report progress to the app);
and `video/script.md` is the plan for a narrated animation in 8 scenes (about 4 minutes 30
seconds) in the "lively lessons" style: how many of eight cousins fit round Grandma's round table,
with Marwan, whose answers always come out half size, and his sister Dina. The area of a circle is
lesson 8.3.

## Coverage

Checked against the owner's Year 8 learner's book, section "The circumference of a circle"
(pages 181 to 186), and the Year 9 book, section "Circumference and area of a circle" (page 140,
which recalls C = πd before the area). Ideas are in our own words; nothing is copied from the books.

- Parts of a circle: radius, diameter, circumference, semicircle; d = 2r (p. 181): video, scene 2;
  notes, key words and step 1; quiz (`c01`, `c02`, `c03`, `c04`); exam (`e01`).
- Circumference divided by diameter is the same for every circle, pi (p. 181): video, scene 2
  (string round a plate); notes, steps 2 and 3; quiz (`c09`); lab, Roll.
- π = 3.14159..., approximate and accurate values, 3.14, 3.142, 22/7 and the π key; which value is
  closest; use the value a question gives (pp. 181 to 183): video, scene 3; notes, step 3, example
  8, common mistake 6; quiz (`c05`, `c13`, `c15`); exam (`e05`, `e21`).
- C = πd and C = 2πr, from a diameter or a radius (pp. 181 to 183): video, scene 4; notes, step 4,
  examples 1 and 2; quiz and exam; lab, Formula.
- Rounding to decimal places and to significant figures (pp. 182 to 184): notes, step 4; quiz
  (`c08`, `c13`); exam (`e06`, `e07`, `e19`).
- Checking with an estimate (Year 9 p. 143, used here for the circumference): video, scene 5;
  notes, step 4.
- Making d or r the subject: d = C ÷ π, r = C ÷ 2π, two methods (p. 184): video, scene 6; notes,
  step 5, example 5; quiz (`c10`); exam (`e09`, `e19`); spares (`e08`, `e17`, `s04`); lab.
- Answers to the nearest millimetre, and "show that" (pp. 184 to 185): notes, step 5, example 9;
  spare (`s08`).
- Perimeter of a semicircle and of a quarter circle (p. 185): video, scene 7 and your turn;
  notes, step 6, examples 6 and 7; quiz (`c11`); exam (`e11`, `e12`, `e15`); lab, Shapes.
- Comparing the perimeters of a semicircle and a quarter circle (p. 185): exam (`e20`).
- Perimeter of compound shapes (p. 186): notes, step 6, example 10; exam (`e16`); spare (`s09`).
- Circumference in context: distance travelled by a wheel, people round a table (beyond the
  section's exercises, kept): notes, examples 3 and 4; video, scene 4; exam (`e10`, `e14`).

The book section fits in one lesson: the video teaches the core (pi, its values, both formulas, an
estimate check, working backwards, parts of a circle) and the notes carry the rest.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams, the lab and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the owner's ElevenLabs
  plan.
