# Year 8, lesson 5.6: Constructions, part 1

This folder holds lesson 5.6 "Constructions: part 1" of Year 8, Unit 5 Angles and constructions.
The book section was too big for one video, so it is split in two lessons (the owner's rule of
15 Dec 2026): this part teaches the perpendicular bisector, the angle bisector and triangles from
SSS, SAS and ASA; part 2 (`5-6-constructions-part-2`) teaches perpendiculars from and at a point,
right-angled triangles (RHS), angles of 60°, 30° and 45°, and regular polygons in a circle.
`pack.json` is the lesson pack: notes in five steps with 6 worked examples, 38 questions with
worked solutions, a 14-question practice quiz, a 20-question exam of other questions (30 marks, 30
minutes, 2 attempts) and 4 spare questions. `diagrams/` holds the 4 SVG pictures the notes use (the
perpendicular bisector, the angle bisector, a triangle from three sides, the rhombus and the kite),
each with its PNG. `lab.html` is a self-contained lab on a grid with draggable points and compass
sliders (Bisect a line, Bisect an angle, Triangles and Perpendiculars, then 6 practice
challenges); its Perpendiculars stage previews part 2. `video/script.md` and `video/scenes.js` are
a narrated animation in 8 scenes.

## Coverage

Checked against the owner's Year 8 learner's book, section "Constructions" (pages 115 to 122). The
Year 9 section "Constructions" (pages 114 to 118) and the right-angled triangle (RHS) of the Year 8
section are in part 2. Ideas are in our own words; nothing is copied from the book.

- Construct a triangle from two angles and the side between them (ASA) (p. 116): video, scene 6; notes, step 3 and example 5; quiz `c15`; exam `e20`, `e21`.
- Construct a triangle from two sides and the angle between them (SAS), with the angle between the sides (p. 116; Activity p. 121): video, scene 5; notes, step 3 and example 4; quiz `c16`; exam `e20`, `e22`, `e23`.
- Construct a triangle from three sides (SSS), and when three lengths cannot make a triangle (p. 117; Q6, Q7 and Q10, p. 121): video, scene 4; notes, step 3 and example 3; quiz `c08`, `c09`, `c14`, `s05`; exam `e06`, `e07`, `e15`; lab, Triangles.
- The perpendicular bisector of a line segment, with the compass width more than half the segment (p. 118): video, scene 2; notes, step 1 and example 1; quiz `c01`, `c02`, `c04`, `c05`, `c07`; exam `e01`, `e03`, `e05`, `e10`, `e19`, `e24`; lab, Bisect a line.
- The bisector of an angle, keeping the compass width (p. 119): video, scene 3; notes, step 2 and example 2; quiz `c03`, `c06`, `c12`; exam `e02`, `e09`, `e12`, `e17`, `s07`; lab, Bisect an angle.
- Leave construction lines on the drawing (p. 119): video, scene 6; notes, steps 3 and common mistakes.
- Bisectors inside a triangle: the perpendicular bisectors of the sides meet at one point, and so do the angle bisectors (p. 122, Q11 and Q12; Q9 and Q11 use a bisector inside a drawn triangle): video, scene 7; notes, step 4 and example 6; exam `e25`.
- Why the constructions work (rhombus and kite): video, scene 7; notes, step 5; exam `e17`.
- Key words (arc, bisector, construct, perpendicular, SSS, SAS, ASA): notes, key words. The key word hypotenuse is in part 2, with RHS.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams, the lab and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer", under the owner's ElevenLabs
  plan.
