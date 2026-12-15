# Bearings: video script

- **Lesson:** Year 8, Unit 14 Position and transformation, lesson 14.1 Bearings, with the matching
  Year 9 section taught in the same lesson (bearings in scale drawings)
- **Target length:** 4 to 5 minutes (8 scenes, about 3 800 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4)
- **Learning objectives:**
  - Measure a bearing clockwise from north and write it with three figures; find the bearing of B
    from A by standing at A.
  - Write the compass points as bearings: north-east is 045°.
  - Measure and draw bearings over 180° with a protractor.
  - Find a back bearing by adding or subtracting 180°.
  - Make a scale drawing of a journey from bearings and distances, with a scale such as
    1 cm represents 50 m (1 : 5000), and measure a distance and a bearing from it.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). The hook is a
  treasure-hunt clue at a school camp in Fayoum, written in bearings; the scale drawing of scenes 6
  and 7 finds the treasure and the way back. Running gag: Ayman is sure he knows the way and turns
  the wrong way each time (anticlockwise in scene 3, from his own path in scene 6), and the drawing
  always wins. Every number is exact; the humour never changes the maths.
- **Characters (all invented):** Lojain and her cousin Ayman. They appear in no other lesson.
- **Pronunciation:** none needed. Bearings are read digit by digit ("zero six five").

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. North lines are `muted` arrows drawn straight up (the
  same x at both ends), with N above. Every point is placed from a bearing and a distance:
  (x + d sin b, y − d cos b). Angle arcs run clockwise between two bearings: bearings in `brass`,
  other angles in `skyDeep`.
- The scale drawing uses 50 px for each centimetre: the camp at (560, 520), 300 px on 060°, then
  400 px on 150°; the two legs meet at a right angle, so the camp to the treasure is exactly
  500 px (10 cm, 500 m) on 113.1°.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said. One brass arc
  in the last scene is the only decoration.
- Keep the corner zones clear (x below 520 or above 1400, with y below 200 or above 780).

## Scene 1: Hook

**Narration:**
At a school camp in Fayoum, Lojain's team finds the first clue of a treasure hunt. It says, walk three hundred metres on a bearing of zero six zero, then four hundred metres on a bearing of one five zero. Her cousin Ayman grabs the paper and says that a bearing is just a fancy word for north-east. By the end of this video, you will find the treasure and the way back to camp.

**On screen:**
1. 0.0 s: "Bearings" at (960, 140), Jost 64 px.
2. With "the first clue": a card at (960, 330): "Clue 1: walk 300 m on a bearing of 060°, then 400 m on a bearing of 150°."
3. With "a fancy word for north-east": "Ayman: “a bearing is just north-east!”" in muted at (960, 520).
4. With "you will find the treasure": a dot "camp" at (860, 700); with "the way back to camp": a brass question mark at (1080, 690).

**Duration:** 30 s

## Scene 2: The bearing of B from A

**Narration:**
A bearing gives a direction as an angle, measured from north and turning clockwise, the way the hands of a clock move, and it is always written with three figures. To find the bearing of B from A, stand at A, because the word from tells you where to start. Draw a north line at A, then turn clockwise until you face B. Here the turn is sixty-five degrees, so the bearing is zero six five. An angle of eight degrees is written zero zero eight, and north itself is zero zero zero.

**On screen:**
1. 0.0 s: "The bearing of B from A" at (960, 150); A at (640, 760) and B 440 px from A on 065°.
2. With "measured from north", "turning clockwise" and "written with three figures": "1. Start at north", "2. Turn clockwise", "3. Use three figures" at x = 1180, y = 360, 440, 520.
3. With "Draw a north line at A": the north line at A; with "then turn clockwise": a brass arc from 0° to 65°; with "until you face B": the line AB.
4. With "the bearing is zero six five": "065°" by the arc. With "written zero zero eight": "8° → 008°" at (1340, 640); with "north itself": "north → 000°" at (1340, 720).

**Duration:** 38 s

## Scene 3: Compass points

**Narration:**
The compass points give easy bearings to learn. East is a quarter turn, which is zero nine zero. South is one eight zero, and west is two seven zero. The points in between sit halfway, so north-east is zero four five and south-east is one three five. South-west is two two five, and north-west is three one five. Ayman measures north-west anticlockwise and writes zero four five, so his team marches off to the wrong corner of the camp.

**On screen:**
1. 0.0 s: a point at (960, 560) with a north line 300 px long, "N 000°".
2. Each compass point's line and its bearing appear as it is said: E 090°, S 180°, W 270°, NE 045°, SE 135°, SW 225°, NW 315°.
3. With "Ayman measures north-west anticlockwise": "Ayman: north-west = 045°" in muted at (1560, 420); with "the wrong corner of the camp": struck through, and "045° is north-east" in danger under it.

**Duration:** 36 s

## Scene 4: Bearings over 180 degrees

**Narration:**
A protractor only reaches one hundred and eighty degrees, so a big bearing needs one more step. This line is fifty degrees anticlockwise from north, so measure that smaller angle first. Then take it away from a full turn, and three hundred and sixty minus fifty is three hundred and ten. To draw a bearing of two hundred and thirty, think of it as one hundred and eighty plus fifty, and turn fifty degrees past south.

**On screen:**
1. 0.0 s: points P (620, 560) and Q (1300, 420), each with a north line.
2. With "This line is fifty degrees anticlockwise": the line from P on 310°, a sky arc from 310° to 360° and "50°".
3. With "take it away from a full turn": a brass arc from 0° to 310°; with "three hundred and sixty minus fifty": "360° − 50°" at (620, 740); with "is three hundred and ten": "= 310°" and the label "310°".
4. With "To draw a bearing of two hundred and thirty": the north line at Q carried down to south (dashed); with "one hundred and eighty plus fifty": "180° + 50° = 230°" at (1620, 640); with "turn fifty degrees past south": the line on 230° and a sky arc of 50° from south.

**Duration:** 34 s

## Scene 5: Back bearings

**Narration:**
Now for the way back, which is called a back bearing. The bearing of B from A is zero six five, so what is the bearing of A from B? Draw a north line at B and face the opposite way, which is half a turn. Sixty-five plus one hundred and eighty is two hundred and forty-five. When a bearing is more than one hundred and eighty, subtract one hundred and eighty instead, so the way back from three one zero is one three zero. This works because the two north lines are parallel.

**On screen:**
1. 0.0 s: A (520, 700) and B 680 px away on 065°, the line AB, the north line at A and "065°".
2. With "Draw a north line at B": the north line at B; with "which is half a turn": a brass arc at B from 0° to 245°.
3. With "is two hundred and forty-five": "065° + 180° = 245°" at (1600, 420) and "245°" by the arc.
4. With "subtract one hundred and eighty instead": "more than 180°: subtract 180°" at (1600, 560); with "is one three zero": "310° − 180° = 130°" at (1600, 640).
5. With "the two north lines are parallel": arrow marks on both north lines and "parallel north lines" at (1600, 730).

**Duration:** 38 s

## Scene 6: A scale drawing

**Narration:**
Back to the treasure, with a scale drawing of the walk. The scale is one centimetre represents fifty metres, which is also written as one to five thousand. So three hundred metres becomes six centimetres, and four hundred metres becomes eight centimetres. At the camp, draw a north line and a six centimetre line on zero six zero. At the end of that line, draw a new north line, then an eight centimetre line on one five zero. Ayman measures his second angle from his own path instead of from north, and his treasure ends up in the lake.

**On screen:**
1. 0.0 s: the camp at (560, 520). The drawing uses 50 px for each centimetre of the scale drawing.
2. With "The scale is one centimetre represents fifty metres": "scale: 1 cm represents 50 m" at (1240, 260); with "one to five thousand": "= 1 : 5000"; with "becomes six centimetres": "300 m ÷ 50 = 6 cm"; with "becomes eight centimetres": "400 m ÷ 50 = 8 cm".
3. With "a six centimetre line on zero six zero": the north line at the camp, a brass arc to 060° and the 6 cm line (300 px) on 060°, labelled "6 cm".
4. With "draw a new north line": the north line at the end of the first line; with "an eight centimetre line on one five zero": a brass arc to 150° and the 8 cm line (400 px) on 150°, labelled "8 cm", and the treasure point.
5. With "instead of from north": Ayman's dashed danger line from the turn on 210° (150° turned from his path); with "ends up in the lake": "Ayman: the lake".

**Duration:** 44 s

## Scene 7: Measuring back

**Narration:**
Now measure the straight line from the camp to the treasure. It is ten centimetres long, so the treasure is five hundred metres from the camp. With the protractor at the camp, the bearing of the treasure is about one one three. To walk straight back, add one hundred and eighty, so the way back to camp is about two nine three. A scale drawing is only as good as your measuring, so be careful.

**On screen:**
1. 0.0 s: the drawing of scene 6 (camp, both lines in light grey, the treasure).
2. With "measure the straight line": the line from the camp to the treasure; with "It is ten centimetres long": "10 cm" (500 px; the two legs meet at a right angle).
3. With "five hundred metres from the camp": "10 × 50 = 500 m" at (1240, 300).
4. With "the bearing of the treasure is about one one three": a brass arc at the camp from 0° to 113.1° and "113°"; "about 113°" at (1240, 390).
5. With "about two nine three": a north line at the treasure, a brass arc to 293.1°, "113° + 180° = 293°" at (1240, 480) and "way back: about 293°" at (1240, 570).

**Duration:** 32 s

## Scene 8: Summary and your turn

**Narration:**
To sum up, a bearing starts at north, turns clockwise and has three figures. Stand at the point after the word from, and the way back is one hundred and eighty more, or less. In a scale drawing, use the scale for every distance and draw a new north line at each turn. Here is your turn, on a map where one centimetre is fifty metres. The mosque is four and a half centimetres from camp on a bearing of three zero zero. How far is it, and what is the bearing back to camp? Pause the video now and work it out. Four and a half times fifty is two hundred and twenty-five metres, and three hundred minus one hundred and eighty gives one two zero. And Ayman now draws his north lines first.

**On screen:**
1. 0.0 s: "Summary" at (960, 150).
2. Three rows at x = 330, y = 250, 330, 410, each with a brass dot, as they are said: "from north, clockwise, three figures", "stand at the point after “from”; way back: ± 180°", "scale drawing: scale every distance, new north line at each turn".
3. With "Here is your turn": a card at (960, 560): "Your turn: 1 cm is 50 m. The mosque is 4.5 cm from camp on 300°. How far is it, and what is the bearing back to camp?"
4. With "Pause the video": the brass arc at (1660, 560).
5. With "two hundred and twenty-five metres": "4.5 × 50 = 225 m" at (700, 690); with "gives one two zero": "300° − 180° = 120°" at (1220, 690) and "225 m, back on 120°" in success at (960, 760).

**Duration:** 52 s

**Total:** 30 + 38 + 36 + 34 + 38 + 44 + 32 + 52 = 304 s planned; the voice reads faster than the plan.
