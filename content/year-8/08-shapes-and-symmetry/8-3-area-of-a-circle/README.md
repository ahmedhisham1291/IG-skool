# Year 8, lesson 8.3: The area of a circle

This folder holds the complete lesson 8.3 "The area of a circle" of Year 8, Unit 8 Shapes and
symmetry (the Year 9 topic, placed in Year 8 by the owner's decision): `pack.json` is the lesson
pack (notes with 9 worked examples, 43 questions with worked solutions, a 15-question practice quiz,
an 18-question exam of other questions, 30 marks, 30 minutes and 2 attempts, and 10 spare questions
for the end-of-unit test); `diagrams/` holds the 5 SVG pictures the notes use (the parts of a circle,
a circle against squares of side r, slices laid out as a near-rectangle, a semicircle and a quarter
circle, and a window made of a rectangle and a semicircle); `lab.html` is a self-contained
interactive lab (four steps, Measure, Slices, Parts and Shapes, then 6 guided practice challenges
that report progress to the app); and `video/script.md` is the plan for a narrated animation in 8
scenes (about 4 minutes 30 seconds) in the "lively lessons" style: Hazem and his sister Nada choose
between a round konafa tray 30 cm across and a square one with 27 cm sides, and Hazem's formula
slips are the running gag.

## Coverage

Checked against the owner's Year 9 learner's book, section "Circumference and area of a circle"
(pages 140 to 146). The circumference part is lesson 8.2. Ideas are in our own words; nothing is
copied from the book.

- A = πr², why it works (squares of side r, slices into a near-rectangle): video, scenes 2 and 3;
  notes, steps 2 and 3; quiz (`q03`, `q07`); lab, Slices.
- Area from the radius and from the diameter (halve first), A = πd²/4 (pp. 140, 143): video, scene 4
  and your turn; notes, step 4; quiz (`q04` to `q06`, `q13`); exam (`e02` to `e04`).
- Values of π: 3.14, 3.142, 22/7 and the π key; use the value given (p. 141): video, scene 6;
  notes, step 4; quiz (`q14`).
- Percentage difference between accurate and approximate answers (p. 142): notes, step 4; spare
  (`s07`).
- Rounding to decimal places and significant figures; answers in terms of π, with their advantage
  (pp. 141 to 146): video, scenes 4 and 6; notes, step 4; quiz and exam.
- Finding and explaining mistakes: squaring πr, 2r in place of r², the diameter in πr² (p. 142):
  video, scenes 5 and 8; notes, common mistakes 1 to 3; quiz (`q15`); exam (`e13`).
- Estimate first, then check the accurate answer (p. 143): video, scene 5; notes, step 4.
- Area and circumference of the same circle (p. 143): notes, step 1; quiz (`q01`, `q02`); exam
  (`e01`, `e07`).
- Area and perimeter of semicircles and quarter circles (pp. 143 to 144): video, scene 7; notes,
  step 6; quiz (`q08`, `q09`, `q12`); exam (`e05`, `e08`, `e11`, `e12`); spare (`s04`).
- Comparing the areas of a semicircle and a quarter circle (p. 144): exam (`e20`).
- Radius from an area, r = √(A ÷ π), two methods (pp. 144 to 145): video, scene 6; notes, step 5;
  exam (`e06`, `e09`); spare (`s05`).
- Circumference from an area, and area from a circumference (p. 145): notes, step 5, example 8;
  exam (`e10`, `e19`).
- "Show that" in terms of π (p. 146): notes, example 9; spare (`s08`).
- Shapes made of parts (beyond the section's exercises, kept): video, scene 7; notes, step 7;
  exam (`e14`, `e16`, `e17`); spare (`s06`); lab.
- Matching questions to answers by estimating (p. 145): practised through the estimate check in
  the video and notes; no card-matching question.

The section fits in one lesson: the video teaches the core (why πr², using it, the classic mistakes
with an estimate check, exact answers and values of π, working backwards, parts of a circle) and the
notes carry the rest.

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
