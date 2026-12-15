# Year 8, lesson 14.9: Enlarging shapes

This folder holds the complete lesson 14.9 "Enlarging shapes" of Year 8, Unit 14 Position and
transformation: `pack.json` is the lesson pack (notes with 7 worked examples, 39 questions with
worked solutions, a 14-question practice quiz and a 19-question exam of other questions, 30 marks,
30 minutes and 2 attempts, and 6 spare questions for the end-of-unit test); `diagrams/` holds the
6 SVG pictures the notes use (rays from a centre, lengths and angles, finding the centre, scale
factor one half, a centre inside the shape, and perimeter and area); `lab.html` is a
self-contained interactive lab (a shape and a centre of enlargement that are dragged on a grid,
with the image and the rays redrawn at once, in five steps, Rays, Lengths and angles, Find the
centre, Smaller images and Perimeter and area, then 6 guided practice challenges that report
progress to the app); and `video/script.md` is the plan for a narrated animation of about 4
minutes 20 seconds. The lesson teaches the Year 8 topic first (enlargement by a positive
whole-number scale factor from a centre on a grid, rays, describing an enlargement fully, finding
the scale factor and the centre, lengths multiplied and angles unchanged) and then extends it, as
the owner's schools teach it with Year 9: scale factors one half and one third, centres inside or
on the shape, and the perimeter multiplied by k and the area by k squared.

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
