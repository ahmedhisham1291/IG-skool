# Representing functions: video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.4 Representing functions (with the
  Year 9 extension: more forms, a function from two pairs and the inverse of a two-step function)
- **Target length:** about 4 minutes 40 seconds (8 scenes, 280 seconds, about 680 words at about
  145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Find outputs from inputs with a function machine of one or two operations.
  - Find an input from an output by undoing the operations, the last one first.
  - Show a function as a mapping diagram and as a table of values.
  - Write a function as y equals three x plus one, or x maps to three x plus one.
  - Find a linear function from a table of values or from two input and output pairs.
  - Use functions in more forms (a bracket, a division, a square) and find the inverse of a
    two-step function.
- **Pronunciation:** none needed. The letters x and y are read as letters.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Operation boxes are rounded rectangles (radius 20) with a
  `surface` fill and an `ink` stroke; the backwards machine is drawn in `sky-deep`. Numbers and
  maths in KaTeX, `ink`; outputs in `success` when they are said.
- Number lines are drawn to scale: each value sits at its true place, and every mapping arrow runs
  from the exact point of its input to the exact point of its output.
- Titles in Jost 500, body in Inter. Wrong working in `danger`, right working in `success`.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).
- Graphs of functions belong to a later lesson; this video draws no graph.

## Scene 1: Hook

**Narration:**
"Yara has a phone game with a secret rule. She types two, and the game answers seven. She types
five, and it answers sixteen. She types ten, and it answers thirty-one. Can you find the rule? A rule
like this is called a function. Each number you put in gives exactly one number out."

**On screen:**
1. 0.0 s: the title "A secret rule" at (960, 150), Jost 52 px, and a phone outline (ink, radius 28)
   at (960, 470).
2. With "She types two": "2 → 7" in the phone at y = 380. With "She types five": "5 → 16" at
   y = 470. With "She types ten": "10 → 31" at y = 560.
3. With "Can you find the rule": a `brass` "?" at (1240, 470).
4. With "called a function": the word "function" at (960, 720), Jost 48 px, `skyDeep`. With "exactly
   one number out": "one input, one output" under it at (960, 790) in `muted`.

**Duration:** 26 s

## Scene 2: A function machine

**Narration:**
"Here is the rule as a machine. It multiplies by three, then adds one. Put in five. Five times three
is fifteen. Fifteen plus one is sixteen. Follow a letter x through the machine. It becomes three x,
then three x plus one. So we write y equals three x plus one. Or, with an arrow, x maps to three x
plus one. The order matters. Add one first and five becomes eighteen. That machine is three times the bracket, x plus one."

**On screen:**
1. 0.0 s: two boxes "× 3" at (840, 300) and "+ 1" at (1140, 300), with arrows between, and
   "input" and "output" labels in `muted`.
2. With "Put in five": "5" at (600, 300). With "is fifteen": "15" at (990, 300). With "is
   sixteen": "16" at (1340, 300) in `success`.
3. With "Follow a letter x": "x" at (600, 440). With "It becomes three x": "3x" at (990, 440). With
   "then three x plus one": "3x + 1" at (1320, 440).
4. With "So we write": "y = 3x + 1" at (960, 580). With "with an arrow": "x → 3x + 1" at (960, 670)
   in `brassDeep`.
5. With "Add one first": "5 + 1 = 6, 6 × 3 = 18" at (960, 770) in `danger`. With "That machine
   is": "y = 3(x + 1)" beside it is replaced by the line "3(x + 1) is not 3x + 1".

**Duration:** 40 s

## Scene 3: Run it backwards

**Narration:**
"Now the game answers twenty-two. What did Yara type? Run the machine backwards. Undo each step with
its inverse. And undo the last step first. The last step added one, so take one away. Twenty-two
minus one is twenty-one. Then undo times three. Twenty-one divided by three is seven. She typed
seven. Check. Seven times three plus one is twenty-two."

**On screen:**
1. 0.0 s: the machine "× 3" then "+ 1" across the top at y = 260, the output "22" at (1340, 260).
2. With "Run the machine backwards": the backwards machine in `skyDeep` at y = 500: "22" at
   (1340, 500), box "− 1" at (1140, 500), box "÷ 3" at (840, 500), arrows pointing left.
3. With "Twenty-two minus one is twenty-one": "21" at (990, 500). With "Twenty-one divided by three
   is seven": "7" at (620, 500) in `success`.
4. With "Check": "7 × 3 + 1 = 22" at (960, 700) in `muted`.

**Duration:** 32 s

## Scene 4: Mapping diagrams and tables

**Narration:**
"We can also draw a function. Put the inputs on one number line and the outputs on another. Draw an
arrow from each input to its output. Zero goes to one. One goes to four. Two goes to seven. Three
goes to ten. Four goes to thirteen. This is a mapping diagram. The same pairs fit in a table of
values. Look at the outputs. They go up by three each time. Three is the number x is multiplied by."

**On screen:**
1. 0.0 s: "y = 3x + 1" at (960, 150). Two number lines from 0 to 14, from x = 600 to x = 1320,
   inputs at y = 300 and outputs at y = 560, labels in Jost 30 px.
2. With each "goes to": an arrow (`skyDeep`) from the input's exact point to the output's exact
   point, with a dot on each end.
3. With "table of values": a table at y = 690 to 770, inputs 0 to 4 and outputs 1, 4, 7, 10, 13.
4. With "They go up by three": "+3" marks between the outputs in `brassDeep`.

**Duration:** 36 s

## Scene 5: Find the function from a table

**Narration:**
"Here is a table with a hidden rule. The inputs are one, two, three and four. The outputs are two,
seven, twelve and seventeen. The outputs go up by five. So start with five x. Five x gives five, ten,
fifteen and twenty. Each output is three less. So y equals five x minus three. Check with four.
Five fours are twenty, minus three is seventeen. Do not just add the first output. Y equals five x
plus two is wrong."

**On screen:**
1. 0.0 s: a table at y = 300 to 420 with x: 1, 2, 3, 4 and y: 2, 7, 12, 17.
2. With "go up by five": "+5" arcs under the outputs.
3. With "Five x gives": a row "5x: 5, 10, 15, 20" at y = 560 in `skyDeep`. With "three less": "−3"
   under each in `success`.
4. With "So y equals five x minus three": "y = 5x − 3" at (960, 680) in `success`. With "Five
   fours are twenty": "5 × 4 − 3 = 17" at (960, 760) in `muted`.
5. With "Do not just add": "y = 5x + 2" with a cross at (1200, 680) in `danger`.

**Duration:** 36 s

## Scene 6: More forms

**Narration:**
"The way a function is written tells you the order. Y equals two times the bracket, x plus three. The bracket
comes first. Four plus three is seven, and seven times two is fourteen. Y equals x over two, minus
one. Divide first. Ten over two is five, minus one is four. And y equals x squared. Three squared is
nine. Negative three squared is nine too. Two inputs can give the same output. But each input still
gives just one output."

**On screen:**
1. 0.0 s: the three functions in a column at x = 620, y = 300, 480 and 660, left-aligned, in
   `brassDeep`: "y = 2(x + 3)", "y = x/2 − 1", "y = x²".
2. With "Four plus three is seven": "4 → 7" at (1100, 300). With "seven times two is fourteen":
   "→ 14" at (1300, 300) in `success`.
3. With "Ten over two is five": "10 → 5" at (1100, 480). With "minus one is four": "→ 4" at
   (1300, 480) in `success`.
4. With "Three squared is nine": "3 → 9" at (1100, 640). With "Negative three squared": "−3 → 9" at
   (1100, 720). With "Two inputs can give": a brace from both to "9", and "one output each" in
   `muted` at (960, 790).

**Duration:** 38 s

## Scene 7: Two pairs and the inverse

**Narration:**
"A linear function takes two to eleven, and five to twenty. The input goes up by three. The output
goes up by nine. So each one on the input adds three. Three times two is six, and eleven minus six
is five. So y equals three x plus five. Now the inverse. It undoes a function. Take y equals four x
minus three. The machine is times four, then minus three. The inverse is plus three, then divide by
four. So x maps to x plus three, all over four. Five goes to seventeen, and the inverse brings
seventeen back to five."

**On screen:**
1. 0.0 s: "2 → 11" at (800, 230) and "5 → 20" at (1120, 230).
2. With "The input goes up by three": "+3" under the inputs in `skyDeep`. With "The output goes up by
   nine": "+9" under the outputs in `brassDeep`. With "adds three": "9 ÷ 3 = 3" at (960, 340).
3. With "eleven minus six is five": "11 − 6 = 5" at (960, 420). With "So y equals three x plus
   five": "y = 3x + 5" at (960, 500) in `success`.
4. With "Now the inverse": the top part fades; "y = 4x − 3" at (960, 260). With "The machine is
   times four": boxes "× 4" then "− 3" at y = 380. With "The inverse is plus three": boxes "+ 3"
   then "÷ 4" in `skyDeep` at y = 520.
5. With "So x maps to": "x → (x + 3)/4" at (960, 640) in `success`. With "Five goes to seventeen":
   "5 → 17 → 5" at (960, 750) in `muted`.

**Duration:** 46 s

## Scene 8: Mistakes and summary

**Narration:**
"Watch out for two mistakes. To run a machine backwards, undo the last step first. And keep the
order. Three x plus one is not three times the bracket, x plus one. To sum up. A function turns each input into
one output. Run it forwards in order, and backwards with inverses. Show it with a mapping diagram or
a table. Find the multiplier from how the outputs rise. Now your turn. Pause the video and find this
function."

**On screen:**
1. 0.0 s: "Two mistakes" at (960, 220).
2. With "undo the last step first": "22 → −1 → ÷3 → 7" in `success` at (960, 340). With "And
   keep the order": "3x + 1 ≠ 3(x + 1)" at (960, 450).
3. With "To sum up": the mistakes leave; four summary rows appear one by one, each with its words.
4. With "Now your turn": the list leaves; a `brass`-outlined card "Your turn: 1 → 4, 3 → 14" at the
   centre. With "Pause the video": a pause sign under the card and the brass arc.

**Duration:** 32 s
