# Year 8, lesson 11.4: Interpreting graphs

This folder holds the complete lesson 11.4 "Interpreting graphs" of Year 8, Unit 11 Graphs, with
the Year 9 part taught in the same lesson: `pack.json` is the lesson pack (notes with 8 worked
examples, 37 questions with worked solutions, a 13-question practice quiz and an 18-question exam
of other questions, 30 marks, 30 minutes and 2 attempts, and 6 spare questions for the end-of-unit
test); `diagrams/` holds the 8 SVG pictures the notes use (a journey with a stop, two journeys on
one grid, a Celsius to Fahrenheit conversion graph, three containers filling, a graph drawn from a
story, a cost graph with two rates, a cooling curve, and the same prices on two different axes);
`lab.html` is a self-contained interactive lab (four steps, Journey, Two journeys, Conversion and
Filling, then 6 guided practice challenges that report progress to the app); and
`video/script.md` is the plan for a narrated animation of about 4 minutes 50 seconds. The Year 8
part reads distance-time graphs (moving away, stopped, coming back), finds speeds in km/h from the
slope, compares two journeys, reads conversion graphs both ways and matches containers to the
graphs of their depth as they fill; the Year 9 part draws a graph from a story, reads a gradient as
a rate with its units, tells straight and curved graphs apart in context and spots misleading
readings. Conversions with a rounded factor (1 kg ≈ 2.2 lb, 1 inch ≈ 2.5 cm) are called
approximate wherever they appear.

Every graph in the diagrams, the video and the lab is drawn from its coordinates and its rule, and
was checked in code: each corner of a journey and each crossing point lies on its lines (Hana and
Youssef meet at (15, 1.25) on both), each reading lies on the conversion line °F = 1.8 × °C + 32,
the cooling curve is 20 + 70 × 2^(−t/10), and the three containers are drawn to scale, each holding
10π cubic units, with their depth curves worked out from those volumes. In the lab the water level
in the container and the point on the depth graph share one vertical scale.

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
