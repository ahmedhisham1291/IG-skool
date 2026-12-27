# Year 8, lesson 14.9: Enlarging shapes

Withdrawn on 27 December 2026 (docs/adr/0129): The video and lab also teach scale factor one half; both learner's books use positive whole number scale factors only (Learner 8 section 14.6, page 324; Learner 9 section 13.4, page 292). To be remade; nothing is deleted, and the lab and the video stay here.

This folder holds the complete lesson 14.9 "Enlarging shapes" of Year 8, Unit 14 Position and
transformation, with the matching Year 9 section taught in the same lesson. `pack.json` is the
lesson pack: notes with 7 worked examples, 43 questions with worked solutions, a 15-question
practice quiz and a different 20-question exam of 30 marks (30 minutes, 2 attempts), and 8 spare
questions for the end-of-unit test. `diagrams/` holds the 6 SVG pictures the notes use (rays from
a centre, lengths and angles, finding the centre, scale factor one half, a centre inside the
shape, and perimeter and area). `lab.html` is a self-contained interactive lab (a shape and a
centre dragged on a grid, the image and the rays redrawn at once, in five steps, then 6 practice
challenges that report progress to the app). `video/script.md` is the plan for a narrated
animation in 8 scenes (3 686 narrated characters, about 4 minutes), in the "lively lessons"
style: Yara puts her team's flag on a sports-day banner three times as big, while her brother
Sherif keeps adding where he should multiply.

## Coverage

Checked against the owner's Year 8 learner's book, section "Enlarging shapes" (pages 324 to 330),
and the Year 9 learner's book, section "Enlarging shapes" (pages 292 to 299), which the owner's
Year 8 classes study with it. Ideas are in our own words; nothing is copied from the books.

Year 8 (pp. 324 to 330):

- An enlargement changes lengths but keeps the proportions; all angles stay the same (p. 324): video scene 2; notes step 2; quiz `q03`, `q04`; exam `e03`.
- The scale factor multiplies every length (p. 324): video scene 2; notes step 2; quiz `q02`; exam `e02`, `e11`.
- The centre of enlargement: the image is k times as far from the centre; count the moves on a grid (pp. 324 and 325): video scene 3; notes step 1 and examples; quiz `q05`, `q06`; exam `e05`, `e08`, `e09`; lab step 1 and challenge 1.
- Check an enlargement, or find the centre, with lines through matching corners (p. 324): video scenes 3 and 5; notes step 3; quiz `q14`; exam `e10`; lab step 3 and challenge 4.
- Find the mistake in an enlargement (p. 326): video scene 2 (Sherif); notes common mistakes; exam `e18`, `e21`.
- Enlarge from coordinates and write the image's vertices (pp. 327 and 328): notes examples; quiz `q01`, `q06`; exam `e01`, `e05`.
- Invariant points: one when the centre is on the shape, none when it is outside (p. 327): video scene 4; notes step 5; quiz `q15`.
- Write the scale factor from an object and its image (p. 328): video scene 5; notes step 3; exam `e11`; lab challenge 3.
- Decide who is right about a centre (p. 329): notes step 3; spare `s04`.
- Multiplying the coordinates works only when the centre is (0, 0); a counter-example (p. 329): video scene 4; notes step 5 and common mistakes 2; exam `e21`.

Year 9 (pp. 292 to 299):

- A centre inside the shape (p. 292): video scene 4; notes step 5; quiz `q13`; lab challenge 5.
- Describe an enlargement: the scale factor and the centre, found with ray lines (pp. 292 and 293): video scene 5; notes step 3; quiz `q12`; exam `e06`, `e14`.
- Perimeter multiplied by k and area by k squared, also as ratios in simplest form (pp. 296 and 297): video scene 7; notes step 6; quiz `q10`, `q11`; exam `e07`, `e12`, `e17`; spare `s07`; lab step 5.
- Perimeter and area of a shape from the scale factor alone (p. 297): notes step 6; exam `e16`.

Beyond the books (the owner's choice, kept): scale factors that are fractions such as one half and
one third (both books use whole-number scale factors only): video scene 6; notes step 4; quiz
`q07`, `q08`, `q09`; exam `e04`, `e13`, `e16`, `e18`, `e20`. The two sections fit in one lesson:
the video teaches the core and the notes carry the rest.

Every point in the diagrams, the video and the lab is computed from its grid coordinates, each
image corner as centre + k × (corner − centre), and checked in code.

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
