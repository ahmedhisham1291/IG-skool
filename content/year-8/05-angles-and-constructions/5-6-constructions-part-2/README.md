# Year 8, lesson 5.6: Constructions, part 2

This folder holds lesson "Constructions: part 2" of Year 8, Unit 5 Angles and constructions. It
follows part 1 (`5-6-constructions`); the book section was too big for one video, so it is split
in two lessons (the owner's rule of 15 Dec 2026). This part teaches the perpendicular from a point
and at a point on a line, right-angled triangles from the right angle, hypotenuse and a side
(RHS), angles of 60°, 30°, 45° and angles built from them, and regular polygons inscribed in a
circle. `pack.json` is the lesson pack: notes in five steps with 6 worked examples, 33 questions
with worked solutions, an 11-question practice quiz, a 21-question exam (30 marks, 30 minutes, 2
attempts) and 1 spare question. Ten questions moved here from part 1 with their refs unchanged,
because this part now teaches them. `diagrams/` holds 4 SVG pictures with their PNGs (the
perpendicular from a point, the perpendicular at a point, an RHS triangle, and 60° with a hexagon
in a circle). `lab.src.html` is one lab over everything this video
teaches: right angles, the right-angled triangle, 30° and 135°, regular polygons, then mixed
practice. `video/script.md` and `video/scenes.js` are a narrated
animation in 8 scenes.

## Coverage

Checked against the owner's Year 8 learner's book, section "Constructions" (pages 115 to 122,
the RHS case), and the Year 9 learner's book, section "Constructions" (pages 114 to 118). Ideas
are in our own words; nothing is copied from the books.

- The perpendicular from a point to a line, the shortest distance (Year 9 p. 114, "you know how to construct a perpendicular"): video, scene 2; notes, step 1 and examples 1 and 2; quiz `c10`; exam `e08`, `e13`, `e18`; spare `s06`.
- The perpendicular at a point on a line: video, scene 3; notes, step 2; quiz `c11`, `c13`; exam `e04`, `e14`, `e16`.
- The hypotenuse, and a right-angled triangle from the right angle, the hypotenuse and one side, RHS (Y8 pp. 115 and 118; Q5 and Q8, p. 121): video, scene 4; notes, step 3 and example 3; quiz `k21`; exam `k01`, `k07`, `k12`, `k15`.
- Construct 60° with an equilateral triangle, and 30° by bisecting it (Y9 pp. 115 and 116, worked example, Q1, Q2 and Q5): video, scene 5; notes, step 4; quiz `k22`, `k23`; exam `k02`, `k03`, `k12`.
- Construct 45° by bisecting a right angle, and angles such as 120°, 15° and 105° from these (Y9 pp. 115 and 117, worked example, Q6 and Q8): video, scene 6; notes, step 4 and example 4; quiz `k24`; exam `k04`, `k08`, `k13`.
- Inscribe a square in a circle with perpendicular diameters (Y9 p. 114, worked example, Q3): video, scene 7; notes, step 5; quiz `k25`; exam `k05`.
- Inscribe a regular octagon (Y9 p. 116 Q4) and a regular hexagon by stepping the radius (Q7 and Q9), and a dodecagon (Q10), with their interior angles: video, scene 7; notes, step 5 and examples 5 and 6; quiz `k26`, `k27`, `k28`; exam `k06`, `k09`, `k10`, `k11`, `k14`.
- Key words (hypotenuse, inscribe, regular polygon, equilateral): notes, key words.

Not covered: the symmetry patterns of Y9 Q11 (copying a pattern with rotational symmetry), which
are drawing practice that a question in the app cannot check.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams and the video are our own work (docs/LESSON_PACK.md, "Original
  work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the
  owner's ElevenLabs plan.
