# Representing data: video script

- **Lesson:** Year 8, Unit 16 Interpreting and discussing results, lesson 16.9 Representing data (with the Year 9 extension: comparing representations, misleading graphs, and choosing for a purpose and an audience)
- **Target length:** about 4 minutes 43 seconds (8 scenes, 283 seconds, about 600 words)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Say whether data are categorical, discrete or continuous.
  - Choose a bar chart, pie chart, line graph, dual or compound bar chart, frequency diagram or stem-and-leaf diagram to fit a question, and say why.
  - Compare two groups of different sizes by their proportions.
  - Spot misleading graphs: an axis that does not start at zero, an uneven scale, pictures, missing labels.
  - Choose and justify a representation for a purpose and an audience.
- **Pronunciation:** none needed. Class names are written as words ("eight A").

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Axes and text `ink`, tick labels `muted`. Bars are soft fills (`tile`, `successSoft`, `dangerSoft`, light brass and light grey) with a darker edge, never mid-tone fills.
- Every chart is drawn from its data: each bar's top sits at its value on its own axis (y = base − (value − axis start) × scale), and each pie sector is value ÷ total × 360°, clockwise from the top. The misleading charts show their true numbers on the axis, so the trick can be seen.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said.
- Keep the corner zones clear (docs/CONTENT_AGENT_BRIEF.md, section 9).

## Scene 1: Hook

**Narration:**
"Two juice stalls at a school fair sell mango and guava. The guava stall puts up a poster. On it, the guava bar looks three times as tall as the mango bar. Is guava really three times as popular? Look at the numbers on the axis. Mango sold eighty-four cups, and guava sold ninety-two. The numbers are true, but the picture is not. Today you learn to choose the right chart for your data, and to spot a chart that misleads."

**On screen:**
1. 0.0 s: the title "Representing data" at (960, 110), Jost 60 px. A bar chart with its vertical axis from 80 to 94 (ticks every 2) between x = 700 and 1240, base y = 690: a mango bar for 84 and a guava bar for 92, both `danger` on `dangerSoft`, each bar's top at its value on the axis. "Mango" and "Guava" under the bars.
2. At "looks three times as tall": "3 times as tall?" in `danger` at (1290, 400).
3. At "numbers on the axis": the tick labels turn `brassDeep`.
4. At "Mango sold eighty-four" and "guava sold ninety-two": "84" and "92" above the bars.
5. At "The numbers are true": "True numbers, false picture" in `danger` at (960, 830).
6. At "Today you learn": the chart fades; "Choose the right chart" at (960, 450), then at "to spot a chart" "Spot a chart that misleads" in `danger` at (960, 570), Jost 60 px.

**Duration:** 36 s

## Scene 2: Kinds of data

**Narration:**
"Before you choose a chart, ask what kind of data you have. Categorical data are names or labels, like a favourite club. Discrete data are counted, like the number of goals in a match. You cannot score two and a half goals. Continuous data are measured, like the time to run a hundred metres. A time can be any value in a range, so we group the times before we draw them. The kind of data decides which charts make sense."

**On screen:**
1. 0.0 s: the title "What kind of data?" at (960, 110).
2. At "Categorical data are names", "Discrete data are counted" and "Continuous data are measured": three cards, 360 × 420, centred at x = 560, 960 and 1360, from y = 270. Each has its name (Jost 46 px), how it is found ("names or labels", "counted", "measured") and an example ("favourite club", "goals in a match", "100 m time").
3. At "two and a half goals": "2.5 goals ✗" in `danger` under the discrete card.
4. At "we group the times": "10 ≤ t < 12" in `skyDeep` under the continuous card.
5. At "The kind of data decides": "The kind of data decides the chart" in `brassDeep` at (960, 800).

**Duration:** 36 s

## Scene 3: Let the question decide

**Narration:**
"Next, ask what question the chart must answer. To compare categories, use a bar chart. To show parts of one whole, use a pie chart. To show change over time, use a line graph. For grouped measurements, use a frequency diagram, with the bars touching. And to keep every single value, use a stem-and-leaf diagram. The same numbers can be drawn in many ways, so let the question decide."

**On screen:**
1. 0.0 s: the title "Let the question decide" at (960, 110).
2. One row for each phrase, at y = 260, 375, 490, 605 and 720: the question on the left (x = 330, `muted`), a `brass` arrow, the chart's name (Jost 38 px, x = 960) and a small icon at x = 1480: three bars, a pie with a one-third sector (0° to 120°), a line, four touching bars, and "2 | 3 5 8".
3. Rows appear at "To compare categories", "To show parts of one whole", "To show change over time", "For grouped measurements" and "to keep every single value".
4. At "so let the question decide": "Same numbers, many charts: the question decides" in `brassDeep` at (960, 860).

**Duration:** 32 s

## Scene 4: Bar chart or pie chart

**Narration:**
"Here are the club choices of one hundred and twenty students. The bar chart makes each number easy to read. Football has forty. The pie chart shows each part of the whole. Each angle is the frequency divided by the total, times three hundred and sixty degrees. For football, forty out of one hundred and twenty is one third. One third of three hundred and sixty is one hundred and twenty degrees. So the pie shows at a glance that football is a third of everyone."

**On screen:**
1. 0.0 s: the title "Bar chart or pie chart?" and a bar chart of the club choices (axis 0 to 40, x = 300 to 880, base y = 660): chess 15, drama 25, football 40, robotics 10, art 30, each in its own soft colour.
2. At "Football has forty": "40" above the football bar.
3. At "The pie chart shows": a pie chart, centre (1380, 470), radius 200, sectors clockwise from the top, each value ÷ 120 × 360°: chess 45°, drama 75°, football 120°, robotics 30°, art 90°. Names and angles in the sectors (robotics outside); the football angle is left out.
4. At "Each angle is the frequency": "angle = frequency ÷ total × 360°" at (960, 830).
5. At "forty out of one hundred and twenty": "40/120 = 1/3"; at "One third of three hundred and sixty": "× 360° ="; at "is one hundred and twenty degrees": "120°" in the line and in the football sector.
6. At "a third of everyone": the football sector's edge turns `brassDeep`.

**Duration:** 39 s

## Scene 5: Two sets of data

**Narration:**
"Now compare two classes. Eight A has thirty students, and eight B has forty. A dual bar chart puts the classes side by side. Fourteen students in eight B walk, and only twelve in eight A. But eight B is a bigger class. So compare proportions instead. Twelve out of thirty is forty percent. Fourteen out of forty is thirty-five percent. A compound bar chart in percentages makes every bar one hundred percent tall, so the comparison is fair."

**On screen:**
1. 0.0 s: the title "Comparing two classes".
2. At "Eight A has thirty": "8A: 30 students 8B: 40 students" at (960, 220).
3. At "A dual bar chart": a dual bar chart (axis 0 to 20, x = 280 to 880, base y = 640), an 8A bar (`surface`) and an 8B bar (`skyDeep` on `tile`) for walk, bus and car: 12 and 14, 10 and 16, 8 and 10. A key below.
4. At "Fourteen students in eight B" and "only twelve": "14" and "12" above the walk bars.
5. At "Twelve out of thirty" and "Fourteen out of forty": "12/30 = 40%" at (700, 850) and "14/40 = 35%" at (1220, 850).
6. At "A compound bar chart in percentages": a percentage compound bar chart (axis 0 to 100, x = 1120 to 1600): 8A is 40%, 33.3%, 26.7%; 8B is 35%, 40%, 25%; every bar 100% tall. A key below.

**Duration:** 36 s

## Scene 6: The axis trick

**Narration:**
"Back to the juice stalls. On a fair chart, the vertical axis starts at zero. The bars for eighty-four and ninety-two are nearly the same height. Now start the axis at eighty. The guava bar is twelve units tall, and the mango bar is only four. Twelve divided by four is three, so guava looks three times as big. Really, ninety-two divided by eighty-four is only about one point one. Always read the numbers on the axis, not the size of the bars."

**On screen:**
1. 0.0 s: the title "Where does the axis start?" and, on the left, a bar chart with its axis from 0 to 100 (x = 300 to 820, base y = 680): mango 84, guava 92.
2. At "nearly the same height": "from 0: nearly the same" in `success` above it.
3. At "Now start the axis at eighty": the same data on the right with the axis from 80 to 94 (x = 1100 to 1620), bars in `danger`.
4. At "The guava bar is twelve": a `brass` line beside the guava bar from 80 to 92, labelled "12"; at "the mango bar is only four": a line from 80 to 84 labelled "4".
5. At "Twelve divided by four is three": "12 ÷ 4 = 3" at (960, 820); at "ninety-two divided by eighty-four": "92 ÷ 84 ≈ 1.1".
6. At "Always read the numbers": "Read the numbers on the axis, not the size of the bars" in `brassDeep` at (960, 920).

**Duration:** 37 s

## Scene 7: More tricks

**Narration:**
"Other tricks are harder to see. An uneven scale uses equal gaps for steps of ten, then thirty, then fifty. Pictures can mislead too. When sales double, a designer may draw the carton twice as tall and twice as wide. Two times two is four, so the picture looks four times as big. And a chart with no title, labels or units tells the reader nothing they can trust."

**On screen:**
1. 0.0 s: the title "More tricks to spot".
2. At "An uneven scale": an axis on the left (x = 380, base y = 640) marked 0, 10, 20, 50, 100 with equal 80 px gaps, labels in `danger`.
3. At "steps of ten", "then thirty" and "then fifty": "+10", "+10", "+30", "+50" beside the gaps.
4. At "Pictures can mislead": a small carton, 60 × 90, at x = 790, base y = 640, "×1" below.
5. At "twice as tall and twice as wide": a carton 120 × 180 (exactly twice each way), "×2 sales" below.
6. At "Two times two is four": dashed lines halve its width and height into four small cartons' worth, and "2 × 2 = 4" in `danger`.
7. At "And a chart with no title": a bar chart with no numbers, no title and no labels on the right, "No title, labels or units" in `danger`.

**Duration:** 32 s

## Scene 8: Choose, then check

**Narration:**
"To choose a chart, ask three questions. What kind of data is it? What question must the chart answer? And who will read it? A coach who wants every time might use a back-to-back stem-and-leaf diagram. Parents reading a newsletter need a simple chart with clear labels. Then check that your chart is honest. Start the axis at zero, keep the scale even, and label everything. Choose with a reason, and your chart will tell the truth."

**On screen:**
1. 0.0 s: the title "Choose, then check".
2. Lines at (960, 250 + 82 per line), 40 px, each at its words: "What kind of data is it?", "What question must it answer?", "Who will read it?", then in `skyDeep` "A coach: a back-to-back stem-and-leaf diagram" and "Parents: a simple chart with clear labels", then in `success` "Honest: axis from zero, even scale, labels".
3. At "Choose with a reason": "Choose with a reason" in `brassDeep`, Jost 48 px, at (960, 800).

**Duration:** 35 s
