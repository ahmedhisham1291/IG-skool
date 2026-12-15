# Surface area of prisms, pyramids and cylinders: video script

- **Lesson:** Year 8, Unit 15 Distance, area and volume, lesson 15.5 Calculating the surface area of triangular prisms, pyramids and cylinders
- **Target length:** about 4 minutes 53 seconds (8 scenes, 293 seconds, about 650 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Know that the surface area of a solid is the total area of all its faces, and use a net to find them.
  - Find the surface area of a triangular prism: two triangles and three rectangles.
  - Find the surface area of square-based and triangle-based pyramids from a given slant height.
  - Find the surface area of a cylinder, $2\pi r^2 + 2\pi rh$, in terms of $\pi$ and rounded, with and without a lid.
- **Pronunciation:** none needed. "Nour" is said as written.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Solids and nets are `ink` outlines, 3 to 4 px; one face
  of each net or end of a solid is filled `tile`, other faces `surface`. Hidden edges are `muted`
  and dashed. Slant heights are `brassDeep`, other given lengths `skyDeep`.
- Every solid is projected from its true 3D coordinates (an orthographic view) and every net is
  drawn to scale from its lengths, computed in `scenes.js`; nothing is placed by hand.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said.
- Keep the corner zones clear (docs/CONTENT_AGENT_BRIEF.md, section 9).

## Scene 1: Hook

**Narration:**
"Nour is wrapping Eid presents. One box is a triangular prism. One is a pyramid. And one is a tube of sweets, a cylinder. How much paper does each one need? The paper must cover every face. The total area of all the faces is called the surface area. In this lesson, we find the surface area of prisms, pyramids and cylinders."

**On screen:**
1. 0.0 s: the label "Eid presents" in `muted` at (960, 250).
2. At "One box is a triangular prism": a triangular prism at (480, 520); at "One is a pyramid": a square-based pyramid at (960, 520); at "a cylinder": a cylinder at (1440, 520).
3. At "The paper must cover every face": every visible face of the three solids fills `tile`.
4. At "is called the surface area": the title "Surface area" at (960, 160), Jost 64 px.
5. At "The total area of all the faces": "surface area = the total area of all the faces" at (960, 820).

**Duration:** 29 s

## Scene 2: Nets

**Narration:**
"Cut along some edges and fold a solid out flat. You get its net. The area of the net is the surface area. Here is a triangular prism, twelve centimetres long. Its ends are right-angled triangles, with sides six, eight and ten centimetres. Unfold it. There are two triangles and three rectangles. Five faces in all. So we find each area, and add them up."

**On screen:**
1. 0.0 s: the heading "Nets" at (960, 160).
2. At "Here is a triangular prism": the prism (end 6, 8, 10 cm, length 12 cm, 30 px per cm) at (470, 480); at "twelve centimetres long": "length 12 cm" under it; at "with sides six": "ends: 6, 8 and 10 cm" under that.
3. At "Unfold it": the net to scale (20 px per cm) draws at x = 1060 to 1540: three rectangles and two triangles.
4. At "two triangles": the triangles fill `tile`; at "three rectangles": the labels 6 × 12, 8 × 12 and 10 × 12.
5. At "Five faces in all": "5 faces" at (960, 880).

**Duration:** 30 s

## Scene 3: Surface area of a triangular prism

**Narration:**
"Now the areas. Each triangle is a half times eight times six. That is twenty-four. Two triangles make forty-eight. The rectangles are six by twelve, eight by twelve and ten by twelve. That is seventy-two, ninety-six and one hundred and twenty. Together, two hundred and eighty-eight. A quicker way: the perimeter of the triangle is twenty-four. Twenty-four times twelve is also two hundred and eighty-eight. Add the parts. The surface area is three hundred and thirty-six square centimetres."

**On screen:**
1. 0.0 s: the net to scale (14 px per cm) at x = 140 to 476, with its face labels.
2. At "Each triangle is a half": ½ × 8 × 6 at (1100, 280); at "That is twenty-four": = 24; at "Two triangles make": 2 × 24 = 48.
3. At "The rectangles are": 6 × 12 + 8 × 12 + 10 × 12 at (1100, 420); at "That is seventy-two": = 72 + 96 + 120; at "Together": = 288.
4. At "A quicker way": perimeter 6 + 8 + 10 = 24 at (1100, 580); at "Twenty-four times twelve": 24 × 12 = 288.
5. At "Add the parts": 48 + 288 at (1100, 760); at "three hundred and thirty-six": = 336 cm² in `brassDeep`.

**Duration:** 36 s

## Scene 4: Square-based pyramids

**Narration:**
"A square-based pyramid has a square base and four triangles. Each triangle has a side of the square as its base. Its height is the slant height. That is the height up the middle of the sloping face. It is not the vertical height, which goes straight down inside the pyramid. Take a base of six centimetres, with slant height five. The base is thirty-six. Each triangle is a half times six times five, which is fifteen. Four triangles make sixty. The surface area is ninety-six square centimetres."

**On screen:**
1. 0.0 s: a square-based pyramid (base 6 cm, slant height 5 cm, vertical height 4 cm) at (470, 420).
2. At "Its height is the slant height": the slant height draws in `brassDeep` up the front face; the label "slant height 5 cm" at (470, 700).
3. At "It is not the vertical height": the vertical height draws dashed in `muted`, with a right-angle mark; the label "vertical height 4 cm" at (470, 750).
4. At "Take a base of six": the label "base 6 cm" under the pyramid.
5. At "The base is thirty-six": base 6 × 6 = 36 at (1250, 300); at "Each triangle is a half": ½ × 6 × 5; at "which is fifteen": = 15.
6. At "Four triangles make sixty": 4 × 15 = 60; at "ninety-six square centimetres": 36 + 60 = 96 cm² in `brassDeep`.

**Duration:** 40 s

## Scene 5: Triangle-based pyramids

**Narration:**
"A triangle-based pyramid has four faces, and they are all triangles. Here is its net. The base has sides of ten centimetres and a height of eight point seven. Its area is a half times ten times eight point seven. That is forty-three point five. Each sloping face has slant height twelve. So each one is a half times ten times twelve, which is sixty. Three of them make one hundred and eighty. The total is two hundred and twenty-three point five square centimetres."

**On screen:**
1. 0.0 s: the heading "Triangle-based pyramid" at (960, 160).
2. At "Here is its net": the net to scale (16 px per cm) at (440, 450): an equilateral base of side 10 cm and three sloping faces.
3. At "a height of eight point seven": the base height draws dashed in `skyDeep`; "blue: base 10 cm, height 8.7 cm" at (440, 730).
4. At "Its area is a half": ½ × 10 × 8.7 at (1250, 330); at "That is forty-three point five": = 43.5.
5. At "Each sloping face has slant height": the slant height of one face draws dashed in `brassDeep`, and "brass: slant height 12 cm" at (440, 772); at "So each one is a half": ½ × 10 × 12; at "which is sixty": = 60.
6. At "Three of them make": 3 × 60 = 180; at "two hundred and twenty-three point five": 43.5 + 180 = 223.5 cm² in `brassDeep`.

**Duration:** 38 s

## Scene 6: The net of a cylinder

**Narration:**
"Now a cylinder. Its net is two circles and a rectangle. Peel the label off a tin and open it out. The label is the rectangle. Its height is the height of the tin, h. Its width goes once round the circle. So the width is the circumference, two pi r. The two circles give two pi r squared. The rectangle gives two pi r times h. So the surface area of a cylinder is two pi r squared plus two pi r h."

**On screen:**
1. 0.0 s: a cylinder (radius 3, height 8, at 30 px per cm) at (380, 500).
2. At "two circles and a rectangle": the net to scale (24 px per cm) at (1150, 500): a rectangle 6π cm wide and 8 cm tall, with a circle touching its top and bottom edges.
3. At "The label is the rectangle": the rectangle fills `tile`; at "height of the tin": the label h at its left.
4. At "Its width goes once round": a `brass` ellipse draws round the top of the cylinder; at "the circumference": an arrow across the rectangle and the label 2πr.
5. At "The two circles give": πr² beside each circle and "2 circles: 2πr²" at (1640, 500); at "The rectangle gives": 2πr × h inside the rectangle.
6. At "So the surface area of a cylinder": SA = 2πr² + 2πrh in a box at (960, 890).

**Duration:** 38 s

## Scene 7: Cylinders, closed and open

**Narration:**
"A tin has radius three centimetres and height eight. The two circles are two times pi times three squared. That is eighteen pi. The curved surface is two times pi times three times eight. That is forty-eight pi. Add them. The surface area is sixty-six pi square centimetres. That is the exact answer, in terms of pi. On a calculator, it is about two hundred and seven point three. Now a cup of the same size, but with no lid. It has only one circle, nine pi. So its surface area is fifty-seven pi, about one hundred and seventy-nine point one."

**On screen:**
1. 0.0 s: a cylinder (radius 3 cm, height 8 cm) at (400, 520) with its labels.
2. At "The two circles are": 2 × π × 3² at (1150, 260); at "That is eighteen pi": = 18π.
3. At "The curved surface is": 2 × π × 3 × 8 at (1150, 380); at "That is forty-eight pi": = 48π.
4. At "Add them": 18π + 48π at (1150, 500); at "sixty-six pi square": = 66π cm².
5. At "That is the exact answer": "exact: in terms of π" in `muted`; at "two hundred and seven point three": ≈ 207.3 cm² in `brassDeep`.
6. At "Now a cup of the same size": the lid of the cylinder empties and "no lid" appears above it; at "only one circle": 9π + 48π at (1150, 760); at "fifty-seven pi": = 57π; at "one hundred and seventy-nine": ≈ 179.1 cm².

**Duration:** 45 s

## Scene 8: Mistakes and summary

**Narration:**
"Watch out for three mistakes. Use the slant height for a sloping face, not the vertical height. Halve a diameter to get the radius. And count only the faces that are really there. A cup has no lid. To sum up. Surface area is the total area of all the faces. Use a net to find them all. A cylinder has a surface area of two pi r squared plus two pi r h. And give your answer in square units, like square centimetres."

**On screen:**
1. 0.0 s: the heading "Watch out" at (960, 170).
2. At "Use the slant height": "sloping face: slant height, not vertical height" at (960, 330); at "Halve a diameter": "radius = diameter ÷ 2" at (960, 450); at "count only the faces": "a cup has no lid: one circle" at (960, 570).
3. At "To sum up": the heading becomes "Summary" and the list fades.
4. At "Surface area is the total": "surface area = all the faces added" at (960, 330); at "Use a net": "draw the net, find each area" at (960, 450); at "A cylinder has a surface area": 2πr² + 2πrh at (960, 580); at "square centimetres": "units: cm² or m²" at (960, 720) in `brassDeep`.

**Duration:** 37 s
