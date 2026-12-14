# Constructions: video script

- **Lesson:** Year 8, Unit 5 Angles and constructions, lesson 5.6 Constructions
- **Target length:** just under 5 minutes (8 scenes, about 300 seconds, about 700 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Construct the perpendicular bisector of a line segment and the bisector of an angle with a ruler and compasses.
  - Construct a triangle from three sides, and know when the arcs cannot meet.
  - Construct the perpendicular from a point to a line and the perpendicular at a point on a line.
  - Explain why each construction works, using the rhombus and the kite.
- **Pronunciation:** none needed. Points are read as letters, "A B" for the segment AB.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Given lines `ink` 4 px; compass arcs `sky-deep` 4 px;
  the constructed line `brass-deep` 4 px; points as dots, points made by arcs in `sky-deep`.
- Titles in Jost 56 at (960, 96). Point labels are KaTeX italic letters, 52 px. Notes sit on the
  right at x = 1440, KaTeX 44 px, `muted`.
- Arcs draw on over 0.4 to 0.6 s as the voice names them. One brass arc at the very end.
- Grid: x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"A school in Giza wants a new path between two palm trees. The path must stay the same distance
from both trees, all the way along. And it must cross the line between them at a right angle.
There is no protractor here, only a ruler and a pair of compasses. Can it be done? Today we learn
five constructions, and we see why each one works."

**On screen:**
1. 0.0 s: title "A path between two palm trees" at (960, 96), Jost 56. Two palm trees as `success` circles at (700, 560) and (1220, 560), labelled "palm tree" below.
2. "the same distance from both trees": a dashed `brass` line draws down x = 960, then two `sky-deep` lines from (960, 380) to the trees and the word "equal".
3. "at a right angle": the line between the trees draws, with a right-angle mark at (960, 560).
4. "only a ruler": "Only a ruler and compasses" at (960, 960).
5. "Today we learn five constructions": "Five constructions, and why they work" in `brass-deep` at (960, 180).

**Duration:** 29 seconds

## Scene 2: The perpendicular bisector

**Narration:**
"Compasses do one simple job. They keep a distance fixed. Every point on an arc is the same
distance from the compass point. So two arcs with the same width give two equal lengths. Start
with a line segment, A B. Open the compasses to more than half of A B. With the point on A, draw
an arc above the line and an arc below it. Keep the same width. Put the point on B, and draw two
more arcs. They cross at P and Q. Join P to Q. This is the perpendicular bisector of A B. It cuts
A B in half at the midpoint, M. And it meets A B at a right angle."

**On screen:**
1. 0.0 s: title; segment AB from (600, 540) to (1160, 540) with labels A and B.
2. "They keep a distance fixed": a faint circle of radius 300 round A; two radii and two points on it ("Every point on an arc"). The demo fades at "Start with a line segment".
3. "more than half of A B": note "width > ½AB" at (1440, 320), muted.
4. "With the point on A": two `sky-deep` arcs from A, above and below; "Put the point on B": two arcs from B.
5. "They cross at P and Q": dots and labels P and Q. "Join P to Q": the `brass-deep` line x = 880 draws from y 230 to 850.
6. "in half at the midpoint": M, a tick on each half, note "AM = MB". "meets A B at a right angle": right-angle mark and note "angle at M = 90°".

**Duration:** 50 seconds

## Scene 3: The angle bisector

**Narration:**
"Now let us bisect an angle. With the point on the corner, O, draw an arc that crosses both arms,
at X and Y. Then draw an arc from X, inside the angle. Keep the same width, and draw an arc from
Y. The two arcs cross at C. Join O to C. This is the angle bisector. It cuts the angle into two
equal angles. If angle A O B is seventy degrees, each half is thirty-five degrees."

**On screen:**
1. 0.0 s: title; angle AOB of 70° with O at (600, 780), arms to (1300, 780) and up at 70°.
2. "draw an arc that crosses both arms": arc of radius 300 from O; X and Y appear at "at X and Y".
3. "Then draw an arc from X" and "draw an arc from Y": two arcs of radius 260 that cross at C ("The two arcs cross at C").
4. "Join O to C": the `brass-deep` bisector draws. "two equal angles": two small angle arcs at O.
5. "is seventy degrees": note "angle AOB = 70°"; "each half is": note "70° ÷ 2 = 35°".

**Duration:** 34 seconds

## Scene 4: Triangles

**Narration:**
"Next, a triangle from three sides: seven, five and six centimetres. Draw the longest side, seven
centimetres. Set the compasses to five centimetres, and draw an arc from A. Set them to six
centimetres, and draw an arc from B. The third corner, C, is where the arcs cross. Join it to A
and B. But check first. The two shorter sides must add up to more than the longest. Five plus six
is eleven, so this one works. Three, four and eight will never work. Three plus four is only
seven, so those arcs never meet. Given an angle? Use a protractor for it."

**On screen:**
1. 0.0 s: title "A triangle from three sides" and the lengths "7 cm, 5 cm, 6 cm" at (960, 190).
2. "Draw the longest side": AB = 7 cm from (600, 700) to (1160, 700), scale 80 px per cm.
3. "draw an arc from A": arc of radius 400; "draw an arc from B": arc of radius 480. "The third corner": C at their crossing.
4. "Join it to A and B": AC and BC in `brass-deep` with "5 cm" and "6 cm".
5. "Five plus six is eleven": note "5 + 6 = 11 > 7" in `success`; "Three plus four is only seven": "3 + 4 = 7 < 8" in `danger`, then "No triangle".
6. "Use a protractor for it": "An angle: use a protractor" at (960, 880).

**Duration:** 44 seconds

## Scene 5: The perpendicular from a point

**Narration:**
"Now the harder ones. Here is a point, P, above a line. We want the line from P that meets it at a
right angle. With the point on P, draw an arc that cuts the line twice, at A and B. Now bisect A
B, just as before. Draw equal arcs from A and from B, below the line. They cross at Q. Join P to
Q. It meets the line at F, at a right angle. P F is the shortest distance from P to the line."

**On screen:**
1. 0.0 s: title; a line y = 560 from x 540 to 1380 and the point P at (900, 300).
2. "draw an arc that cuts the line twice": two short arcs of radius 380 from P; A and B appear ("at A and B") with note "PA = PB".
3. "below the line": arcs of radius 330 from A and B; "They cross at Q": Q at (900, 739).
4. "Join P to Q": `brass-deep` line x = 900. "It meets the line at F": F and its label; right-angle mark at the second "at a right angle".
5. "is the shortest distance": note "PF is shortest" and a dashed `danger` line from P to (1100, 560) for a longer path.

**Duration:** 38 seconds

## Scene 6: The perpendicular at a point

**Narration:**
"What if the point P is on the line? The steps are nearly the same. With the point on P, draw arcs
on both sides, at A and B. Now P A equals P B, so P is the midpoint of A B. Open the compasses
wider. Draw equal arcs from A and from B, above the line. They cross at Q. Join P to Q. It is
perpendicular to the line, at P. It is the perpendicular bisector of A B again."

**On screen:**
1. 0.0 s: title; the line y = 700 and P at (900, 700) on it.
2. "draw arcs on both sides": two short arcs of radius 220 from P; A and B at "at A and B".
3. "Now P A equals P B": a tick on PA and on PB, note "PA = PB".
4. "above the line": arcs of radius 380 from A and B; "They cross at Q": Q at (900, 390).
5. "Join P to Q": the `brass-deep` line; "It is perpendicular to the line": right-angle mark and note "angle at P = 90°".

**Duration:** 35 seconds

## Scene 7: Why they work

**Narration:**
"Why does each construction work? Equal arcs give equal sides. In the perpendicular bisector, all
four sides are one compass width. So the shape is a rhombus. The diagonals of a rhombus cut each
other in half, at right angles. In the angle bisector, the sides come in two equal pairs. So the
shape is a kite. A kite is symmetrical about one diagonal. So that diagonal cuts the angle at the
top in half. The perpendicular from a point makes a kite too."

**On screen:**
1. 0.0 s: title "Why they work".
2. "Equal arcs give equal sides": that sentence in `sky-deep` at (960, 180).
3. "all four sides are one compass width": a rhombus centred at (700, 520), filled `tile`, with a mark on each side; "rhombus" below it.
4. "The diagonals of a rhombus": both diagonals draw; right-angle mark at "at right angles".
5. "two equal pairs": a kite centred at x = 1200 with two colours of side marks; "kite" below it.
6. "symmetrical about one diagonal": the long diagonal; "cuts the angle at the top in half": two angle arcs at the top; "makes a kite too": the short diagonal.

**Duration:** 36 seconds

## Scene 8: Mistakes and summary

**Narration:**
"Watch out for three mistakes. First, compasses that are too narrow. For a perpendicular bisector,
the width must be more than half of the segment. Second, changing the width between two matching
arcs. Then the shape is not a rhombus or a kite. Third, measuring instead of constructing. Use
compasses, and leave your arcs. So remember. Equal arcs give equal lengths, and rhombuses and
kites do the rest. Now open the lab, and build each one yourself."

**On screen:**
1. 0.0 s: title "Watch out".
2. Three numbered lines at y 260, 370 and 480, each at its words: "compasses that are too narrow", "changing the width", "measuring instead of constructing".
3. "Equal arcs give equal lengths": that line in Jost 48 at (960, 680) in a hairline box; "rhombuses and kites do the rest" under it.
4. "build each one yourself": the brass arc closes at (960, 900).

**Duration:** 33 seconds
