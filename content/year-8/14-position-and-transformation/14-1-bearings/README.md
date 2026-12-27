# Year 8, lesson 14.1: Bearings

Withdrawn on 27 December 2026 (docs/adr/0129): The video and lab also teach compass points as bearings and the name "back bearing", which neither learner's book has (Learner 8 section 14.1, pages 292-297; Learner 9 section 13.1, pages 272-277). To be remade; nothing is deleted, and the lab and the video stay here.

This folder holds the complete lesson 14.1 "Bearings" of Year 8, Unit 14 Position and
transformation, with the matching Year 9 section (bearings in scale drawings) taught in the same
lesson. `pack.json` is the lesson pack: notes with 10 worked examples, 48 questions with worked
solutions, a 15-question practice quiz and a different 21-question exam of 30 marks (30 minutes,
2 attempts), and 12 spare questions for the end-of-unit test. `diagrams/` holds the 7 SVG
pictures the notes use, each with its PNG: the eight compass points with their bearings, the
bearing of B from A, measuring bearings over 180°, a back bearing, parallel north lines with
co-interior and alternate angles, a journey with two legs, and a scale drawing of a two-leg walk
measured back. `lab.html` is a self-contained interactive lab in four steps (Bearing, Compass,
Back, Two legs), then 6 practice challenges that report progress to the app. `video/script.md`
is the plan for a narrated animation in 8 scenes (3 797 narrated characters, about 4 to 5
minutes), in the "lively lessons" style: a treasure-hunt clue at a school camp in Fayoum,
written in bearings, solved with a scale drawing, while Ayman keeps turning the wrong way.

## Coverage

Checked against the owner's Year 8 learner's book, section "Bearings" (pages 292 to 295), and the
Year 9 learner's book, section "Bearings and scale drawings" (pages 272 to 276), which the owner's
Year 8 classes study with it. Ideas are in our own words; nothing is copied from the books.

Year 8 (pp. 292 to 295):

- A bearing gives the direction of one object from another: an angle measured from north, clockwise (p. 292): video scene 2; notes steps 1 and 3; quiz `q04`; exam `e03`.
- Bearings are written with three figures, from 000° up to a full turn (p. 292): video scene 2; notes step 1 and key words; quiz `q03`, `q02`; exam `e01`.
- The bearing of B from A is measured at A, the point after "from" (p. 292): video scene 2; notes step 3; common mistakes 2.
- Measure a bearing with a protractor, also over 180° (pp. 292 and 293): video scene 4; notes step 4; quiz `q05`; exam `e04`, `e10`, `e13`; lab step 1.
- Draw a line on a given bearing, including 195° and 330° style bearings (p. 293): video scene 4; notes step 4 and example 3; lab challenge 1.
- Find the mistake: an angle measured the wrong way, or a bearing not written with three figures (p. 293): video scene 3 (Ayman); notes common mistakes 1 and 3; quiz `q10`, `q13`; exam `e19`.
- Compass points as bearings (pp. 292 and 294): video scene 3; notes step 2; quiz `q01`, `q02`, `q06`; exam `e01`, `e02`, `e05`; lab step 2.
- Bearings between two places in both directions, a journey through several points (p. 294 and 295): video scene 5; notes steps 5 and 7; quiz `q07`, `q08`, `q12`; exam `e06`, `e07`, `e12`, `e17`.
- The rule for the bearing of X from Y when the bearing of Y from X is known (p. 295): video scene 5; notes step 5; quiz `q07`, `q08`; exam `e06`, `e07`, `e22`; lab step 3.
- How a bearing to a fixed place changes as you move (p. 294): notes step 6 (parallel north lines); exam `e11`, `e20`.

Year 9 (pp. 272 to 276):

- A scale written three ways: "1 cm represents 100 m", "1 to 100", "1 : 100" (p. 272): video scene 6; notes step 8 and key words; quiz `q15`; exam `e24`.
- Make a scale drawing of a journey from a bearing and a distance (p. 273): video scene 6; notes step 8 and example 9; quiz `q14`; exam `e23`.
- Two legs: draw a new north line at the end of the first leg (p. 273): video scene 6; notes step 8, common mistakes 6; exam `e25`.
- Measure the distance between two points on a scale drawing and give the real distance (p. 274): video scene 7; notes step 8, examples 9 and 10; lab challenge 3.
- A ratio scale such as 1 : 2 000 000, changed into km (p. 274): notes step 8 and example 10; quiz `q15`; exam `e24`.
- Find a position from two bearings (pp. 274 and 276): notes step 8; spare `s08`.
- Find the distance and the bearing of the way back from a scale drawing (pp. 275 and 276): video scene 7; notes step 8; exam `e21` (found by angle facts).
- Check a sketch before drawing to scale (p. 275): notes step 8 ("say about") and step 7 (the angle at the turn).

Beyond the books (kept from the earlier lesson): co-interior and alternate angles between
parallel north lines, and the angle inside a two-leg journey, in the notes and the questions.
The two sections fit in one lesson: the video teaches the core (the three-figure bearing, the
compass points, bearings over 180°, back bearings, a scale drawing of a two-leg journey measured
back) and the notes carry the rest with worked examples.

Every north line is drawn straight up and every point is placed from a bearing and a distance,
(x + d sin b, y − d cos b), so each angle and length is at its true size. In the scale drawing
the legs of 6 cm on 060° and 8 cm on 150° meet at a right angle, so the camp to the treasure is
exactly 10 cm (500 m) on 113.1°.

In W207 its five scale-drawing questions (`q14-scale-length`, `q15-ratio-scale`, `e23-scale-real`, `e24-ratio-scale`, `e25-second-leg`) moved to the Learner 9 lesson 13.1a "Bearings on a scale drawing" (`year-8/113-position-and-transformation/13-1-0a-bearings-on-a-scale-drawing`), as the lesson map places them, so this recap holds no questions.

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
