# Year 8, lesson 15.4: Calculating the volume of prisms

This folder holds the complete lesson 15.4 "Calculating the volume of prisms" of Year 8, Unit 15
Distance, area and volume, with the Year 9 part taught in the same lesson: `pack.json` is the
lesson pack (notes with 8 worked examples, 35 questions with worked solutions, a 13-question
practice quiz and a 16-question exam of other questions, 30 marks, 30 minutes and 2 attempts, and
6 spare questions for the end-of-unit test); `diagrams/` holds the 7 SVG pictures the notes use (a
cuboid cut into slices, a triangular prism, a cross-section drawn flat, a one-litre cube, a
trapezium prism, an L-shaped compound prism and a missing length); `lab.html` is a self-contained
interactive lab (four steps, Triangular, Litres, Any prism and Missing length, then 6 guided
practice challenges that report progress to the app); and `video/script.md` is the plan for a
narrated animation of about 4 minutes 45 seconds in 8 scenes. The Year 8 part finds the volume of
a triangular prism as the area of its cross-section times its length, draws cross-sections, uses
cm³ and m³, and changes between cm³ and litres (1000 cm³ is 1 litre); the Year 9 part finds the
volume of any prism (a trapezium or a compound cross-section), a missing length from the volume,
and the volume of compound prisms. Surface area is left to lesson 15.5.

Every prism in the diagrams, the video and the lab is computed from its stated measurements: the
cross-section is drawn in its true shape and the length goes back at 30 degrees at its true size
(an oblique parallel projection), so every edge is drawn in proportion to its label, and each
right-angle mark sits on a true right angle. The diagram generator checks this in code, with each
label nearest the edge it names.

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
