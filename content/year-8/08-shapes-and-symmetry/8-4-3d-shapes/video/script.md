# 3D shapes: video script

- **Lesson:** Year 8, Unit 8 Shapes and symmetry, lesson 8.4 3D shapes
- **Target length:** about 4 minutes 40 seconds (8 scenes, 280 seconds, about 660 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Name prisms, pyramids, cylinders, cones and spheres, and describe their faces, edges and vertices.
  - Use the rules for prisms and pyramids, and notice the pattern faces plus vertices minus edges equals two.
  - Recognise nets of a cube, and explain why some arrangements of six squares do not fold into a cube.
  - Draw the plan, front elevation and side elevation of a solid made of cubes.
  - Find the planes of symmetry of a cuboid and a cube.
- **Pronunciation:** no notes needed. The formula's name is left out of the narration on purpose, so that the voice cannot misread it; the notes name it.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Solids are drawn as line drawings seen from the front,
  a little from the right and from above: visible faces `surface` with 3 px `ink` edges, hidden
  edges 2 px `muted` dashes. Highlighted faces `tile`, highlighted edges and vertices `brass`.
- Titles in Jost 500, text in Inter, maths in KaTeX. Sentence case. Grid views are drawn on
  squared paper (`line` grid, `tile` squares with `skyDeep` outlines).
- Motion 260 ms ease-out for moves, 180 ms for fades. Nothing loops. One brass arc at the very end.
- Corner zones stay free of small text (docs/CONTENT_AGENT_BRIEF.md, section 9).
- Grid: x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"Look around you in Egypt. A box of kahk is a cuboid. A tin of ful is a cylinder. An ice-cream
cone is a cone, and a football is a sphere. And the pyramids at Giza are square-based pyramids.
Each one is a solid, a shape with length, width and height. Today you will learn to name these
solids and count their parts. You will unfold them into nets. And you will draw them from above,
from the front and from the side."

**On screen:**
1. 0.0 s: the title "3D shapes" at (960, 140), Jost 72 px.
2. 1.5 s: a cuboid appears at (360, 470), labelled "cuboid" below it at y = 660, as "a box of
   kahk" is said.
3. 3.5 s: a cylinder at (720, 470), labelled "cylinder".
4. 5.5 s: a cone at (1020, 470) and a sphere at (1290, 470), each labelled as said.
5. 9.0 s: a square-based pyramid at (1600, 470), labelled "pyramid".
6. 14.0 s: the line "length, width and height" at (960, 800), Inter 40 px `muted`.

**Duration:** 32 s

## Scene 2: Faces, edges and vertices

**Narration:**
"Let us start with a cube. A face is a flat surface. A cube has six faces, but a drawing shows
only three of them, so count the hidden ones too. An edge is a line where two faces meet. Count
the edges in groups. Four round the top. Four round the bottom. And four going up. That makes
twelve edges. A vertex is a corner. There are four on the top and four on the bottom, so a cube
has eight vertices."

**On screen:**
1. 0.0 s: a cube at (700, 520), edge 260 px, hidden edges dashed.
2. 2.0 s: the front face fills `tile`; "Faces: 6" appears at (1200, 360), Jost 56 px.
3. 12.0 s: the top four edges turn `brass`, then the bottom four, then the four upright edges.
4. 20.0 s: "Edges: 12" at (1200, 480).
5. 23.0 s: brass dots on the top four corners, then the bottom four.
6. 28.0 s: "Vertices: 8" at (1200, 600).

**Duration:** 34 s

## Scene 3: Prisms

**Narration:**
"A prism has the same shape all the way through. Its two ends are the same polygon, joined by
rectangles. This one has triangle ends, so it is a triangular prism. It has two ends and three
rectangles, so five faces. Each end has three edges, and three more join the ends. That is nine
edges. Three corners on each end make six vertices. For any prism whose end has n sides, there
are n plus two faces, three n edges, and two n vertices."

**On screen:**
1. 0.0 s: a triangular prism lying on a rectangle face at (640, 460), hidden edges dashed.
2. 4.0 s: the two triangle ends fill `tile`.
3. 9.0 s: the title "Triangular prism" at (640, 230).
4. 12.0 s: "5 faces", "9 edges", "6 vertices" appear one by one at x = 1240, y = 340, 440, 540.
5. 25.0 s: a box at (960, 800) with $F = n + 2$, $E = 3n$, $V = 2n$, each part shown as said.

**Duration:** 36 s

## Scene 4: Pyramids and curved solids

**Narration:**
"A pyramid has one base, and triangles that meet at a point called the apex. A square-based
pyramid has five faces, eight edges and five vertices. For a base with n sides, there are n plus
one faces, two n edges, and n plus one vertices. Some solids have curved surfaces. A cylinder has
two flat circle faces and one curved surface. A cone has one flat circle face, one curved surface
and an apex. A sphere has just one curved surface."

**On screen:**
1. 0.0 s: a square-based pyramid at (640, 470), hidden edges dashed.
2. 3.0 s: a `skyDeep` dot and the label "apex" at its top.
3. 6.0 s: "5 faces", "8 edges", "5 vertices" at x = 1240.
4. 11.0 s: the box $F = n + 1$, $E = 2n$, $V = n + 1$ at (960, 800).
5. 18.0 s: everything fades. A cylinder, a cone and a sphere appear at x = 480, 960, 1440 as each
   is said, with a short label under each.

**Duration:** 38 s

## Scene 5: A pattern

**Narration:**
"Now try this. Add the faces and the vertices, then take away the edges. For the cube, six plus
eight minus twelve is two. For the triangular prism, five plus six minus nine is two. For the
square-based pyramid, five plus five minus eight is two again. This pattern is a famous formula.
Faces plus vertices minus edges equals two. It works for every solid with flat faces and no holes, so use it to check your counting."

**On screen:**
1. 0.0 s: the heading $F + V - E$ at (960, 220).
2. 6.0 s: rows at y = 380, 500, 620: the solid's name at x = 520 (left), its sum at x = 1080, and
   "= 2" appearing at each "is two".
3. 21.0 s: the box $F + V - E = 2$ at (960, 810); at "It works for every solid", "for solids with flat faces and no holes" under it at (960, 925) in `muted`.

**Duration:** 32 s

## Scene 6: Nets

**Narration:**
"Cut a box along some edges and lay it flat. You get its net. A net of a cube has six squares.
Here is a row of four, with one square above and one below. Fold it, and it closes up into a
cube. But not every six squares will work. In this shape, both extra squares sit above the row.
When you fold it, they land on the same face, and the bottom is left open. A useful rule. In a
straight line of squares, two squares with one square between them become opposite faces."

**On screen:**
1. 0.0 s: the heading "Nets of a cube" at (960, 160).
2. 6.0 s: the good net on the left, squares 100 px, row centred at (560, 470).
3. 12.0 s: a small cube appears at (560, 760) with a `success` tick and "folds into a cube".
4. 16.0 s: the second shape on the right, row centred at (1360, 470), its two top squares
   `dangerSoft`; at "the bottom is left open" a `danger` cross and "not a net".
5. 29.0 s: in the good net, the second and fourth squares of the row get the letters A and B,
   and a brass bracket with "opposite faces".

**Duration:** 38 s

## Scene 7: Plan and elevations

**Narration:**
"To draw a solid on flat paper, look at it from three directions. Here are four cubes. Three
stand in a row, and one sits on top of the left cube. The plan is the view from directly above.
You see three squares in a row. The front elevation is the view from the front. You see an L
shape of four squares. The side elevation is the view from the right. You see just two squares,
one above the other."

**On screen:**
1. 0.0 s: the solid of four cubes at (520, 520), and the word "front" with an arrow under it.
2. 9.0 s: a grid at (1220, 300) labelled "plan"; three squares fill as said.
3. 17.0 s: a grid at (1050, 640) labelled "front elevation"; four squares fill as said.
4. 25.0 s: a grid at (1450, 640) labelled "side elevation"; two squares fill as said.

**Duration:** 34 s

## Scene 8: Symmetry and summary

**Narration:**
"Last, symmetry. A plane of symmetry cuts a solid into two halves that are mirror images. A cuboid with three different lengths has three. One cuts across its length. One cuts across its width. And one cuts across its height.
A cube has nine. So, to sum up. Count faces, edges and vertices in groups. Use the rules for
prisms and pyramids, and check with faces plus vertices minus edges equals two. Now pause the
video, and try the lab."

**On screen:**
1. 0.0 s: a cuboid at (960, 440), hidden edges dashed.
2. 8.0 s: three planes appear in turn through the cuboid, `brass` outline on a light fill.
3. 15.0 s: "Cuboid, 3 different lengths: 3 planes" and then "Cube: 9 planes" at (960, 690).
4. 18.0 s: the picture fades; a summary list of three lines at x = 560.
5. 33.0 s: a card "Your turn: try the lab" at (960, 820), and the brass arc beside it.

**Duration:** 36 s
