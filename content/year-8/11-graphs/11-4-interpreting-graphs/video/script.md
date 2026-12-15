# Interpreting graphs: video script

- **Lesson:** Year 8, Unit 11 Graphs, lesson 11.4 Interpreting graphs (with the Year 9 part:
  drawing a graph from a story, a gradient as a rate with units, straight and curved graphs in
  context, misleading readings)
- **Target length:** about 4 minutes 50 seconds (8 scenes, 290 seconds, about 700 words at about
  145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Read a distance-time graph: moving away, stopped, coming back.
  - Find a speed from the slope of a distance-time graph, in km per hour, and compare two
    journeys on one grid.
  - Read conversion graphs both ways, and say "about" when the factor is rounded.
  - Match the shape of a container to the graph of its depth as it fills.
  - Draw a graph from a story, read a gradient as a rate with its units, tell straight and
    curved graphs apart in context, and spot misleading readings.
- **Pronunciation:** none needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Every graph is drawn through its own mapping from
  coordinates to the canvas: each corner of a journey, each crossing point and each reading is
  placed from its numbers, the conversion line from °F = 1.8 × °C + 32, the cooling curve from
  20 + 70 × 2^(−t/10), and the depth curves from the volumes of the containers. The three
  containers of scene 5 are drawn to scale and each holds the same volume.
- Grid lines `line`, axes `ink`, journey and graph lines `skyDeep`, a second journey `brassDeep`,
  readings dashed in `brass`. Numbers on the axes sit outside the grid.
- Titles in Jost 500, body in Inter. Right answers in `success`, warnings in `danger`.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).

## Scene 1: Hook

**Narration:**
"Karim rides his bike from home to a friend's house in Maadi, and then rides back. His phone draws
a graph of the trip. Time goes across. His distance from home goes up. Without one word, this graph
tells you when he moved, how fast he went, when he stopped and when he turned round. Today we read
graphs like this one, and then we draw our own."

**On screen:**
1. 0.0 s: the title "Interpreting graphs" at (960, 130), Jost 56 px; an empty grid, time 0 to 60
   minutes across and distance 0 to 7 km up (left edge 560, top 240, 12 px a minute, 60 px a km).
2. With "His phone draws": the journey line through (0, 0), (20, 6), (35, 6) and (60, 0) draws on.
3. With "Time goes across": "time (minutes)" under the grid. With "distance from home goes up":
   "distance from home (km)" above it.
4. With "when he moved", "when he stopped" and "when he turned round": a dot on each part.

**Duration:** 30 s

## Scene 2: Reading a journey

**Narration:**
"Read the graph one part at a time. The first part goes up, so Karim is moving away from home. He
rides six kilometres in twenty minutes. Then the line is flat. His distance from home does not
change, so he has stopped, for fifteen minutes. The last part goes down. He is coming back, and he
is home at sixty minutes. Going down does not mean riding downhill. How fast was he going out?
Speed is distance divided by time. Twenty minutes is one third of an hour. Six divided by one third
is eighteen kilometres per hour. Coming back takes twenty-five minutes, so that part is less steep,
and slower."

**On screen:**
1. 0.0 s: the journey grid on the left (left edge 220, top 250, 10 px a minute, 60 px a km) with
   the journey line.
2. With "moving away": part A brightens and "up: moving away" at (940, 280). With "six
   kilometres in twenty minutes": "6 km in 20 min" under it.
3. With "Then the line is flat": "flat: stopped" at (940, 380); with "fifteen minutes": "15 min".
4. With "The last part goes down": "down: coming back" at (940, 480).
5. With "Speed is distance": speed = distance ÷ time at (940, 580). With "one third of an hour":
   20 min = 1/3 h. With "is eighteen": 6 ÷ 1/3 = 18 km/h in success.
6. With "twenty-five minutes": "back: 6 ÷ 25 × 60 = 14.4 km/h".

**Duration:** 46 s

## Scene 3: Two journeys

**Narration:**
"Now two journeys on one grid. Hana walks three kilometres from school to the library. She takes
thirty-six minutes, which is five kilometres per hour. Youssef leaves ten minutes later and cycles.
He takes only twelve minutes, which is fifteen kilometres per hour. His line is steeper, because he
is faster. Where the lines cross, they are in the same place at the same time. Youssef passes Hana
at fifteen minutes, one and a quarter kilometres from school. He gets there fourteen minutes before
her."

**On screen:**
1. 0.0 s: a grid, time 0 to 40 minutes and distance from school 0 to 3.5 km (left edge 220, top
   250, 16 px a minute, 120 px a km).
2. With "Hana walks": her line from (0, 0) to (36, 3) in brassDeep; with "five kilometres per hour":
   "Hana: 3 km in 36 min = 5 km/h" at (980, 300).
3. With "Youssef leaves": his line from (10, 0) to (22, 3) in skyDeep; with "fifteen kilometres per
   hour": "Youssef: 3 km in 12 min = 15 km/h" at (980, 380).
4. With "Where the lines cross": a dot at (15, 1.25) and a dashed line down to the time axis; with
   "at fifteen minutes": "(15, 1.25)" by the dot and "passes at 15 min, 1.25 km" at (980, 500).
5. With "fourteen minutes before": "36 − 22 = 14 min" in success at (980, 600).

**Duration:** 36 s

## Scene 4: Conversion graphs

**Narration:**
"A conversion graph changes one unit into another. This one changes degrees Celsius into degrees
Fahrenheit. For twenty-five degrees Celsius, go up to the line, then across. That is seventy-seven
degrees Fahrenheit. To go the other way, start on the other axis. One hundred and forty degrees
Fahrenheit goes across, then down, to sixty degrees Celsius. Look where the line starts. Zero
degrees Celsius is thirty-two degrees Fahrenheit, so you cannot just double. Some graphs use a
rounded number, such as one kilogram is about two point two pounds of weight. Then every reading is
approximate, so say about."

**On screen:**
1. 0.0 s: a grid, 0 to 100 °C across and 0 to 220 °F up (left edge 260, top 230, 6 px a degree
   Celsius, 2 px a degree Fahrenheit), the line from (0, 32) to (100, 212).
2. With "go up to the line": a dashed line up from 25 to the line, then across; with
   "seventy-seven": "25 °C → 77 °F" at (1000, 300).
3. With "goes across": a dashed line across from 140 to the line, then down; with "to
   sixty degrees": "140 °F → 60 °C" at (1000, 380).
4. With "Look where the line starts": a brass dot at (0, 32); with "thirty-two degrees": "0 °C =
   32 °F: not (0, 0)" at (1000, 480) in danger.
5. With "about two point two": "1 kg ≈ 2.2 lb" at (1000, 580); with "say about": "approximate"
   in brassDeep.

**Duration:** 41 s

## Scene 5: Containers filling

**Narration:**
"Water runs from a steady tap into three containers, each holding the same amount. In the cylinder
the water rises at a steady rate, so the graph is a straight line. The second container is wide at
the bottom and narrow at the top. The water rises slowly in the wide part, then quickly in the
narrow part. So the graph has two straight parts, and the second is steeper. The cone is narrow at
the bottom and wider and wider. The water rises fast at first, then more and more slowly. That gives
a curve. Narrow means steep, and wide means gentle."

**On screen:**
1. 0.0 s: "Same tap, same volume" at (960, 150); three containers drawn to scale (40 px a unit,
   bottoms at y = 420): a cylinder at x = 600, a wide cylinder under a narrow one at x = 940, a
   cone with its point down at x = 1260; under each an empty depth-time grid (0 to 10 s, depth 0 to
   4).
2. With "In the cylinder": its straight line draws on; "straight" under it.
3. With "two straight parts": the two-part line draws on; "two straight parts" under it.
4. With "That gives a curve": the curve draws on; "a curve" under it.
5. With "Narrow means steep": "narrow is steep, wide is gentle" at (960, 860).

**Duration:** 38 s

## Scene 6: A graph from a story, and rates

**Narration:**
"Now let us draw a graph from a story. Mona walks one and a half kilometres to a bus stop in twenty
minutes. That gives the point twenty, one and a half. She waits ten minutes. The time goes on, but
the distance stays the same, so the next point is thirty, one and a half. Then the bus takes her
six kilometres in fifteen minutes. That gives forty-five, seven and a half. The gradient of the bus
part is a rate. Six kilometres in fifteen minutes is twenty-four kilometres per hour. A rate is the
units up, per the units across, like pounds per notebook."

**On screen:**
1. 0.0 s: a grid, time 0 to 50 minutes and distance 0 to 8 km (left edge 220, top 250, 12 px a
   minute, 50 px a km), a dot at (0, 0).
2. With "That gives the point twenty": the line to (20, 1.5) and the label; "walk: (20, 1.5)" at
   (960, 300).
3. With "so the next point": the flat line to (30, 1.5); "wait: (30, 1.5)" at (960, 380).
4. With "That gives forty-five": the line to (45, 7.5); "bus: (45, 7.5)" at (960, 460).
5. With "The gradient of the bus part": the run of 15 min and the rise of 6 km, both from points of
   the line; with "is twenty-four": 6 ÷ 15 × 60 = 24 km/h in success at (960, 560).
6. With "units up, per the units across": "rate = up units per across unit" at (960, 660).

**Duration:** 40 s

## Scene 7: Straight or curved, and misleading graphs

**Narration:**
"A straight line means a steady rate. A curve means the rate changes. This cup of tea cools by
thirty-five degrees in the first ten minutes, but only seventeen and a half in the next ten. The
curve gets less steep, so the tea cools more slowly. Now be careful. These two graphs show the same
prices, from forty to forty-four pounds. On the right, the axis starts at forty, so a small rise
looks huge. Always check where the axes start. And on a distance-time graph, the steeper line is the
faster one, not the higher one."

**On screen:**
1. 0.0 s: a grid on the left, time 0 to 40 minutes and temperature 0 to 100 °C (left edge 200, top
   260, 10 px a minute, 4 px a degree), the room line at 20 °C.
2. With "This cup of tea": the cooling curve draws on, with dots at (0, 90), (10, 55), (20, 37.5).
3. With "thirty-five degrees": the drop "−35" by the first 10 minutes; with "seventeen and a half":
   "−17.5" by the next 10.
4. 0.0 s: two small grids on the right, months 1 to 4 across, the left price axis from 0 and the
   right one from 40. With "These two graphs": the prices 40, 41, 42 and 44 drawn on both.
5. With "looks huge": "looks huge" in danger under the right grid and "a small rise" in success
   under the left.
6. With "the steeper line": "steeper = faster, not higher" at (960, 830).

**Duration:** 34 s

## Scene 8: Summary

**Narration:**
"To sum up. On a distance-time graph, up is moving away, flat is stopped, and down is coming back.
The steeper the line, the faster. Read conversion graphs up and across, and say about when the
factor is rounded. Narrow containers fill steeply. A gradient is a rate, with units like kilometres
per hour. And always check the axes before you believe a graph."

**On screen:**
1. 0.0 s: "Summary" at (960, 150).
2. Five lines from y = 270 at x = 400, each with its words.
3. One second after "before you believe a graph": the brass arc at (960, 790).

**Duration:** 26 s
