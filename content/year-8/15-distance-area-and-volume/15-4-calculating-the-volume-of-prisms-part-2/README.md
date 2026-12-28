# Year 8, lesson 15.4: Calculating the volume of prisms: part 2

Withdrawn on 27 December 2026 (docs/adr/0129): Learner 8, chapter 15 has no volume of a cylinder. It is in Learner 9, section 14.1, pages 304-306. Nothing is deleted: the video, the notes and any lab stay in this folder.

This folder holds the lesson "Calculating the volume of prisms: part 2" of Year 8, Unit 15
Distance, area and volume: the volume of a cylinder. It comes right after "Calculating the volume
of prisms: part 1" (`../15-4-calculating-the-volume-of-prisms`), which teaches the volume of
prisms; the topic was split in two on 15 Dec 2026 because prisms and cylinders do not fit one
video of 4 to 5 minutes, and no other lesson taught the volume of a cylinder. `pack.json` is the
lesson pack: notes (getting started, key words, the idea in six steps, 7 worked examples, common
mistakes, check yourself and summary), 32 questions with keys and worked solutions, a 12-question
practice quiz and a different 17-question exam of 30 marks, 30 minutes and 2 attempts, and 3 spare
questions for the end-of-unit test. Every rounded question says "Use the π key on your
calculator." `diagrams/` holds the 3 SVG pictures the notes use (a cylinder cut into equal
circular slices, a radius and a diameter, and two cylinders of equal volume drawn to one scale),
each with its PNG. There is no lab: part 1 has the unit's prism lab, and the cylinder questions
are calculator work that the quiz already practises with worked solutions. `video/script.md` is
the plan for a narrated animation in 8 scenes (about 3 800 narrated characters, 4 to 5 minutes)
in the "lively lessons" style: Bassel and Tasneem (from part 1) choose between a tall thin cup
and a short wide cup of mango juice, which turn out to hold exactly the same; Bassel's running
mistake is the diameter used as the radius, four times too big.

Every cylinder in the diagrams and the video is computed from its stated radius and height: the
width is the true diameter and the height the true height on one scale, and the circles are
drawn as ellipses seen from slightly above.

## Coverage

Checked against the owner's Year 9 learner's book, section "Calculating the volume of prisms"
(pages 302 to 306), whose aim is the volume of prisms and cylinders; the prism half is taught in
part 1. The Year 8 book's section on volume (pages 341 to 346) has triangular prisms only. Ideas
are in our own words; nothing is copied from the books.

- Is a cylinder a prism? It has the same cross-section all the way through, so the prism rule works; its ends are circles and its side is curved (Y9 p. 304): notes, step 1; video, scene 2; quiz `q05`.
- Derive the formula: volume = area of circle × height, V = πr²h, in its simplest form with r and h (Y9 p. 304): notes, step 1; video, scene 2; quiz `q03`; exam `e03`.
- Volume of a cylinder from its radius and height (Y9 p. 305): notes, example 1; video, scenes 3 and 7; quiz `q01`, `q02`; exam `e01`, `e02`, `e06`.
- Answers in terms of π and rounded with the π key, to one or two decimal places (Y9 pp. 303 and 305): notes, step 2; video, scene 3; quiz `q01`, `q02`, `q09`; exam `e01`, `e15`.
- Radius or diameter given (Y9 p. 305, activity): notes, step 3, example 2; video, scenes 4 and 8; quiz `q04`, `q09`; exam `e05`, `e13`, `e15`.
- Find the mistake: a radius in mm used with a height in cm (Y9 p. 305): notes, step 4, example 3; video, scene 5; quiz `q07`, `q11`; exam `e09`.
- Table of radius, area of circle, height and volume: find the volume from the area of the circle, a missing height, a missing radius (Y9 p. 305): notes, step 5, examples 5 and 6; video, scene 6; quiz `q08`, `q12`; exam `e08`, `e11`, `e16`.
- Containers: 1 cm³ = 1 ml, litres; a solid put into a container of water, will it overflow? (Y9 p. 306): notes, steps 4 and 6, examples 4 and 7; video, scenes 5, 6 and 8; quiz `q06`; exam `e04`, `e07`, `e12`, `e17`.
- Comparing containers (different cylinders; a cylinder and a cuboid) (Y9 p. 306, and the chapter opening on containers, p. 302): notes, step 6; video, scenes 1 and 7; quiz `q10`; exam `e10`, `e14`.

Taught in part 1: prisms, their cross-sections and V = A × l, triangular and compound prisms,
units and a missing length of a prism (Y8 pp. 341-346, Y9 pp. 302-304, 306).

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL. This is a
new lesson: it must not be published without its recorded video.

## Sources and licences

- All text, questions, diagrams and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the
  owner's ElevenLabs plan.
