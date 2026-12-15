# Representing functions: video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.4 Representing functions (with the
  Year 9 part: function machines that use powers)
- **Target length:** about 4 minutes 30 seconds (8 scenes, about 3 750 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a
  minute
- **Learning objectives:**
  - Know the words function, function machine, input, output, one-step and two-step function.
  - Work out outputs with a function machine, and write the function as an equation y = 2x + 5.
  - Show a function as a table of values and as a mapping diagram.
  - Work out an input from an output by undoing the steps, the last step first, and write the
    reverse equation of the inverse function.
  - Find a function from a table of values: the rise in the outputs, then adjust.
  - Keep the order of the steps: y = 2(x + 5), y = x² + 4 and y = (x + 4)²; run a square backwards
    to two inputs, or one when the inputs are positive.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook in the
  first ten seconds: Hagar sends her cousin Bassel the start time of the school felucca trip in her
  secret code (times two, then add five): the message is 23. Bassel says half past six. Answered in
  scene 4 (nine o'clock: Bassel undid the first step first and waited on the Corniche for two and a
  half hours) and closed in scene 8 (Bassel's own coded reply, and this time he is there at nine).
  Running gag: Bassel is always fast and always undoes things in the wrong order. Bassel makes the
  classic mistakes: dividing before subtracting, and taking the first output as the number to add.
  A bracket is read "two times the bracket, x plus five", never "two lots of". Every number is
  exact.
- **Characters (all invented):** Hagar and her cousin Bassel.
- **Pronunciation:** none needed. The letters x and y are read as letters.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Operation boxes are rounded `surface` boxes with an
  `ink` stroke; the backwards machine is drawn in `skyDeep`. Outputs in `success` when they are
  said; Bassel's working in `danger`.
- Number lines are drawn to scale: each value at its true place, every mapping arrow from the exact
  point of its input to the exact point of its output.
- Titles in Jost, words in Inter, maths in KaTeX. Sentence case.
- Nothing small in the four corner zones (x below 520 or above 1400, with y below 200 or above 780).
- Every step that goes with words appears when they are said (`s.said`). x and y are centres in
  canvas pixels.

## Scene 1: Hook

**Narration:**
"Hagar is sending her cousin Bassel the start time of the school felucca trip, written in her secret code. Her code machine multiplies the time by two, then adds five, and the message says twenty-three. Bassel decodes it in two seconds and says the trip starts at half past six. Is he right, or is he about to wait on the Corniche for hours?"

**On screen:**
1. 0.0 s: title "The secret code" at (960, 130); a message card at (960, 330) "Trip starts at: ?".
2. "multiplies the time by two": the machine "× 2" then "+ 5" at y = 520.
3. "says twenty-three": "23" in the card, `brassDeep`.
4. "half past six": "Bassel: 6:30" at (960, 700) in `danger`.
5. "a very long time": a large "?" at (1300, 700).

**Duration:** 24 s

## Scene 2: A function machine

**Narration:**
"Hagar's code is a function: a rule that turns every input number into exactly one output number. Her machine has two steps, so it is a two-step function, and a machine with one step is a one-step function. Put in four, and four times two is eight, then eight plus five is thirteen. Now follow the letter x through the machine, and it becomes two x, then two x plus five. Call the output y, and write the equation y equals two x plus five. Two x plus five equals y is also correct, but we usually start with y equals."

**On screen:**
1. 0.0 s: title "A function machine" at (960, 130); "input", the boxes "× 2" and "+ 5", "output" at y = 300.
2. "a rule that turns every input": "function: each input gives exactly one output" at (960, 200), `muted`.
3. "two-step function": "two-step" under the machine; "one-step function": "one-step: one box" beside it.
4. "Put in four": 4 → 8 → 13 along the machine at y = 300, 13 in `success` at "is thirteen".
5. "follow the letter x": x → 2x → 2x + 5 at y = 450.
6. "write the function as the equation": "y = 2x + 5" at (960, 610), underlined.
7. "You could also write": "2x + 5 = y" at (960, 720), `muted`; "we usually start with y": "usually y = …" beside it.

**Duration:** 40 s

## Scene 3: Tables and mapping diagrams

**Narration:**
"Put several inputs through, and keep the results in a table of values. The inputs zero, one, two and three give the outputs five, seven, nine and eleven. A mapping diagram shows the same function with two number lines, one for the inputs and one for the outputs. An arrow joins each input to its output, so zero maps to five, and one maps to seven. Notice that each time the input goes up by one, the output goes up by two."

**On screen:**
1. 0.0 s: "y = 2x + 5" at (960, 130).
2. "table of values": a table at y = 230 and 300: x 0, 1, 2, 3 and y 5, 7, 9, 11, each output at its words.
3. "two number lines": input line 0 to 12 at y = 470, output line 0 to 12 at y = 690, both to scale.
4. "an arrow joins each input": arrows from 0 to 5, 1 to 7, 2 to 9, 3 to 11, each from the exact point to the exact point.
5. "goes up by two": "+2" between the outputs in the table, `brassDeep`.

**Duration:** 36 s

## Scene 4: Run it backwards

**Narration:**
"Now decode the message twenty-three by running the machine backwards. Use the inverse of each step, and always undo the last step first. The last step added five, so subtract five, and twenty-three minus five is eighteen. Then undo times two by dividing, and eighteen divided by two is nine. The trip starts at nine o'clock, and nine times two plus five is twenty-three, so it checks. Bassel divided first and subtracted second, so he waited on the Corniche with the fishermen for two and a half hours!"

**On screen:**
1. 0.0 s: the machine "× 2" then "+ 5" at y = 250, "?" in, "23" out.
2. "running the machine backwards": the backwards machine in `skyDeep` at y = 450: "23", "− 5", "÷ 2", arrows to the left.
3. "is eighteen": "18"; "is nine": "9" in `success`.
4. "The trip starts at nine": "Trip: 9:00" at (960, 600) in `success`; "so it checks": "9 × 2 + 5 = 23" at (960, 680), `muted`.
5. "Bassel divided first": "23 ÷ 2 = 11.5, 11.5 − 5 = 6.5" at (960, 800) in `danger`, struck through at "two and a half hours".

**Duration:** 40 s

## Scene 5: The inverse function

**Narration:**
"Hagar writes the whole decoder as one equation, called the reverse equation. Start with the output y, subtract five, and then divide by two. So x equals y minus five, all over two, which is the equation of the inverse function. For the message thirty-one, thirty-one minus five is twenty-six, and twenty-six divided by two is thirteen. Check it forwards: thirteen times two plus five is thirty-one."

**On screen:**
1. 0.0 s: title "The inverse function" at (960, 130); "y = 2x + 5" at (960, 230).
2. "Start with the output y": the inverse machine y → "− 5" → "÷ 2" → x at y = 360, `skyDeep`; y − 5 and then (y − 5)/2 under it.
3. "So x equals": "x = (y − 5)/2" at (960, 530), underlined.
4. "For the message thirty-one": "y = 31: x = (31 − 5)/2" then "= 13" at "is thirteen" at (960, 680).
5. "Check it forwards": "13 × 2 + 5 = 31" at (960, 790), `muted`.

**Duration:** 34 s

## Scene 6: Find the function from a table

**Narration:**
"Next week Hagar changes her code, and Bassel only sees a table of values. One gives three, two gives ten, three gives seventeen, and four gives twenty-four. The outputs go up by seven each time the input goes up by one, so start with seven x. Seven x gives seven, fourteen, twenty-one and twenty-eight, and every output is four less. So the new function is y equals seven x minus four. Bassel guessed seven x plus three, from the first output, but that turns one into ten and fails on the first line."

**On screen:**
1. 0.0 s: title "Find the function" at (960, 130); a table "x" 1 to 4 at y = 260.
2. "One gives three": "y" 3, 10, 17, 24 at y = 360, each at its words; "+7" hops at "go up by seven".
3. "Seven x gives": "7x" 7, 14, 21, 28 at y = 470 in `skyDeep`; "−4" under each at "four less", `brassDeep`.
4. "So the new function": "y = 7x − 4" at (960, 670), `success`.
5. "Bassel guessed": "Bassel: y = 7x + 3, 1 → 10" at (960, 800) in `danger`, struck through at "fails".

**Duration:** 40 s

## Scene 7: Order and powers

**Narration:**
"The order of the steps changes the function. Add five first, then multiply by two, and you get y equals two times the bracket, x plus five. With powers, square then add four gives y equals x squared plus four, so three gives thirteen. Add four first, then square, and you get the bracket, x plus four, all squared, so three gives forty-nine. Backwards from x squared plus four equals twenty-nine, subtract four first to get twenty-five. Five squared and negative five squared are both twenty-five, so two inputs give the same output, unless the inputs must be positive."

**On screen:**
1. 0.0 s: title "Order and powers" at (960, 130).
2. "Add five first": "+ 5 then × 2" and "y = 2(x + 5)" at y = 230.
3. "Square the input": "square then + 4: y = x² + 4" at y = 340; "3 → 13" at "three gives thirteen".
4. "Add four first": "+ 4 then square: y = (x + 4)²" at y = 430; "3 → 49" at "forty-nine".
5. "Going backwards": "x² + 4 = 29, x² = 25" at (960, 570).
6. "Five squared is": "5² = 25" and "(−5)² = 25" at y = 670; "two inputs": "x = 5 or x = −5" at (960, 770); "inputs are positive": "positive: x = 5" at (960, 850) in `success`.

**Duration:** 46 s

## Scene 8: Recap and your turn

**Narration:**
"To sum up, a function turns every input into exactly one output. Run its machine forwards in order, and backwards with inverse steps, undoing the last step first. Show it as an equation, a table of values or a mapping diagram. Now it is your turn, so pause the video and decode the reply from Bassel. His machine multiplies by three, then subtracts four, and his message says thirty-eight. Add four to get forty-two, then divide by three to get fourteen. Bassel is bringing fourteen sandwiches, and this time he will be there at nine."

**On screen:**
1. Three recap rows at x = 240, y = 230, 340, 450, each with a brass dot, each when said.
2. "Now it is your turn": the rows fade; a card at (960, 330) "Your turn: Bassel codes with × 3, then − 4. His message is 38. What did he code?"; "pause the video": a brass arc closes at (1560, 250).
3. "Add four to get": "38 + 4 = 42"; "divide by three": "42 ÷ 3 = 14" at (960, 560) and (960, 650).
4. "fourteen sandwiches": "14 sandwiches, at the Nile at 9:00" at (940, 770) in `success` with a tick.

**Duration:** 40 s

---

**Total:** 24 + 40 + 36 + 40 + 34 + 40 + 46 + 40 = 300 s planned; the voice reads faster than the
plan (about 4 minutes 30 seconds expected).
