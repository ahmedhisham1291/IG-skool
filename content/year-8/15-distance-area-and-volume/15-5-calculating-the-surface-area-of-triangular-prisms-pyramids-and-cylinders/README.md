# Year 8, lesson 15.5: Calculating the surface area of triangular prisms, pyramids and cylinders

Withdrawn on 27 December 2026 (docs/adr/0129): Learner 8, section 15.4 is prisms and pyramids only: the video, notes and lab also teach the surface area of a cylinder, which is in Learner 9, section 14.2, from page 307. Nothing is deleted: the video, the notes and any lab stay in this folder.

This folder holds the complete lesson 15.5 "Calculating the surface area of triangular prisms,
pyramids and cylinders" of Year 8, Unit 15 Distance, area and volume. It joins the Year 8 topic
(surface area from nets, triangular prisms, square-based and triangle-based pyramids) and the
Year 9 topic (cylinders, $2\pi r^2 + 2\pi rh = 2\pi r(r + h)$, in terms of π and rounded, with
no lid or no ends) in one lesson, easier to harder. `pack.json` is the lesson pack: notes (getting
started, key words, the idea in six steps, 9 worked examples, common mistakes, check yourself and
summary), 39 questions with worked solutions, a 15-question practice quiz and a different
16-question exam of 30 marks, 30 minutes and 2 attempts, and 8 spare questions for the
end-of-unit test. `diagrams/` holds the 5 SVG pictures the notes use (a triangular prism and its
net, a square-based pyramid and its net, a triangle-based pyramid and its net, a cylinder and its
net, and a cylinder with no lid and its net), each drawn to scale, with its PNG. `lab.html` is a
self-contained interactive lab (three steps, Prism, Pyramid and Cylinder, each with a net to drag
and the folded solid, then 6 guided practice challenges that report progress to the app).
`video/script.md` is the plan for a narrated animation in 8 scenes (about 3 800 narrated
characters, 4 to 5 minutes) in the "lively lessons" style: Rodina makes three biscuit boxes for
the school fair from one sheet of card, and her brother Mohab's boxes always end up with a hole.
Every length needed is given: Pythagoras' theorem is not used.

## Coverage

Checked against the owner's Year 8 learner's book, section "Calculating the surface area of
triangular prisms and pyramids" (pages 346 to 350), and the Year 9 learner's book, section
"Calculating the surface area of triangular prisms, pyramids and cylinders" (pages 306 to 310).
Ideas are in our own words; nothing is copied from the books.

- Surface area is the total area of all the surfaces: flat faces and any curved surface (Y8 p. 346, Y9 p. 307): key words; notes, step 1; video, scene 2; quiz `q01`; exam `e01`.
- Sketch a net and use it to find the surface area (Y8 pp. 346-348, Y9 p. 307): notes, steps 1 to 5; video, scenes 2, 4 and 6; lab.
- Triangular prisms, isosceles and right-angled ends; the rectangles as perimeter × length (Y8 pp. 347-348): notes, step 2, examples 1 and 2; video, scenes 2 and 3; quiz `q02`, `q03`, `q11`; exam `e02`, `e03`, `e10`.
- Square-based pyramids, with the perpendicular height of each triangular face, not the vertical height (Y8 pp. 348-349): key words; notes, step 3, example 3; video, scenes 4 and 5; quiz `q04`, `q05`, `q06`; exam `e07`, `e09`; spare `e15`.
- Triangle-based pyramids, with all faces equal or with a different base (Y8 pp. 348-350): notes, step 3, example 4; video, scene 5; quiz `q12`; exam `e12`.
- Compare the surface areas of two solids (a prism and a cube; a pyramid and a cuboid; a pyramid and a cylinder) (Y8 pp. 348-349, Y9 p. 309): notes, step 6, example 8; video, scene 8; quiz `q14`.
- Working backwards: a missing height of a face from the surface area (Y8 p. 349, activity): notes, step 6, example 9; spare `s06`.
- A formula with letters for a pyramid whose face height is a multiple of the base side (Y8 p. 349): notes, step 6; spare `s07`.
- The net of a cylinder: two circles and a rectangle whose length is the circumference (Y9 p. 307): notes, step 4; video, scene 6; quiz `q08`; exam `e01`, `e08`.
- Surface area of a cylinder, 2πr² + 2πrh, in terms of π and rounded with the π key (1 d.p., 3 s.f.) (Y9 pp. 307-309): notes, step 4, examples 5 and 6; video, scenes 6 and 7; quiz `q07`, `q09`, `q10`; exam `e04`, `e05`, `e06`, `e11`, `e13`.
- The formula in factorised form, 2πr(r + h), and simplified when h is a multiple of r (6πr² when h = 2r) (Y9 p. 309): notes, step 4; exam `e17`.
- Open cylinders: a cup with no lid; a tube with no ends (Y9 p. 310): notes, step 5, example 7; video, scene 7; quiz `q13`, `q15`; exam `e14`.
- Working backwards for a cylinder: a missing height from the surface area: exam `e16`.

Not covered here (needs a lesson that is not in this course yet): finding a missing side of a
right-angled triangle with Pythagoras' theorem before working out a surface area (Y9 pp. 309-310,
questions 6 and 7). Every length a question needs is given, and the notes say so. Also not
covered: the surface area of a prism worked out from its volume (Y8 p. 350, question 7), which
needs several linked unknowns.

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
