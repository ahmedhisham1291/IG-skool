# Bearings: video script

- **Lesson:** Year 8, Unit 14 Position and transformation, lesson 14.1 Bearings (with the Year 9 extension: back bearings, parallel north lines and journeys with two legs)
- **Target length:** about 4 minutes 59 seconds (8 scenes, 299 seconds, about 719 words; many are short number words such as "one hundred and eighty")
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Measure a bearing clockwise from north and write it with three figures.
  - Write the compass points as bearings: north-east is $045^\circ$.
  - Find the bearing of $B$ from $A$, and measure or draw bearings over $180^\circ$ with a protractor.
  - Find a back bearing by adding or subtracting $180^\circ$, and explain it with parallel north lines, co-interior and alternate angles.
  - Find the angle at the turn of a journey with two legs.
- **Pronunciation:** none needed. Bearings are read digit by digit ("zero six five").

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. North lines are `muted` arrows drawn straight up (the same x at both ends), with N above. The lines of a bearing are `ink`, 5 px.
- Every point is placed from a bearing and a distance: (x + d sin b, y − d cos b). Angle arcs are drawn from the same bearings, clockwise from north: bearings in `brass`, other angles (anticlockwise, co-interior, the angle at a turn) in `skyDeep`.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said.
- Keep the corner zones clear (docs/CONTENT_AGENT_BRIEF.md, section 9).

## Scene 1: Hook

**Narration:**
"A fishing boat leaves the harbour in Alexandria. The captain says: we are heading north-east. That helps, but it is not exact. A few degrees off course, and the boat misses its target by kilometres. So sailors, pilots and hikers use bearings. A bearing is one exact angle that tells you which way to go. In this lesson, we measure bearings, draw them, and find the way back."

**On screen:**
1. 0.0 s: the harbour, a dot H at (760, 760) labelled "harbour", with a north line up to y = 380.
2. At "heading north-east": a line from H on 045° and the word "north-east" in `muted`.
3. At "A few degrees off course": a `danger` dashed line on 053°, 8° off, and "8° off" beside it, placed on bearing 062° from H.
4. At "use bearings": the title "Bearings" at (960, 150), Jost 72 px.
5. At "one exact angle": the `brass` arc from north to the 045° line and "045°".

**Duration:** 30 s

## Scene 2: The bearing of B from A

**Narration:**
"Here is how to find the bearing of B from A. The word from tells you where to stand: at A. First, draw a north line at A, straight up the page. Second, turn clockwise, the way the hands of a clock move, until you face B. Third, write the angle with three figures. Here the angle is sixty-five degrees, so the bearing is zero six five. An angle of eight degrees is written zero zero eight. And north itself is zero zero zero."

**On screen:**
1. 0.0 s: the heading "The bearing of B from A" at (960, 150); points A at (640, 760) and B on 065° from A, 440 px away.
2. At "draw a north line at A": the north line from A, 400 px up.
3. At "turn clockwise": a `brass` arc from north to AB; at "until you face B" the line AB draws.
4. At "First, draw", "Second, turn" and "three figures": the rules 1 to 3 at x = 1180, y = 360, 440, 520.
5. At "the bearing is zero six five": "065°" at the arc.
6. At "zero zero eight": 8° → 008° at (1340, 660); at "north itself": north → 000° at (1340, 740).

**Duration:** 33 s

## Scene 3: Compass points

**Narration:**
"The compass points give easy bearings. East is a quarter turn, ninety degrees, written zero nine zero. South is one hundred and eighty. West is two hundred and seventy. The points in between are halfway, forty-five degrees from each neighbour. North-east is zero four five. South-east is one three five. South-west is two two five. And north-west is three one five."

**On screen:**
1. 0.0 s: a centre O at (960, 560), the north line 300 px up, and N 000° above it.
2. At "East is a quarter turn": the east line and E 090°; at "South is": S 180°; at "West is": W 270°.
3. At "The points in between": the four half-way lines in `muted`.
4. At "North-east is", "South-east is", "South-west is", "north-west is": each label and its bearing in turn.

**Duration:** 29 s

## Scene 4: Bearings over 180 degrees

**Narration:**
"A protractor only measures up to one hundred and eighty degrees. So for a bigger bearing, measure the smaller angle. This line is sixty degrees anticlockwise from north. Clockwise, the turn is a full turn less sixty. Three hundred and sixty minus sixty is three hundred. To draw a bearing of two hundred and ten degrees, think one hundred and eighty plus thirty. Carry the north line down to point south. Then measure thirty degrees clockwise past south. This line points south-west, so its bearing must be between one hundred and eighty and two hundred and seventy."

**On screen:**
1. 0.0 s: P at (620, 560) with its north line, and Q at (1300, 420) with its north line.
2. At "This line is sixty degrees": the line from P on 300°; a `skyDeep` arc of 60° and "60°".
3. At "Clockwise, the turn": the `brass` arc from north round to 300°; at "is three hundred": 360° − 60° = 300° at (620, 880).
4. At "think one hundred and eighty plus thirty": 180° + 30° = 210° at (1300, 880).
5. At "Carry the north line down": a dashed south line from Q; at "thirty degrees clockwise past south": the `skyDeep` 30° arc and the line on 210°.
6. At "points south-west": "between 180° and 270°" in `muted` under the sum.

**Duration:** 44 s

## Scene 5: Back bearings

**Narration:**
"Now the way back. The bearing of B from A is zero seven zero. What is the bearing of A from B? Draw a north line at B. To go back, you face the opposite way. That is half a turn, one hundred and eighty degrees. Seventy plus one hundred and eighty is two hundred and fifty. If a bearing is less than one hundred and eighty, add one hundred and eighty. If it is more, subtract one hundred and eighty. So the way back from two hundred and ninety is one hundred and ten."

**On screen:**
1. 0.0 s: A at (520, 700) with its north line, B on 070° from A, 680 px away, the line AB and the `brass` 070° arc at A.
2. At "Draw a north line at B": the north line at B.
3. At "half a turn": a `brass` arc at B from north clockwise round to BA; at "is two hundred and fifty": 070° + 180° = 250° at (1600, 420) and "250°" at the arc.
4. At "add one hundred and eighty": "less than 180°: add 180°" at (1600, 560); at "subtract one hundred and eighty": "more than 180°: subtract 180°" at (1600, 630).
5. At "one hundred and ten": 290° − 180° = 110° at (1600, 720).

**Duration:** 37 s

## Scene 6: Parallel north lines

**Narration:**
"Why does this work? The two north lines point the same way, so they are parallel. The line from A to B crosses both. The seventy degrees at A and the angle at B are co-interior angles. They add up to one hundred and eighty, so the angle at B is one hundred and ten degrees. Clockwise, that leaves three hundred and sixty minus one hundred and ten. That is two hundred and fifty again. There is an alternate angle too. Carry the north line at B down to point south. The angle between south and the line is seventy degrees, equal to the angle at A. One hundred and eighty plus seventy is two hundred and fifty."

**On screen:**
1. 0.0 s: the same A, B, line AB and north lines as scene 5, with the 70° arc at A.
2. At "they are parallel": arrow marks on both north lines.
3. At "the angle at B are co-interior": the `skyDeep` arc at B from BA round to north; at "is one hundred and ten degrees": "110°".
4. At "add up to one hundred and eighty": 70° + 110° = 180° at (1600, 360); at "That is two hundred and fifty again": 360° − 110° = 250° at (1600, 440).
5. At "down to point south": a dashed south line from B; at "equal to the angle at A": a `brassDeep` arc from south to BA and "70°".
6. At "one hundred and eighty plus seventy": 180° + 70° = 250° at (1600, 560).

**Duration:** 47 s

## Scene 7: A journey with two legs

**Narration:**
"A ferry sails from a port H on a bearing of zero three five to a buoy B. Then it sails on a bearing of one one zero to an island C. What is the angle H B C? At B, find the bearing back to H. Thirty-five plus one hundred and eighty is two hundred and fifteen. The bearing on to C is one hundred and ten. The angle between them is the difference. Two hundred and fifteen minus one hundred and ten is one hundred and five degrees. Careful: one hundred and ten minus thirty-five is seventy-five. That is how far the ferry turns, not the angle at B."

**On screen:**
1. 0.0 s: H at (600, 740) with its north line.
2. At "on a bearing of zero three five": the leg to B (520 px on 035°) with its `brass` arc and "035°"; the north line at B.
3. At "on a bearing of one one zero": the leg to C (440 px on 110°), the `brass` arc at B and "110°".
4. At "is two hundred and fifteen": 35° + 180° = 215° at (1620, 300).
5. At "is the difference": the `skyDeep` arc at B between BC and BH; at "is one hundred and five degrees": 215° − 110° = 105° at (1620, 380) and "105°" at the arc.
6. At "is seventy-five": 110° − 35° = 75° in `danger` at (1620, 520); at "how far the ferry turns": "the turn, not angle HBC".

**Duration:** 42 s

## Scene 8: Mistakes and summary

**Narration:**
"Let's sum up. A bearing starts at north and turns clockwise. Write it with three figures. Stand at the point after the word from. For a big bearing, measure the smaller angle first. The way back is one hundred and eighty more, or less. North lines are parallel, so the angle facts work. Two mistakes to avoid. Measuring anticlockwise. And adding one hundred and eighty to a bearing that is already more than one hundred and eighty. Now try the lab, then the practice quiz."

**On screen:**
1. 0.0 s: the heading "Bearings: summary" at (960, 150).
2. At "starts at north", "three figures", "the word from", "the smaller angle", "The way back", "North lines are parallel": six summary lines at x = 960, from y = 250, 76 px apart.
3. At "Measuring anticlockwise": "anticlockwise ✗" in `danger` at (700, 740); at "already more than": 250° + 180° = 430° ✗ in `danger` at (1180, 740).

**Duration:** 37 s
