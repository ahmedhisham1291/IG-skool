# Calculating the volume of prisms: video script

- **Lesson:** Year 8, Unit 15 Distance, area and volume, lesson 15.4 Calculating the volume of prisms
- **Target length:** about 4 minutes 45 seconds (8 scenes, 285 seconds, about 690 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Find the volume of a triangular prism as the area of its cross-section times its length.
  - Draw the cross-section of a prism flat, with its base, perpendicular height and right angle.
  - Use cubic centimetres and cubic metres, and change between cubic centimetres and litres.
  - Find the volume of any prism, including a trapezium prism and a compound (L-shaped) prism.
  - Find a missing length from the volume and the area of the cross-section.
- **Pronunciation:** no notes needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Every prism is computed in `scenes.js` from its stated
  measurements: the cross-section is drawn in its true shape, and the length goes back at 30
  degrees at its true size (an oblique parallel projection), so every edge is drawn in proportion
  to its label. Visible faces `surface`, the cross-section `tile`, edges 3 px `ink`. Hidden edges
  are not drawn. Perpendicular heights are `brassDeep` dashes with a right-angle mark that sits on
  a true right angle.
- Titles in Jost 500, text in Inter, maths in KaTeX. Sentence case.
- Motion 260 ms ease-out for moves, 180 ms for fades. Nothing loops. One brass arc at the very end.
- Corner zones stay free of small text (docs/CONTENT_AGENT_BRIEF.md, section 9).
- x and y below are canvas pixels of the centre of an item.

## Scene 1: Hook

**Narration:**
"A tent at a desert camp in Sinai. A box of chocolate wafers. A concrete step at the school gate.
They look different, but they share one idea. Each one is a prism. The same shape runs all the way
through it. Today you will find how much space a prism takes up. That is its volume. You will also
find how many litres of water a trough can hold."

**On screen:**
1. 0.0 s: the title "Volume of prisms" at (960, 150), Jost 72 px.
2. As each object is named: a tent (a triangular prism) at about (480, 500), a box of wafers (a
   thinner triangular prism) at about (960, 500), and an L-shaped step at about (1440, 500), each
   with its name below at y = 720.
3. "Each one is a prism": the end of each solid turns `tile`.
4. "That is its volume": "volume: the space inside" at (960, 830), `muted`.

**Duration:** 30 s

## Scene 2: Area of the cross-section times the length

**Narration:**
"Start with a cuboid. A cuboid is a prism too. Look at its end. This is the cross-section, a
rectangle four centimetres by three. Its area is twelve square centimetres. So a slice one
centimetre thick holds twelve small cubes. The cuboid is five centimetres long. That makes five
slices. Twelve times five is sixty cubic centimetres. This works for every prism. Volume equals the
area of the cross-section, times the length."

**On screen:**
1. 0.0 s: the title "Cross-section × length" at (960, 130); a cuboid 4 by 3 by 5 drawn to scale
   at the left, about x 220 to 820, y 300 to 720.
2. "Look at its end": the end turns `tile`; "4 cm" and "3 cm" appear on its edges.
3. "twelve square centimetres": $A = 4 \times 3 = 12$ cm² at (1300, 330).
4. "five centimetres long": "5 cm" on the length edge. "five slices": four slice lines draw on.
5. "Twelve times five": $V = 12 \times 5$, then "= 60 cm³" at "sixty cubic".
6. "This works for every prism": the rule $V = A \times l$ in a box at (1300, 640).

**Duration:** 34 s

## Scene 3: Triangular prisms

**Narration:**
"Now a triangular prism. Its cross-section is a triangle. Draw it flat, in its true shape. Mark the
base, eight centimetres. Mark the height, five centimetres, at right angles to the base. A sloping
side is not the height. The area is a half, times eight, times five. That is twenty square
centimetres. The prism is four centimetres long. So the volume is twenty times four, which is
eighty cubic centimetres. Do not forget the half. A triangle is half of a rectangle."

**On screen:**
1. 0.0 s: the title "Triangular prisms" at (960, 130); a triangular prism (base 8, height 5,
   length 4, to scale) at the left.
2. "Draw it flat": the same triangle, larger, drawn flat at the right, about x 1080 to 1560.
3. "eight centimetres": "8 cm" under the base. "five centimetres": the dashed height draws with a
   right-angle mark, "5 cm" beside it.
4. "A sloping side": the left sloping side turns `danger`.
5. "a half, times eight": $A = \frac{1}{2} \times 8 \times 5$, then "= 20 cm²" when said.
6. "four centimetres long": "4 cm" on the prism's length edge; $V = 20 \times 4$ and "= 80 cm³"
   when said.
7. "half of a rectangle": a dashed rectangle round the flat triangle.

**Duration:** 38 s

## Scene 4: Cubic units and litres

**Narration:**
"Volume is counted in cubes. Lengths in centimetres give cubic centimetres. Lengths in metres give
cubic metres. Use the same unit for every length. A cube with edges of ten centimetres has a volume
of ten times ten times ten. That is one thousand cubic centimetres, and it holds exactly one litre.
So to change cubic centimetres to litres, divide by one thousand. Here is a trough. Its end is a
triangle, forty centimetres across and thirty deep. The area is six hundred square centimetres. It
is one hundred and fifty centimetres long. The volume is ninety thousand cubic centimetres. That is
ninety litres."

**On screen:**
1. 0.0 s: the title "Cubic units and litres" at (960, 130).
2. The unit lines "cm → cm³" and "m → m³" at the right as said.
3. "A cube with edges": a 10 cm cube at the left; $10 \times 10 \times 10 = 1000$ cm³ and
   "= 1 litre" when said.
4. "Here is a trough": the cube and lines fade; a trough (a triangular prism with its point
   down, 40 by 30, 150 long, to scale) appears; its working at the right, each line when said.

**Duration:** 42 s

## Scene 5: Any prism

**Narration:**
"The same rule works for any prism. Here the cross-section is a trapezium. Its parallel sides are
seven and three centimetres, and they are four centimetres apart. The area is a half, times seven
plus three, times four. That is twenty square centimetres. The prism is six centimetres long. Twenty
times six is one hundred and twenty cubic centimetres. Whatever the shape, find the area of the
cross-section first."

**On screen:**
1. 0.0 s: the title "Any prism" at (960, 130); a trapezium prism (7, 3, height 4, length 6, to
   scale) at the left.
2. The sides and the dashed height with its right-angle mark appear as said.
3. The working at the right: $A = \frac{1}{2} \times (7 + 3) \times 4$, "= 20 cm²",
   $V = 20 \times 6$, "= 120 cm³", each when said.

**Duration:** 32 s

## Scene 6: Compound prisms

**Narration:**
"Some prisms have a compound cross-section, like this L-shaped step. Split the L into two
rectangles. Rectangle A is six by two, so twelve square centimetres. Rectangle B is two by three, so
six square centimetres. Add them. The cross-section is eighteen square centimetres. The step is four
centimetres long, so the volume is seventy-two cubic centimetres. Check another way. The whole
rectangle, six by five, is thirty. Take away the missing corner, four by three, which is twelve.
That leaves eighteen again."

**On screen:**
1. 0.0 s: the title "Compound prisms" at (960, 130); an L-shaped prism (6 by 5 outside, parts
   6 by 2 and 2 by 3, length 4, to scale) at the left.
2. "Split the L": a dashed line splits the end; "A" and "B" appear in the two parts.
3. The working at the right, each line when said: A: 12, B: 6, total 18 cm², $V = 18 \times 4$,
   "= 72 cm³".
4. "Check another way": the working fades; $6 \times 5 - 4 \times 3 = 18$ appears in parts.

**Duration:** 38 s

## Scene 7: A missing length

**Narration:**
"Sometimes you know the volume and need the length. Volume equals area times length, so length
equals volume divided by area. This prism has a volume of one hundred and eighty cubic centimetres.
Its end is a right-angled triangle, six by five. The area is fifteen square centimetres. So the
length is one hundred and eighty divided by fifteen. That is twelve centimetres. Check: fifteen
times twelve is one hundred and eighty."

**On screen:**
1. 0.0 s: the title "A missing length" at (960, 130); $V = A \times l$ at (960, 250).
2. "so length equals": $l = V \div A$ below it.
3. "This prism": a triangular prism (6 by 5 right-angled end, length 12, to scale) at the left,
   with "length = ?" on its length edge.
4. The working at the right, each line when said, ending "= 12 cm".

**Duration:** 32 s

## Scene 8: Common mistakes and summary

**Narration:**
"Watch out for three mistakes. Use the perpendicular height, not a sloping side. Keep the half for
triangles and trapeziums. And write cubic units for a volume, not square units. So, to sum up. The
volume of any prism is the area of its cross-section, times its length. One thousand cubic
centimetres make one litre. For a missing length, divide the volume by the area. Now pause the
video and try the lab."

**On screen:**
1. 0.0 s: the title "Watch out" at (960, 130).
2. Three lines appear as said, each with a short example.
3. "So, to sum up": the lines fade; three summary lines appear as said.
4. "Now pause the video": a card "Your turn: try the lab" at (960, 820) with the brass arc.

**Duration:** 36 s
