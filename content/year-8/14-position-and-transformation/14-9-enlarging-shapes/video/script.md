# Enlarging shapes: video script

- **Lesson:** Year 8, Unit 14 Position and transformation, lesson 14.9 Enlarging shapes
- **Target length:** about 4 minutes 20 seconds (8 scenes, 260 seconds, about 630 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Enlarge a shape on a grid from a centre with a whole-number scale factor, using rays.
  - Count the moves from the centre and multiply them by the scale factor.
  - Know that lengths are multiplied by the scale factor and angles stay the same.
  - Describe an enlargement fully, and find the scale factor and the centre from a shape and its
    image.
  - Use scale factors one half and one third, with the centre outside, inside or on the shape.
  - Know that the perimeter is multiplied by the scale factor and the area by its square.
- **Pronunciation:** none needed. An image corner is read "A dash". A point is read as its two
  numbers, "seven, four".

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Grids are `line` hairlines with `muted` numbers
  (Inter 26 px). The object is drawn with a 4 px `ink` stroke on a `tile` fill; the image with a
  4 px `brassDeep` stroke on a `surface` fill; the centre is a `brass` dot; rays are dashed `muted`
  lines; lines that find a centre are dashed `skyDeep`.
- Every point is computed from its grid coordinates, `g(x, y)`, never placed by hand; each image
  corner is `centre + k × (corner − centre)`.
- Titles and numbers in Jost 500, words in Inter. Sentence case.
- Labels sit beside points, never on a line. Nothing small in the four corner zones of section 9
  of the content brief: every grid starts right of x = 520 and ends above y = 780.
- Motion 260 ms ease-out for moves, 300 ms for fades. Nothing loops. One brass arc at the very end
  closes over 600 ms.
- x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"Nour is making a poster for her school's open day in Alexandria. She has a small logo on squared
paper, and she wants a copy three times as big. If she just adds two squares to each side, the
logo looks stretched. To make an exact bigger copy, every length must be multiplied by the same
number. That is called an enlargement. Today you learn how to draw one, and how to describe it."

**On screen:**
1. 0.0 s: the title "Enlarging shapes" at (960, 130), Jost 60 px; a one by two logo rectangle
   (60 by 120 px) at (420, 600), `tile` fill, with "1 by 2" above it at (420, 500).
2. At "adds two squares": a three by four rectangle (180 by 240 px) at (860, 600) with
   "add 2: 3 by 4" above it at y = 440; at "looks stretched" a `danger` cross over it.
3. At "multiplied by the same": a three by six rectangle (180 by 360 px) at (1300, 560) in
   `brassDeep`, with "× 3: 3 by 6" above it at y = 340.
4. At "called an enlargement": the word "enlargement" at (960, 840), Jost 48 px, underlined in
   brass.

**Duration:** 28 seconds

## Scene 2: Centre and rays

**Narration:**
"To enlarge a shape you need two things. A scale factor, the number every length is multiplied
by. And a centre of enlargement, the fixed point you enlarge from. Here the centre is O, and the
scale factor is two. Draw a ray from O through each corner of the triangle. Each corner of the
image lies on its ray, twice as far from O. Join the new corners, and you have the image. It has
the same shape, and every side is twice as long."

**On screen:**
1. 0.0 s: a grid from 0 to 6 in both directions, 90 px a square, origin at (560, 760); the
   heading "Centre and rays" at (960, 130).
2. At "a scale factor": "scale factor 2" at (1330, 300), Jost 40 px, `brassDeep`.
3. At "centre of enlargement": the brass centre O at grid (1, 1), labelled "O" in the square below
   it.
4. At "the triangle": the object (2, 2), (3, 2), (2, 3).
5. At "Draw a ray": three dashed rays from O through P, Q and R, drawn one after another.
6. At "twice as far": the image corners (3, 3), (5, 3), (3, 5) pop in on the rays.
7. At "Join the new corners": the image triangle is drawn in `brassDeep`.
8. At "every side is twice": "sides × 2" at (1330, 380).

**Duration:** 36 seconds

## Scene 3: Count the moves

**Narration:**
"On a grid you do not need a ruler. Count the moves from the centre. Take the centre one, one,
scale factor three, and the corner three, two. From the centre to the corner is two right and one
up. Times three, that is six right and three up. Start again from the centre, and you reach seven,
four. So the image of three, two is seven, four. Always count from the centre, never from the
corner."

**On screen:**
1. 0.0 s: a grid from 0 to 8 across and 0 to 5 up, 80 px a square, origin at (560, 740); the
   heading "Count the moves" at (960, 130).
2. At "Take the centre": the centre O(1, 1) and the corner A(3, 2), each labelled in an
   empty square beside it.
3. At "two right and one": a `skyDeep` arrow 2 right then 1 up from C to A, and the line
   "From (1, 1): 2 right, 1 up" at (880, 240).
4. At "six right and three": a `brassDeep` arrow 6 right then 3 up from C, and "× 3: 6 right,
   3 up" at (880, 290).
5. At "you reach seven": the image (7, 4) pops in at the end of the arrow, and "(7, 4)" shows
   right of the grid at (1290, 420).

**Duration:** 34 seconds

## Scene 4: Lengths and angles

**Narration:**
"What changes, and what stays the same? Every length is multiplied by the scale factor. Here the
scale factor is two. A side of two becomes four. A side of one becomes two. But the angles do not
change. A right angle stays a right angle. The object and the image are similar. They have the
same shape, but a different size."

**On screen:**
1. 0.0 s: a grid from 0 to 8 across and 0 to 4 up, 90 px a square, origin at (560, 740); the
   heading "Lengths and angles" at (960, 130); centre O at (0, 0).
2. 0.0 s: the object A(2, 1), B(4, 1), C(2, 2).
3. At "scale factor is two": the image A′(4, 2), B′(8, 2), C′(4, 4).
4. At "side of two": the labels 2 under AB and 4 under A′B′; at "side of one": 1 and 2 beside
   AC and A′C′. Each label sits in the middle of a grid square.
5. At "A right angle": right-angle marks at A and A′.
6. At "are similar": "similar: same shape, different size" at (960, 260).

**Duration:** 28 seconds

## Scene 5: Describe it fully

**Narration:**
"To describe an enlargement fully, give the scale factor and the centre. Here is a shape and its
image. First, the scale factor. The bottom side is two long on the object, and four long on the
image. Four divided by two is two. Next, the centre. Draw a line through each pair of matching
corners, from the image through the object, and on. The lines meet at two, one. So this is an
enlargement with scale factor two, centre two, one."

**On screen:**
1. 0.0 s: a grid from 0 to 10 across and 0 to 7 up, 64 px a square, origin at (560, 760); the
   heading "Describe it fully" at (960, 130).
2. At "Here is a shape": the object (4, 3), (6, 3), (4, 4) and the image (6, 5), (10, 5), (6, 7).
3. At "two long on the object": the object's bottom side is drawn over in thick `skyDeep`; at
   "four long": the image's bottom side; at "Four divided by": "4 ÷ 2 = 2" at (1380, 330).
4. At "Draw a line": three dashed `skyDeep` lines from each image corner through its object
   corner, on past the centre.
5. At "The lines meet": the brass centre at (2, 1), and "centre (2, 1)" at (1380, 400).
6. At "So this is": "scale factor 2, centre (2, 1)" at (960, 240), boxed.

**Duration:** 36 seconds

## Scene 6: Smaller images

**Narration:**
"A scale factor can also be a fraction. With scale factor one half, every distance from the
centre is halved. The corner eight, two is eight right and two up from the origin. Half of that
is four right and one up. So the image is smaller, and it sits between the centre and the object.
The centre can even be inside the shape. Moves can go left or down. Multiply them in just the same
way."

**On screen:**
1. 0.0 s: a grid from 0 to 8 across and 0 to 6 up, 75 px a square, origin at (560, 760); the
   heading "Smaller images" at (960, 130); "scale factor ½" at (1350, 300).
2. At "every distance": centre O(0, 0) and the object (4, 2), (8, 2), (4, 6) with dashed rays.
3. At "The corner eight": "corner (8, 2)" at (1350, 380); at "four right and one": the image
   corner (4, 1) and "half: (4, 1)" at (1350, 440); at "image is smaller": the whole image
   (2, 1), (4, 1), (2, 3).
4. At "inside the shape": the first picture fades; the rectangle (1, 1), (7, 1), (7, 5), (1, 5)
   with the centre (3, 3) inside it and "centre (3, 3)" at (1350, 380).
5. At "left or down": rays from (3, 3) to each corner; at "same way" the image (2, 2), (5, 2),
   (5, 4), (2, 4).

**Duration:** 34 seconds

## Scene 7: Perimeter and area

**Narration:**
"What happens to perimeter and area? The perimeter is a length, so it is multiplied by the scale
factor. Area is different. A two by one rectangle, enlarged by scale factor three, becomes six by
three. Count the copies of the small rectangle inside. There are nine. The length and the width
are both multiplied by three, so the area is multiplied by three squared, which is nine. With
scale factor one half, the area is multiplied by one quarter."

**On screen:**
1. 0.0 s: the heading "Perimeter and area" at (960, 130).
2. At "multiplied by the scale factor": "perimeter × k" at (960, 260).
3. At "A two by one": a 2 by 1 rectangle (120 by 60 px) at (680, 500) with its sides labelled;
   at "becomes six by": a 6 by 3 rectangle (360 by 180 px) at (1180, 500).
4. At "There are nine": nine dashed copies of the small rectangle show inside the big one.
5. At "three squared": "area × k²" and "2 × 9 = 18" at (960, 700).
6. At "one quarter": "k = ½: area × ¼" at (960, 760).

**Duration:** 34 seconds

## Scene 8: Mistakes and summary

**Narration:**
"Watch out for three mistakes. Scale factor two does not add two to each side. It doubles each
side. When the centre is not the origin, do not multiply the coordinates. Multiply the moves from
the centre. And the area is multiplied by the scale factor squared, not by the scale factor. To sum
up. Choose a centre and a scale factor. Multiply every move from the centre. Lengths change, and
angles stay the same. Now your turn. Enlarge the point three, one by scale factor two, centre one,
one. Pause the video and try it. The answer is the point five, one."

**On screen:**
1. 0.0 s: the heading "Watch out" at (960, 130).
2. At each mistake, a row at x = 300: "Scale factor 2 doubles: it does not add 2", "Multiply the
   moves from the centre, not the coordinates", "Area × k², not × k".
3. At "To sum up": the rows fade and three summary rows follow, each at its words: "Choose a
   centre and a scale factor k", "Multiply every move from the centre by k", "Lengths × k, angles
   stay the same".
4. At "Now your turn": the rows fade; a card "Your turn: enlarge (3, 1), scale factor 2,
   centre (1, 1)." at (960, 500).
5. At "Pause the video": a pause sign at (960, 760) and the brass arc closing round it.
6. At "The answer is": the pause sign fades and "Answer: (5, 1)" in `success` takes its place at
   (960, 760). Check: the move from (1, 1) to (3, 1) is (2, 0); times 2 is (4, 0); (1, 1) + (4, 0)
   = (5, 1).

**Duration:** 33 seconds
