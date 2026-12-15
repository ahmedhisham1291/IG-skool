# Year 8, lesson 11.4: Interpreting graphs

This folder holds the complete lesson 11.4 "Interpreting graphs" of Year 8, Unit 11 Graphs, with
the matching Year 9 section taught in the same lesson. `pack.json` is the lesson pack: notes with
11 worked examples, 50 questions with worked solutions, an 18-question practice quiz and a
different 18-question exam of 30 marks (30 minutes, 2 attempts), and 14 spare questions for the
end-of-unit test. `diagrams/` holds the 11 SVG pictures the notes use, each with its PNG: Rahma's
ride with a stop, two journeys on one grid, two bike-hire cost lines that cross, a roof tank that
drains, a speed-time graph of a train, a Celsius to Fahrenheit conversion graph, three containers
filling, a graph drawn from a story, a cost graph with two rates, a cooling curve, and the same
prices on two different axes. `lab.html` is a self-contained interactive lab in five steps
(Journey, Two journeys, Conversion, Two prices, Filling), then 6 practice challenges that report
progress to the app. `video/script.md` is the plan for a narrated animation in 8 scenes
(3 797 narrated characters, about 4 to 5 minutes), in the "lively lessons" style: Rahma and her
brother Bassel choose between two bike-hire shops on the Nile corniche, and Bassel, who reads
every graph in one glance, is proved wrong by the graph each time.

## Coverage

Checked against the owner's Year 8 learner's book, section "Interpreting graphs" (pages 251 to
254), and the Year 9 learner's book, section "Interpreting graphs" (pages 226 to 232), which the
owner's Year 8 classes study with it. Ideas are in our own words; nothing is copied from the
books.

Year 8 (pp. 251 to 254):

- Graphs with several parts or several lines tell a real-life story (p. 251): video scenes 2 and 3; notes step 1.
- On a cost graph the fixed charge is the y-intercept and the charge per unit is the gradient; read a cost from the line (p. 251): video scene 4; notes step 3 and example 3; quiz `ig46`, `ig47`; exam `ig33`.
- Where two lines cross, the two amounts are equal; which option is cheaper on each side (pp. 251 and 253): video scenes 5 and 8 (your turn); notes step 4 and example 4; exam `ig51`.
- Two journeys on one graph: start times, distance after a time, catching up, times on the 24-hour clock (p. 252): video scenes 2 and 3; notes steps 1 and 2, examples 1 and 2; exam `ig26`, `ig36`, `ig39`, `ig55`.
- Journeys with stops and journeys back, how long a stop lasts, where two travellers pass (p. 252): video scene 2; notes steps 1 and 4; quiz `ig01`, `ig13`; exam `ig20`, `ig21`, `ig31`.
- The steeper line is faster, not the higher one (p. 252): video scene 3; notes steps 2 and 11; quiz `ig04`; exam `ig37`.
- Speed-time graphs: steady speed, speeding up and slowing down steadily, when a given speed is reached, completing a graph from a description (pp. 252 and 253): video scene 7; notes step 6 and example 8; quiz `ig48`; exam `ig52`; spare `ig56`.
- Growth and fuel graphs: the starting value, the rate per week or per km, a falling line, what a crossing means (pp. 253 and 254): video scene 6; notes steps 4 and 5, example 6; quiz `ig53`; exam `ig50`.
- Write the equation of a journey line and describe a journey in full (p. 254): notes steps 1 and 5, examples 1 and 5; quiz `ig49`.
- Describe how two quantities change over time and when they are equal (p. 254): notes steps 4 and 10.
- Key words: distance-time graph, speed, fixed charge, y-intercept (as the value of y where the line crosses the y-axis), gradient, rate: notes, key words.

Year 9 (pp. 226 to 232):

- A straight line means a constant rate; the speed is the gradient of a distance-time graph, with units from the axes such as m/s (p. 226): video scenes 3 and 6; notes steps 2 and 5; quiz `ig03`, `ig09`; exam `ig22`.
- The equation of a distance-time line through the origin, d = kt, and using it to find a distance or a time after changing units (p. 226): notes step 5 and example 5; quiz `ig49`.
- A constant rate of decrease: a negative gradient, the rate given as a positive amount, the equation y = c − mt, a prediction from it (pp. 226 and 227): video scene 6; notes step 5 and example 6; quiz `ig53`; exam `ig54`.
- Conversion and price graphs through the origin: the gradient is the exchange rate or the price per unit, y = kx (pp. 227, 228 and 230): notes steps 7 and 9; quiz `ig11`; spare `ig57`.
- Draw a straight-line graph from two facts (a start value and a later value, or one point and the origin) and use it (pp. 228 and 229): video scene 6; notes step 5 and example 7.
- When a falling quantity reaches zero (p. 232): video scene 6; notes step 5; exam `ig50`.
- Check that an equation fits a graph (p. 230): notes examples 3, 6 and 7 (each checks a point).
- Compare two graphs drawn with different scales by working out each rate (pp. 230 and 231): notes step 11; spare `ig32`.
- Different speeds on different parts of one distance-time graph (p. 231): notes example 1; quiz `ig01`; exam `ig31`.
- One straight-line graph can show different situations; say what the axes and the gradient mean (p. 232): notes steps 5 and 9.

Beyond the books (kept from the earlier lesson, taught in the notes): the Celsius to Fahrenheit
graph and approximate conversions, containers filling, curved graphs as a changing rate, and
misleading axes. The two sections fit in one lesson: the video teaches the core (a graph with
several parts, speed as the gradient, the fixed charge and the rate, crossing lines, a falling
line with its equation, speed-time graphs) and the notes carry the rest with worked examples.

Every graph in the diagrams, the video and the lab is drawn from its coordinates and its rule,
and was checked: Rahma's ride (0, 0), (20, 4), (60, 4), (90, 0) after 14:00, with Bassel at
16 km/h meeting her at (25, 4); shop A C = 10h + 20 and shop B C = 15h crossing at (4, 60); the
tank w = 600 − 50t empty at 12 hours; the train (0, 0), (20, 20), (50, 20), (60, 0); Hoda and
Ismail meeting at (15, 1.25) on both lines; °F = 1.8 × °C + 32; the cooling curve
20 + 70 × 2^(−t/10); the containers to scale, each holding 10π cubic units.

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
