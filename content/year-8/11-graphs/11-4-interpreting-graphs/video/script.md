# Interpreting graphs: video script

- **Lesson:** Year 8, Unit 11 Graphs, lesson 11.4 Interpreting graphs, with the matching Year 9
  section taught in the same lesson (straight-line graphs as rates, their equations, and using
  them to predict)
- **Target length:** 4 to 5 minutes (8 scenes, about 3 800 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4)
- **Learning objectives:**
  - Read a graph with several parts: moving away, stopped, coming back, with times on a 24-hour
    clock.
  - Find a speed as the gradient of a distance-time graph; compare two journeys and say what a
    crossing point means.
  - On a cost graph, read the fixed charge as the y-intercept and the charge per hour as the
    gradient; write the rule; find where two lines give the same cost.
  - Read a falling straight line as a steady rate of decrease, write its equation and find when
    it reaches zero.
  - Tell a speed-time graph from a distance-time graph by reading the axis labels first.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook is a
  real choice on the Nile corniche: two bike-hire shops, one with a starting charge and one
  without. Bassel is sure the shop with no starting charge is always cheaper; the crossing point
  of the two cost lines settles it in scene 5, and the "Your turn" adds a third shop. Running
  gag: Bassel reads every graph in one glance and the graph always wins (he reads "higher" as
  "faster", and a flat line on a speed-time graph as "stopped"). Curved graphs (a changing rate) are taught in the notes. Every number is exact; the
  humour never changes the maths.
- **Characters (all invented):** Rahma and her brother Bassel. They appear in no other lesson.
- **Pronunciation:** none needed. Clock times are spoken as "fourteen hundred", "fourteen
  twenty-five", "fifteen thirty".

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Every graph is drawn through its grid's own mapping
  from coordinates to the canvas: each corner of a line, each crossing point and each reading is
  placed from its numbers. Rahma's ride: (0, 0), (20, 4), (60, 4), (90, 0) in minutes after
  14:00 and km. Bassel: (10, 0) to (25, 4). Shop A: C = 10h + 20; shop B: C = 15h. Tank:
  w = 600 − 50t. Train: (0, 0), (20, 20), (50, 20), (60, 0) in seconds and m/s.
- Grid lines `line`, axes `ink`, the first line `skyDeep`, a second line `brassDeep`, readings
  dashed. Numbers on the axes sit outside the grid.
- Titles in Jost 500, body in Inter. Right answers in `success`, mistakes in `danger`.
- One brass arc at the very end, the only decoration.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).

## Scene 1: Hook

**Narration:**
Rahma and her brother Bassel want to hire bikes on the Nile corniche this afternoon. Shop A charges twenty pounds to start, and then ten pounds for every hour. Shop B has no starting charge, but every hour costs fifteen pounds. Bassel is completely sure that no starting charge is always cheaper. By the end of this video, one graph will tell you exactly when to choose each shop.

**On screen:**
1. 0.0 s: the title "Interpreting graphs" at (960, 130), Jost 56 px.
2. With "Shop A charges": a card at (680, 400): "Shop A", "20 pounds to start", "+ 10 pounds an hour".
3. With "Shop B has no starting charge": a card at (1240, 400): "Shop B", "no starting charge", "15 pounds an hour".
4. With "Bassel is completely sure": "Bassel: “no starting charge is always cheaper!”" at (960, 620) in muted.
5. With "one graph will tell you": a brass question mark pops at (960, 720).

**Duration:** 30 s

## Scene 2: A graph with several parts

**Narration:**
First, a graph with several parts, drawn by Rahma's phone on a bike ride. Time goes across on a twenty-four hour clock, and her distance from home goes up. She leaves at fourteen hundred and rides four kilometres in twenty minutes. Then the line is flat for forty minutes, because she has stopped to watch the feluccas. The last part goes down, so she is coming back, and she is home at fifteen thirty. Going down means getting closer to home, not riding downhill.

**On screen:**
1. 0.0 s: a grid, time 14:00 to 15:40 across (labels every 20 minutes) and 0 to 5 km up (left edge 220, top 250, 7.2 px a minute, 84 px a km).
2. With "a graph with several parts": Rahma's line through (0, 0), (20, 4), (60, 4), (90, 0) draws on.
3. With "Time goes across": "time" under the grid; with "her distance from home goes up": "distance from home (km)" above it.
4. With "rides four kilometres in twenty minutes": the first part brightens; "up: moving away, 4 km in 20 min" at (1000, 290).
5. With "Then the line is flat": the second part brightens; "flat: stopped" at (1000, 400); with "forty minutes": "40 min".
6. With "The last part goes down": the third part brightens; "down: coming back" at (1000, 510); with "fifteen thirty": "home at 15:30" at (1400, 510).
7. With "not riding downhill": "down ≠ downhill" in danger at (1000, 620).

**Duration:** 42 s

## Scene 3: Speed is the gradient

**Narration:**
On a distance-time graph, the gradient is the speed. Four kilometres in twenty minutes, a third of an hour, is twelve kilometres per hour. Coming back, four kilometres in half an hour is eight kilometres per hour, so that line is less steep. Bassel leaves ten minutes after Rahma and rides at sixteen kilometres per hour. Her line is higher, so Bassel moans that she is faster. Wrong again, Bassel, because faster means steeper, not higher. Where the lines cross, they are in the same place at the same time, so he catches her at fourteen twenty-five.

**On screen:**
1. 0.0 s: the grid and Rahma's line of scene 2.
2. With "the gradient is the speed": "speed = gradient = distance ÷ time" at (1000, 280).
3. With "a third of an hour": "4 km in ⅓ hour"; with "is twelve kilometres per hour": "= 12 km/h", at (1000, 360).
4. With "four kilometres in half an hour": "back: 4 km in ½ hour"; with "is eight kilometres per hour": "= 8 km/h", at (1000, 440).
5. With "Bassel leaves ten minutes": his line from (10, 0) to (25, 4) draws on in brassDeep; with "sixteen kilometres per hour": "Bassel: 16 km/h" at (1000, 520).
6. With "Her line is higher": "higher = faster?" at (1000, 600) in muted; with "Wrong again": struck through in danger; with "faster means steeper": "steeper = faster" in success at (1340, 600).
7. With "Where the lines cross": a success dot at (25, 4); with "fourteen twenty-five": "Bassel catches up at 14:25" at (1000, 680).

**Duration:** 48 s

## Scene 4: The fixed charge and the rate

**Narration:**
Back to the bikes, with the cost graph for shop A, hours across and pounds up. At zero hours the cost is already twenty pounds, the fixed charge, which is the y-intercept. Each extra hour adds ten pounds, so the gradient is ten pounds per hour. The rule is cost equals ten times the hours plus twenty, just like y equals m x plus c. For three hours, go up from three to the line and then across, which gives fifty pounds.

**On screen:**
1. 0.0 s: a grid, hours 0 to 6 across and cost 0 to 100 pounds up (left edge 240, top 250, 110 px an hour, 4.2 px a pound).
2. With "the cost graph for shop A": the line of C = 10h + 20 from (0, 20) to (6, 80) draws on in brassDeep.
3. With "already twenty pounds": a dot at (0, 20) and "fixed charge = 20 pounds" at (1080, 300); with "which is the y-intercept": "= y-intercept" under it.
4. With "Each extra hour adds ten pounds": a step from (2, 40) across to (3, 40) and up to (3, 50), "+10"; with "the gradient is ten pounds per hour": "gradient = 10 pounds per hour" at (1080, 450).
5. With "The rule is": "C = 10h + 20" at (1080, 540); with "y equals m x plus c": "y = mx + c" beside it in muted.
6. With "go up from three": a dashed reading up from (3, 0) to the line and across to (0, 50); with "which gives fifty pounds": "3 hours: 50 pounds" in success at (1080, 630).

**Duration:** 38 s

## Scene 5: Where two lines cross

**Narration:**
Now add shop B, whose line starts at zero and is steeper, at fifteen pounds per hour. The lines cross at four hours and sixty pounds, where both shops cost the same. Check it with the rules, twenty plus four tens is sixty, and four fifteens are sixty too. For less than four hours, B's line is lower, so B is cheaper. For more than four hours A is cheaper, and five hours cost seventy pounds at A but seventy-five at B. So Bassel is only half right, which for Bassel is a good day.

**On screen:**
1. 0.0 s: the grid and shop A's line of scene 4, labelled "A".
2. With "Now add shop B": the line of C = 15h from (0, 0) to (6, 90) draws on in skyDeep, labelled "B".
3. With "The lines cross": a success dot at (4, 60) and dashed lines to both axes; with "both shops cost the same": "same cost: 4 hours, 60 pounds" at (1080, 300).
4. With "Check it with the rules": "20 + 4 × 10 = 60" at (1080, 380); with "four fifteens are sixty": "4 × 15 = 60" beside it.
5. With "B is cheaper": "under 4 hours: B is cheaper" at (1080, 470); with "A is cheaper": "over 4 hours: A is cheaper" at (1080, 550).
6. With "seventy-five at B": dots at (5, 70) and (5, 75) and "5 hours: A 70, B 75" at (1080, 630); with "only half right": "Bassel: half right" in muted at (1080, 710).

**Duration:** 40 s

## Scene 6: A rate that goes down

**Narration:**
A falling straight line shows a steady rate of decrease. Their roof tank holds six hundred litres, and during a water cut it drains steadily to four hundred litres in four hours. The line falls two hundred in four hours, so the gradient is negative fifty, and the water drops fifty litres every hour. The equation is w equals six hundred minus fifty t. Six hundred divided by fifty is twelve, so the tank is empty after twelve hours.

**On screen:**
1. 0.0 s: a grid, hours 0 to 12 across and water 0 to 700 litres up (left edge 240, top 250, 60 px an hour, 0.6 px a litre).
2. With "holds six hundred litres": a dot at (0, 600); with "four hundred litres in four hours": the line to (4, 400) and a dot there.
3. With "The line falls two hundred": a step from (0, 600) across to (4, 600) and down to (4, 400), "4 hours" and "−200"; with "the gradient is negative fifty": "gradient = −200 ÷ 4 = −50" at (1080, 300).
4. With "fifty litres every hour": "falls 50 litres per hour" at (1080, 380).
5. With "The equation is": "w = 600 − 50t" at (1080, 470).
6. With "Six hundred divided by fifty is twelve": the line goes on to (12, 0) and "600 ÷ 50 = 12" at (1080, 560); with "empty after twelve hours": a success dot at (12, 0) and "empty after 12 hours" at (1080, 640).

**Duration:** 38 s

## Scene 7: Speed-time graphs

**Narration:**
Careful, because not every graph is a distance-time graph. This speed-time graph shows a metro train between two stations. Its speed rises steadily to twenty metres per second in twenty seconds. Then the line is flat for thirty seconds, and Bassel announces that the train has stopped. A train stopped at twenty metres per second would be quite a trick, because flat here means a steady speed. Then it slows down to a stop in ten seconds. So always read the labels on the axes first of all.

**On screen:**
1. 0.0 s: a grid, time 0 to 60 seconds across and speed 0 to 25 m/s up (left edge 220, top 250, 11 px a second, 16 px a metre per second), "speed (m/s)" above it and "time (seconds)" under it.
2. With "This speed-time graph shows": "speed-time graph" at (960, 150).
3. With "rises steadily": the line from (0, 0) to (20, 20); "speeding up steadily" at (1040, 290).
4. With "Then the line is flat": the line on to (50, 20); with "the train has stopped": "Bassel: “stopped!”" at (1040, 370) in muted; with "quite a trick": struck through in danger; with "flat here means a steady speed": "flat: steady speed, 20 m/s" in success at (1040, 450).
5. With "slows down to a stop": the line on to (60, 0); "slowing down to a stop" at (1040, 530).
6. With "read the labels": the label "speed (m/s)" is ringed and "read the axis labels first" at (1040, 630).

**Duration:** 46 s

## Scene 8: Summary and your turn

**Narration:**
To sum up, on a distance-time graph the gradient is the speed, and on a cost graph the y-intercept is the fixed charge and the gradient is the cost per hour. Where two lines cross, the two amounts are equal. Here is your turn, with shop C, which charges thirty pounds to start and five pounds an hour. After how many hours do shops C and B cost the same? Pause the video now and work it out for yourself. B costs ten pounds more each hour, which makes up the thirty pounds in three hours, so both cost forty-five pounds. And Bassel has finally started reading the labels first.

**On screen:**
1. 0.0 s: "Summary" at (960, 150).
2. Three rows at x = 330, y = 250, 330, 410, each with a brass dot, each as it is said: "distance-time graph: gradient = speed", "cost graph: y-intercept = fixed charge, gradient = cost per hour", "two lines cross: the two amounts are equal".
3. With "Here is your turn": a card at (960, 540): "Your turn: shop C charges 30 pounds to start and 5 pounds an hour. After how many hours do shops C and B cost the same?"
4. With "Pause the video": a brass arc closes at (1660, 540).
5. With "B costs ten pounds more": "30 + 5h = 15h" at (700, 680); with "makes up the thirty pounds": "30 = 10h" at (1100, 680); with "in three hours": "h = 3" in success at (700, 750); with "forty-five pounds": "45 pounds each" in success at (1100, 750).

**Duration:** 48 s

**Total:** 30 + 42 + 48 + 38 + 40 + 38 + 46 + 48 = 330 s planned; the voice reads faster than the
plan, so the video is expected at 4 to 5 minutes.
