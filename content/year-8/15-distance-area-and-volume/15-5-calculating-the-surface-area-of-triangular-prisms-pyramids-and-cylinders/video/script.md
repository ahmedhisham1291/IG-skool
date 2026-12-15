# Video script: Calculating the surface area of triangular prisms, pyramids and cylinders

- **Lesson:** Year 8, Unit 15 Distance, area and volume, lesson 15.5 Calculating the surface area of triangular prisms, pyramids and cylinders
- **Target length:** 4 to 5 minutes (8 scenes, about 3 800 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Know that surface area is the total area of all the surfaces of a solid, its flat faces and any curved surface, and find it from a net.
  - Find the surface area of a triangular prism, using the perimeter of the triangle as a shortcut.
  - Find the surface area of a square-based pyramid with the perpendicular height of each triangular face, not the vertical height.
  - Find the surface area of a cylinder, 2πr² + 2πrh, in terms of π and rounded with the π key.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A question in the first ten seconds (is one sheet of card enough for three biscuit boxes?), answered in scene 8. Running gag: Mohab's boxes always end up with a hole; his last one had no bottom, and he measures the wrong height of the pyramid. Every number, definition and method is exact; the humour never changes the maths.
- **Characters (all invented):** Rodina and her brother Mohab. They appear in no other lesson.
- **Pronunciation:** "pi" is written as a word.

**Canvas:** 1920 × 1080, background `paper`. Every net and solid is computed in `scenes.js` from its stated measurements on one scale per scene, so every edge is in proportion to its label and each right-angle mark sits on a true right angle; cylinders are drawn with their circles as ellipses seen from slightly above. Titles Jost, text Inter, maths KaTeX. Every step that goes with words appears when they are said (`s.said`). Corners are kept free of small content (the moving username).

---

## Scene 1: Hook

**Narration:**
Rodina is making three biscuit boxes for the school fair: a triangular prism, a square-based pyramid and a tube with round ends. She has one sheet of card, forty centimetres by thirty-two. Her brother Mohab says one sheet is plenty, but his last box had no bottom, and the biscuits fell straight out. Is one sheet really enough card for all three? To answer that, we need the surface area of each box.

**On screen:**
1. 0.0 s: the title "Surface area" with a brass underline.
2. "a triangular prism", "a square-based pyramid", "a tube": the three boxes appear in a row as each is named.
3. "forty centimetres by thirty-two": a card rectangle 40 by 32 with its measurements.
4. "no bottom": "Mohab's last box: no bottom" in `danger`.
5. "really enough card": a large `brassDeep` question mark.

**Duration:** 28 s

---

## Scene 2: Surface area and nets

**Narration:**
The surface area of a solid is the total area of all its surfaces, its flat faces and any curved surface. Imagine cutting a box along some edges and folding it out flat. This flat shape is called a net, and its area is the surface area. Rodina's first box is a triangular prism, eight centimetres long. Its ends are right-angled triangles with sides of eight, fifteen and seventeen centimetres. Its net has two triangles and three rectangles.

**On screen:**
1. 0.0 s: the title "Surface area and nets".
2. "all its surfaces": "surface area = flat faces + any curved surface".
3. "called a net": the net of the prism drawn to scale: three rectangles 8, 15 and 17 wide and 8 long, with a triangle on each side of the 15 by 8 rectangle; the triangles' sides labelled 8, 15 and 17 with a right-angle mark.
4. "two triangles and three rectangles": the triangles tint `tile`.

**Duration:** 34 s

---

## Scene 3: The triangular prism

**Narration:**
Each triangle is a half, times eight, times fifteen, which is sixty square centimetres, so the two ends make one hundred and twenty. The rectangles are eight, fifteen and seventeen centimetres wide, and each is eight centimetres long. Here is a shortcut: the perimeter of the triangle is forty, and forty times eight is three hundred and twenty. Add the two ends, and the prism needs four hundred and forty square centimetres of card.

**On screen:**
1. 0.0 s: the net of scene 2, smaller, at the left.
2. "a half, times eight, times fifteen": "½ × 8 × 15", then "= 60 cm²"; "the two ends": "2 × 60 = 120 cm²".
3. "the perimeter of the triangle": "8 + 15 + 17 = 40"; "forty times eight": "40 × 8", then "= 320 cm²".
4. "four hundred and forty": "120 + 320 = 440 cm²" in a brass box.

**Duration:** 34 s

---

## Scene 4: The square-based pyramid

**Narration:**
The second box is a square-based pyramid, whose net is a square with a triangle on each side. Each triangle uses a side of the square as its base, and its height is the perpendicular height of the triangular face, measured up the middle of the face. The square has sides of ten centimetres, and each face is thirteen centimetres high. The base is one hundred, and each face is a half, times ten, times thirteen, which is sixty-five. Four faces make two hundred and sixty, so the pyramid needs three hundred and sixty square centimetres.

**On screen:**
1. 0.0 s: the title "Square-based pyramid".
2. "a square with a triangle on each side": the net to scale, a 10 by 10 square with four triangles 13 high.
3. "the perpendicular height of the triangular face": a dashed `brassDeep` height on one triangle with a right-angle mark, "13 cm".
4. "The base is one hundred": "10 × 10 = 100"; "a half, times ten, times thirteen": "½ × 10 × 13", then "= 65".
5. "Four faces": "4 × 65 = 260"; "three hundred and sixty": "100 + 260 = 360 cm²".

**Duration:** 40 s

---

## Scene 5: The wrong height

**Narration:**
Mohab measured the vertical height of the pyramid instead. It goes straight down inside the pyramid, from the top to the middle of the base, and it is twelve centimetres. With twelve, each face comes out as sixty, which is too little card, so his box would have a gap again. Each triangle needs the height of the face itself. The same idea works for a triangle-based pyramid: find the area of each triangle face, then add all four.

**On screen:**
1. 0.0 s: the pyramid drawn to scale from the side view: base 10, vertical height 12 (dashed `muted`), and the height of a face, 13, from the middle of a base edge to the apex.
2. "twelve centimetres": "12 cm" on the vertical height.
3. "each face comes out as sixty": "½ × 10 × 12 = 60" struck through in `danger`.
4. "the height of the face itself": "13 cm" ringed in `success`.
5. "a triangle-based pyramid": "triangle-based pyramid: 4 triangles" in `muted`.

**Duration:** 34 s

---

## Scene 6: The net of a cylinder

**Narration:**
The third box, a tube with two round ends, is a cylinder. Peel the label off a tin and open it out, and you get a rectangle. Its height is the height of the cylinder, and its length goes once round the circle, so it is the circumference, two pi r. The two circles give two pi r squared, and the curved surface gives two pi r h. So the surface area of a cylinder is two pi r squared plus two pi r h.

**On screen:**
1. 0.0 s: the title "Cylinders"; a cylinder at the left.
2. "open it out": a rectangle with a circle above and below it (the net).
3. "the height of the cylinder": "h" on the rectangle's side; "two pi r": "2πr" along its length.
4. "two pi r squared": "2 × πr² = 2πr²"; "two pi r h": "2πr × h = 2πrh".
5. "So the surface area": "SA = 2πr² + 2πrh" in a brass box.

**Duration:** 36 s

---

## Scene 7: Rodina's tube

**Narration:**
Rodina's tube has a radius of four centimetres and a height of fifteen. The two circles are two times pi times sixteen, which is thirty-two pi. The curved surface is two times pi times four times fifteen, which is one hundred and twenty pi. Together that is one hundred and fifty-two pi square centimetres. Use the pi key on your calculator, and that is about four hundred and seventy-seven point five. A tube with no ends, like a cardboard roll, would only need the curved surface.

**On screen:**
1. 0.0 s: the tube, r = 4 cm, h = 15 cm, drawn to scale.
2. "two times pi times sixteen": "2 × π × 4²", then "= 32π".
3. "two times pi times four times fifteen": "2 × π × 4 × 15", then "= 120π".
4. "one hundred and fifty-two pi": "32π + 120π = 152π cm²".
5. "Use the pi key": "152π ≈ 477.5 cm²".
6. "no ends": "no ends: curved surface only, 2πrh" in `muted`.

**Duration:** 38 s

---

## Scene 8: Enough card? And your turn

**Narration:**
To check the sheet, add them: four hundred and forty, plus three hundred and sixty, plus four hundred and seventy-seven point five, makes one thousand two hundred and seventy-seven point five square centimetres. The sheet is forty times thirty-two, which is one thousand two hundred and eighty. That leaves just two and a half square centimetres, and the nets would have to fit perfectly, so Rodina buys a second sheet anyway. Now your turn: find the surface area of a closed cylinder with radius two and height five, in terms of pi. Pause the video and work it out. The two circles give eight pi and the curved surface gives twenty pi, so the answer is twenty-eight pi.

**On screen:**
1. 0.0 s: "prism 440, pyramid 360, tube 477.5" at the top.
2. "makes one thousand two hundred": "440 + 360 + 477.5 = 1277.5 cm²"; "forty times thirty-two": "40 × 32 = 1280 cm²".
3. "just two and a half": "2.5 cm² to spare"; "a second sheet": "a second sheet, just in case" in `muted`.
4. "Now your turn": a card "Closed cylinder: r = 2, h = 5. Surface area in terms of π?"; "Pause the video": a brass arc.
5. "The two circles give eight pi": "2π × 2² = 8π", "2π × 2 × 5 = 20π", then "= 28π" in `success`.

**Duration:** 54 s

---

**Total:** 28 + 34 + 34 + 40 + 34 + 36 + 38 + 54 = 298 seconds planned; the voice reads faster than the plan, so the video should come out at about 4 to 5 minutes.
