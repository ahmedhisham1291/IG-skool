# Video script: Calculating the volume of prisms: part 1

- **Lesson:** Year 8, Unit 15 Distance, area and volume, lesson 15.4 Calculating the volume of prisms: part 1 (prisms; part 2 is the volume of a cylinder)
- **Target length:** 4 to 5 minutes (8 scenes, about 3 700 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Know that a prism has the same cross-section all the way along, and that a cuboid is a prism.
  - Find the volume of a prism as the area of its cross-section times its length, for triangular and compound cross-sections.
  - See a right-angled triangular prism as half of a cuboid.
  - Change every length to one unit before multiplying; use cm³, m³ and litres (1000 cm³ is 1 litre, 1 m³ is 1000 litres).
  - Find a missing length, or a missing height of the triangle, from the volume.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A question in the first ten seconds (how many bags of soil for the corner flower bed?), answered in scene 7. Running gag: Bassel's quick answers keep coming out exactly double the truth, because he forgets the half. Every number, definition and method is exact; the humour never changes the maths.
- **Characters (all invented):** Bassel and his sister Tasneem. They appear in no other lesson except part 2.
- **Pronunciation:** "nought point four" and "nought point six" are written in words.

**Canvas:** 1920 × 1080, background `paper`. Every prism is computed in `scenes.js` from its stated measurements: the cross-section is drawn in its true shape, and the length goes back at 30 degrees at its true size (an oblique parallel projection), so every edge is drawn in proportion to its label. Visible faces `surface`, the cross-section `tile`, edges 3 px `ink`. Perpendicular heights are `brassDeep` dashes with a right-angle mark on a true right angle. Titles Jost, text Inter, maths KaTeX. Every step that goes with words appears when they are said (`s.said`). Corners are kept free of small content (the moving username). x and y are canvas pixels of an item's centre.

---

## Scene 1: Hook

**Narration:**
Bassel and his sister Tasneem are filling a new flower bed in the corner of the school yard. The soil comes in bags of fifty litres each. Bassel works it out in his head and says they need twenty-four bags. Tasneem knows his quick answers are often exactly double the truth. So how many bags do they really need? By the end of this video, you will know.

**On screen:**
1. 0.0 s: the title "Volume of prisms" at (960, 140), Jost 64 px, with a brass underline.
2. "a new flower bed": the corner of the yard seen from above: two walls meeting at a right angle, and the bed, a right-angled triangle, shaded `tile`.
3. "bags of fifty litres": a soil bag (a rounded box) with "50 litres" on it.
4. "twenty-four bags": "Bassel: 24 bags" at (1300, 620). "double the truth": "× 2?" in `danger` beside it.
5. "how many bags": a large `brassDeep` question mark.

**Duration:** 28 s

---

## Scene 2: Prisms and the cross-section

**Narration:**
A prism is a solid with the same cross-section all the way along its length. A cuboid is a prism, because every slice across it is the same rectangle. This box of tea bags is eight by five centimetres at its end, an area of forty square centimetres. Each slice one centimetre thick holds forty small cubes, and the box is twelve centimetres long, so twelve slices hold four hundred and eighty cubic centimetres. For every prism, volume equals the area of the cross-section times the length.

**On screen:**
1. 0.0 s: the title "Prisms" at (960, 130).
2. "A cuboid is a prism": a cuboid 8 by 5 by 12 drawn to scale; "every slice": the end turns `tile`, labels "8 cm" and "5 cm".
3. "forty square centimetres": "A = 8 × 5", then "= 40 cm²" when said.
4. "twelve centimetres long": "12 cm" along the length; "twelve slices": slice lines drawn along it.
5. "forty times twelve": "V = 40 × 12", then "= 480 cm³" when said.
6. "Volume equals the area": "V = A × l" in a brass box with "area of cross-section × length" below.

**Duration:** 44 s

---

## Scene 3: Triangular prisms

**Narration:**
A wooden doorstop is a triangular prism with a right-angled triangle at its end, six centimetres along the base and four centimetres high. The area is a half, times six, times four, which is twelve square centimetres. The doorstop is ten centimetres long, so its volume is one hundred and twenty cubic centimetres. Two of these doorstops fit together to make a cuboid, six by four by ten, which is two hundred and forty cubic centimetres. Half of that is one hundred and twenty again. Bassel forgot the half and said two hundred and forty, double the truth!

**On screen:**
1. 0.0 s: the title "Triangular prisms" at (960, 130); the doorstop, a prism with a right-angled triangle end (base 6, height 4) and length 10, drawn to scale.
2. "base of six": "6 cm"; "perpendicular height": the vertical side dashed `brassDeep` with a right-angle mark and "4 cm".
3. "a half, times six": "A = ½ × 6 × 4", then "= 12 cm²".
4. "ten centimetres long": "10 cm"; "twelve times ten": "V = 12 × 10", then "= 120 cm³".
5. "Two of these doorstops": the second doorstop's end, turned over, appears as two dashed lines that complete the 6 by 4 rectangle.
6. "six by four by ten": "6 × 4 × 10 = 240 cm³"; "Half of that": "240 ÷ 2 = 120 cm³" in `success`.
7. "Bassel forgot the half": "Bassel: 240" in `danger`.

**Duration:** 46 s

---

## Scene 4: Units and litres

**Narration:**
Volume is counted in cubes, so lengths in centimetres give cubic centimetres, and lengths in metres give cubic metres. Change every length to the same unit before you multiply. A cube with edges of ten centimetres holds one thousand cubic centimetres, which is exactly one litre. To change cubic centimetres into litres, divide by one thousand. A one metre cube is a hundred centimetres each way and holds a thousand litres.

**On screen:**
1. 0.0 s: the title "Units and litres".
2. "Lengths in centimetres": "cm → cm³"; "lengths in metres": "m → m³"; "the same unit": "one unit for every length" in `muted`.
3. "A cube with edges of ten": a 10 cm cube drawn to scale, labelled; "10 × 10 × 10", then "= 1000 cm³".
4. "exactly one litre": "= 1 litre"; "divide by one thousand": "cm³ → litres: ÷ 1000".
5. "A one metre cube": the 10 cm cube and the lines above fade; "1 m = 100 cm"; "a hundred centimetres each way": "100 × 100 × 100 = 1 000 000 cm³"; "holds a thousand litres": "1 m³ = 1000 litres".

**Duration:** 34 s

---

## Scene 5: Compound prisms

**Narration:**
The rule works whatever the shape of the end. A garden shed has a house-shaped end. Split it into a rectangle, four metres by two, which is eight square metres, and a triangle on the same base, one metre high, which is two square metres, ten square metres in all. The shed is five metres long, so its volume is fifty cubic metres. Bassel used the whole outside rectangle, four by three, and said sixty, counting the two empty corners above the walls.

**On screen:**
1. 0.0 s: the title "Any prism".
2. "A garden shed": the shed, a prism 5 m long with a house-shaped end (rectangle 4 by 2, triangle of height 1), drawn to scale.
3. "Split it into a rectangle": a dashed line splits rectangle and triangle; at the right, "rectangle: 4 × 2 = 8 m²", "triangle: ½ × 4 × 1 = 2 m²" (with the dashed 1 m height) and "A = 8 + 2 = 10 m²", each result when said.
4. "five metres long": "5 m"; "V = 10 × 5", then "= 50 m³".
5. "the whole outside rectangle": a `danger` dashed rectangle around the end; "said sixty": "4 × 3 × 5 = 60" and "Bassel" in `danger`; "the two empty corners": the corners shaded `dangerSoft` and the 60 struck through.

**Duration:** 44 s

---

## Scene 6: A missing length

**Narration:**
To find a length, turn the rule round: length equals volume divided by area. Tasneem's pencil case holds three hundred and sixty cubic centimetres, and its end has an area of eighteen square centimetres. So its length is three hundred and sixty divided by eighteen, which is twenty centimetres. If the triangle's base is six centimetres, its height is two times eighteen, divided by six, which is six centimetres.

**On screen:**
1. 0.0 s: the title "A missing length"; "V = A × l" at the top.
2. "length equals volume divided by area": "l = V ÷ A".
3. "Tasneem's pencil case": a triangular prism (end base 6, height 6, length 20) drawn to scale, with "V = 360 cm³" and "A = 18 cm²".
4. "three hundred and sixty divided by eighteen": "l = 360 ÷ 18", then "= 20 cm".
5. "the height is two times the area": "h = 2 × A ÷ b"; "two times eighteen, divided by six": "h = 2 × 18 ÷ 6", then "= 6 cm"; the height dashes appear on the end.

**Duration:** 44 s

---

## Scene 7: Back to the flower bed

**Narration:**
The flower bed is a prism standing on its triangle, so its length is the depth of the soil. Its triangle has sides of two metres and one and a half at the right angle. Its area is a half, times two, times one and a half, which is one and a half square metres. The soil is forty centimetres deep, which is nought point four metres. One and a half times nought point four is nought point six cubic metres, which is six hundred litres. Six hundred divided by fifty is twelve bags. Bassel's twenty-four was double the truth once again.

**On screen:**
1. 0.0 s: the bed as a prism standing on its triangle end (legs 2 m and 1.5 m, depth 0.4 m), drawn to scale.
2. "sides of two metres": "2 m" and "1.5 m"; right-angle mark in the corner.
3. "a half, times two": "A = ½ × 2 × 1.5", then "= 1.5 m²".
4. "forty centimetres deep": "40 cm = 0.4 m".
5. "one and a half times nought point four": "V = 1.5 × 0.4", then "= 0.6 m³"; "six hundred litres": "= 600 litres".
6. "Six hundred divided by fifty": "600 ÷ 50", then "= 12 bags" in `success`; "Bassel said twenty-four": "24 = 2 × 12" in `muted`.

**Duration:** 46 s

---

## Scene 8: Recap and your turn

**Narration:**
To recap, the volume of a prism is the area of its cross-section times its length, and a triangle needs its half. Here is your challenge: a garden trough is a triangular prism fifty centimetres long, with a triangle end eighty centimetres across the top and thirty deep. How many litres does it hold when full? Pause the video now and work it out. The area is a half, times eighty, times thirty, which is one thousand two hundred square centimetres. Times fifty gives sixty thousand cubic centimetres, or sixty litres. Remember the half, and you are ready for the quiz.

**On screen:**
1. Recap rows at x = 240, y = 220 to 580, each with a brass dot, as said.
2. "Here is your challenge": the rows fade; a card: "Trough: triangle end 80 cm across the top, 30 cm deep; 50 cm long. How many litres?"
3. "Pause the video": a brass arc closes at the card's top right.
4. "a half, times eighty": "A = ½ × 80 × 30", then "= 1200 cm²"; "Times fifty": "V = 1200 × 50", then "= 60 000 cm³"; "sixty litres": "= 60 litres" in `success`.

**Duration:** 54 s

---

**Total:** 28 + 44 + 46 + 34 + 44 + 44 + 46 + 54 = 340 seconds planned; the voice reads faster than the plan, so the video should come out at about 4 to 5 minutes.
