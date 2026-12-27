# Year 8, lesson 15.4: Calculating the volume of prisms: part 1

Withdrawn on 27 December 2026 (docs/adr/0129): Learner 8, section 15.3, pages 341-346: the video, notes and lab also teach litres and prisms with other ends, such as a trapezium. They are in Learner 9, section 14.1, pages 302-306. Nothing is deleted: the video, the notes and any lab stay in this folder.

This folder holds lesson 15.4 "Calculating the volume of prisms: part 1" of Year 8, Unit 15
Distance, area and volume. The topic was split in two on 15 Dec 2026 because prisms and cylinders
do not fit one video of 4 to 5 minutes: this part teaches the volume of prisms, and "Calculating
the volume of prisms: part 2" (`../15-4-calculating-the-volume-of-prisms-part-2`) teaches the
volume of a cylinder. `pack.json` is the lesson pack: notes (getting started, key words, the idea
in eight steps, 10 worked examples, common mistakes, check yourself and summary), 42 questions
with keys and worked solutions, a 17-question practice quiz and a different 16-question exam of
30 marks, 30 minutes and 2 attempts, and 9 spare questions for the end-of-unit test. `diagrams/`
holds the 7 SVG pictures the notes use (a cuboid cut into slices, a triangular prism, a
cross-section drawn flat, a one-litre cube, a trapezium prism, an L-shaped compound prism and a
missing length), each with its PNG. `lab.html` is a self-contained interactive lab (four steps,
Triangular, Litres, Any prism and Missing length, then 6 guided practice challenges that report
progress to the app). `video/script.md` is the plan for a narrated animation in 8 scenes (about
3 800 narrated characters, 4 to 5 minutes) in the "lively lessons" style: Bassel and his sister
Tasneem fill a corner flower bed with bags of soil; Bassel's quick answers keep coming out double
the truth because he forgets the half.

Every prism in the diagrams, the video and the lab is computed from its stated measurements: the
cross-section is drawn in its true shape and the length goes back at 30 degrees at its true size
(an oblique parallel projection), so every edge is drawn in proportion to its label, and each
right-angle mark sits on a true right angle.

## Coverage

Checked against the owner's Year 8 learner's book, section "Calculating the volume of triangular
prisms" (pages 341 to 346), and the Year 9 learner's book, section "Calculating the volume of
prisms" (pages 302 to 306), whose cylinder half is taught in part 2. Ideas are in our own words;
nothing is copied from the books.

- A prism has the same cross-section all the way along its length (Y8 p. 341, Y9 p. 302): key words; notes, step 1; video, scene 2.
- A cuboid is a rectangular prism; length times width times height is the area of the end times the length, in any order (Y8 p. 341): notes, step 1; video, scene 2.
- Volume = area of cross-section × length (Y8 p. 341, Y9 p. 303): notes, step 1; video, scenes 2, 3, 5 and 7; quiz `q01`, exam `e03`, `e04`.
- Volume of a triangular prism, with the perpendicular height of the triangle (Y8 pp. 341-342): notes, step 2, examples 1 and 2; video, scenes 3 and 7; quiz `q02`, `q03`, `q06`, `q12`; exam `e01`, `e06`, `e12`.
- A right-angled triangular prism is half of a cuboid, a second method (Y8 p. 343): notes, step 2; video, scene 3; quiz `q14`.
- Units: cm³, m³ and mm³, and every length in one unit before multiplying, including lengths given in mm and cm (Y8 pp. 343-344, Y9 p. 305): notes, step 4, example 4; video, scene 4; quiz `q07`, `q16`; exam `e13`.
- Litres: 1000 cm³ is 1 litre, 1 cm³ is 1 ml, 1 m³ is 1000 litres (Y9 p. 306, tip): notes, step 4, example 3; video, scenes 4, 7 and 8; quiz `q04`, `q05`, `q11`; exam `e02`, `e05`, `e07`, `e10`.
- Prisms with other cross-sections: right-angled and equilateral triangles, trapezium (Y9 p. 302): notes, step 5, example 5; quiz `q08`; exam `e08`.
- Compound prisms (a triangular prism and a cuboid; an L-shape) (Y8 p. 344, Y9 p. 304): notes, step 6, examples 6 and 7; video, scene 5; quiz `q10`; exam `e11`, `e14`.
- Find the mistake in a compound prism (the whole outside rectangle used) and in a triangle (a sloping side used) (Y8 p. 343, Y9 p. 304): video, scenes 3 and 5; notes, common mistakes; quiz `q12`; exam `e18`.
- Missing length from the volume and the area: l = V ÷ A, A = V ÷ l (Y9 pp. 303-304): notes, step 7, example 8; video, scene 6; quiz `q09`, `q15`; exam `e09`.
- Missing height of the triangle from the volume (Y8 p. 345): notes, step 7; video, scene 6; quiz `q13`; spare `e16`.
- A missing length to one decimal place (Y9 p. 306): notes, step 7, example 10; spare `s07`.
- Different prisms with the same volume; choosing a base and height for a given area (Y8 p. 345): notes, step 7; quiz `q17`.
- Melting a prism into cubes, whole cubes only (Y8 p. 346): notes, step 8, example 9; exam `e17`.
- Volume problems in context (troughs, a flower bed, a shed) (Y8 p. 346, Y9 p. 306): video, scenes 1, 7 and 8; notes, examples 3 and 7; exam `e10`, `e14`.
- Explaining what a prism and its cross-section are (Y9 p. 306): key words; notes, steps 1 and 3; video, scene 2.

Taught in part 2 (`15-4-calculating-the-volume-of-prisms-part-2`): whether a cylinder behaves like a
prism, V = πr²h, radius and diameter, rounding with the π key, a missing height or radius, and
containers in litres (Y9 pp. 304-306).

Beyond the book sections (kept): drawing the cross-section flat (notes, step 3).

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
