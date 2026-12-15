# Functions: video script

- **Lesson:** Year 8, Unit 11 Graphs, lesson 11.1 Functions (with the Year 9 part: functions in
  other forms, points on a line, solving with a graph)
- **Target length:** about 4 minutes 45 seconds (8 scenes, 285 seconds, about 700 words at about
  145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Complete a table of values for a linear function written as y = mx + c.
  - Plot the points, see that they lie on a straight line, and join them with a ruler.
  - Read outputs from inputs, and inputs from outputs, on the graph.
  - Rearrange functions such as x + y = 6 and 2y = x + 4 to make y the subject.
  - Check whether a point lies on a line by substituting, and solve a simple equation with a
    graph.
- **Pronunciation:** none needed. The letters x and y are read as letters.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Grids are drawn from their functions: every point is
  placed at its coordinates and every line runs between two points worked out from its rule.
  Grid lines `line`, axes `ink`, the function's line `skyDeep`, points `ink`.
- Numbers on the axes sit outside the grid, under the bottom edge and left of the left edge, so
  that no grid line crosses them.
- Titles in Jost 500, body in Inter. Wrong values in `danger`, right ones in `success`.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).

## Scene 1: Hook

**Narration:**
"A taxi ride in Giza costs ten pounds to start, plus three pounds for every kilometre. So a four
kilometre trip costs three times four, plus ten. That is twenty-two pounds. The distance goes in,
and the cost comes out. A rule like this is called a function. We write it as y equals three x plus
ten. Today we turn functions into tables, and then into straight-line graphs."

**On screen:**
1. 0.0 s: the title "Functions" at (960, 130), Jost 56 px.
2. With "ten pounds to start": "10 pounds to start" at (960, 260). With "three pounds for every
   kilometre": "+ 3 pounds a km" at (960, 320).
3. With "a four kilometre trip": the input "4 km" at (560, 480); the rule box "× 3, then + 10" at
   (960, 480).
4. With "That is twenty-two pounds": the output "22 pounds" at (1360, 480) and the arrows.
5. With "The distance goes in": the labels "input" and "output" under the two ends.
6. With "called a function": "function" over the rule box. With "We write it": "y = 3x + 10" at
   (960, 700), 80 px.

**Duration:** 30 s

## Scene 2: A table of values

**Narration:**
"Here is another function. y equals two x plus one. To use it, multiply the input by two, then add
one. Let's make a table of values. Start with x equals negative two. Two times negative two is
negative four. Add one, and the output is negative three. Next, x equals negative one. Two times
negative one, plus one, is negative one. When x is zero, y is one. When x is one, y is three. And
when x is two, y is five. The brackets keep the signs right."

**On screen:**
1. 0.0 s: "y = 2x + 1" at (960, 170), 72 px; the empty table at y = 380 and 500, its inputs
   negative 2 to 2 in place.
2. With "multiply the input by two": "× 2, then + 1" at (960, 260) in `muted`.
3. With "Two times negative two": "2 × (−2) + 1" at (960, 660); with "the output is negative three":
   "= −3" after it and the output −3 in the table.
4. With "Two times negative one": "2 × (−1) + 1 = −1" at (960, 750) and the output −1.
5. With "y is one", "y is three" and "y is five": each output appears in the table.
6. With "The brackets keep": the brackets of both working lines turn `brassDeep`.

**Duration:** 38 s

## Scene 3: Plot the points

**Narration:**
"Each column of the table gives a point. The input is the x coordinate, and the output is the y
coordinate. So the first point is negative two, negative three. Go across to negative two, then
down to negative three. Then plot negative one, negative one. Then zero, one. Then one, three. And
two, five. Look! The points lie in a straight line. Join them with a ruler, and carry the line on
past the end points. This line is the graph of y equals two x plus one."

**On screen:**
1. 0.0 s: a grid from x = −3 to 3 and y = −4 to 7 (58 px squares, origin at (774, 556)) with its
   axes and numbers; the title "Plot the points" at (1340, 240).
2. With "the first point is": "(−2, −3)" in the list at (1150, 330). With "Go across": a dashed
   path along the x-axis to −2, then down to −3, and the point.
3. With "negative one, negative one", "zero, one", "one, three" and "two, five": each point and its
   coordinates in the list.
4. With "Join them with a ruler": the line through all five points, from (−2.5, −4) to (3, 7),
   drawn in `skyDeep`.
5. With "This line is the graph": "y = 2x + 1" at (1150, 720) in `skyDeep`.

**Duration:** 38 s

## Scene 4: Read the graph

**Narration:**
"Every point on the line fits the rule, not only the ones we plotted. So we can read the graph.
Take the input one and a half. Go up to the line, then across. The output is four. Check: two
times one and a half is three, plus one is four. Now go the other way. Which input gives the output
six? Go across from six to the line, then down. The input is two and a half."

**On screen:**
1. 0.0 s: the same grid and the line of y = 2x + 1; "Read the graph" at (1340, 240).
2. With "Take the input one and a half": a marker at x = 1.5 on the x-axis; with "Go up to the
   line": a dashed `brassDeep` path up to (1.5, 4) and across to the y-axis.
3. With "The output is four": "input 1.5 → output 4" at (1150, 360). With "Check": "2 × 1.5 + 1 =
   4" at (1150, 430) in `muted`.
4. With "Go across from six": a dashed `success` path from y = 6 across to (2.5, 6) and down.
5. With "The input is two and a half": "output 6 → input 2.5" at (1150, 560).

**Duration:** 32 s

## Scene 5: Points in a straight line

**Narration:**
"The points of a function like this always lie on one straight line. That helps you spot mistakes.
Salma made a table for y equals three minus x. She plotted her points. One point is out of line.
It is the point for x equals two. Three minus two is one, not two. Fix the value, and the point
moves back onto the line."

**On screen:**
1. 0.0 s: a grid from x = −1 to 5 and y = −2 to 4 (80 px squares); "y = 3 − x" at (1340, 260).
2. With "She plotted her points": the points (0, 3), (1, 2), (2, 2), (3, 0), (4, −1); Salma's
   outputs "3, 2, 2, 0, −1" at (1340, 360).
3. With "One point is out of line": the line through the four right points; the point (2, 2)
   turns `danger`.
4. With "Three minus two is one": "3 − 2 = 1" at (1340, 520).
5. With "Fix the value": the point moves down to (2, 1) on the line and turns `success`.

**Duration:** 28 s

## Scene 6: Other forms

**Narration:**
"Some functions are written another way. Take x plus y equals six. To make a table, first make y
the subject. Subtract x from both sides. Now y equals six minus x. Here is another one. Two y
equals x plus four. Divide every term by two. So y equals a half x, plus two. Choose even inputs,
and the outputs are whole numbers. When x is negative four, y is zero. When x is zero, y is two.
When x is four, y is four."

**On screen:**
1. 0.0 s: "Make y the subject" at (960, 150); the line `line` dividing the page at x = 960.
2. With "Take x plus y equals six": "x + y = 6" at (620, 300). With "Subtract x": "− x on both
   sides" at (620, 400) in `muted`. With "Now y equals six minus x": "y = 6 − x" at (620, 500).
3. With "Two y equals x plus four": "2y = x + 4" at (1300, 300). With "Divide every term": "÷ 2"
   at (1300, 400). With "So y equals a half x": "y = ½x + 2" at (1300, 500).
4. With "Choose even inputs": a small table at (1300, 640); its outputs appear as they are said.

**Duration:** 38 s

## Scene 7: On the line? Solve with a graph

**Narration:**
"Is a point on a line? Substitute its coordinates. Is four, two on the line x plus y equals six?
Four plus two is six. Yes, it is on the line. What about three, five? Three plus five is eight, not
six. So it is not on the line. A graph can also solve an equation. To solve two x plus one equals
seven, use the graph of y equals two x plus one. Find seven on the y axis. Go across to the line,
then down. x equals three. Check: two times three, plus one, is seven."

**On screen:**
1. 0.0 s: "On the line?" at (620, 180); "x + y = 6" at (620, 270).
2. With "Four plus two is six": "(4, 2): 4 + 2 = 6" at (620, 360); with "Yes, it is": "on the
   line" in `success`.
3. With "Three plus five is eight": "(3, 5): 3 + 5 = 8" at (620, 470); with "So it is not": "not
   on the line" in `danger`.
4. With "A graph can also solve": a grid from x = −1 to 4 and y = −1 to 9 on the right (60 px
   squares), "2x + 1 = 7" at (620, 640).
5. With "use the graph": the line of y = 2x + 1 from (−1, −1) to (4, 9). With "Find seven": the
   level y = 7 in `brassDeep`.
6. With "Go across to the line": the meeting point (3, 7); with "then down": a dashed line to
   x = 3. With "x equals three": "x = 3" at (620, 740) in `success`.

**Duration:** 44 s

## Scene 8: Watch out, and summary

**Narration:**
"Watch out for three mistakes. Use brackets for a negative input. Write the input first in the
coordinates. And when you rearrange, divide every term, not just one. To sum up. A function turns
each input into one output. A table of values gives you points. The points of a linear function
lie on a straight line. Read the graph from input to output, or back again. And rearrange other
forms to make y the subject first."

**On screen:**
1. 0.0 s: "Watch out" at (960, 150).
2. With "Use brackets", "Write the input first" and "divide every term": the three mistakes, one
   under the other, from y = 260, each with its right form.
3. With "To sum up": the mistakes fade; "Summary" at (960, 150).
4. With each summary sentence: its line, from y = 280.
5. At the end: one thin brass arc closes under the summary.

**Duration:** 37 s
