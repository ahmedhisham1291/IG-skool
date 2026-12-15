# The area of a circle: video script

- **Lesson:** Year 8, Unit 8 Shapes and symmetry, lesson 8.3 The area of a circle
- **Target length:** about 5 minutes (8 scenes, 297 seconds, about 680 words at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Recall the circumference of a circle, $C = \pi d = 2\pi r$.
  - See why the area of a circle is $\pi r^2$ by cutting it into slices that make a near-rectangle.
  - Find the area from the radius or the diameter, exactly in terms of $\pi$ or rounded.
  - Work backwards from an area or a circumference to the radius.
  - Find the area and the perimeter of semicircles, quarter circles and shapes made of parts.
- **Pronunciation:** none needed. "Basbousa" is said as written.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Shapes are `ink` outlines, 3 to 4 px, filled `tile` where
  they are areas. Radii are `brassDeep`, diameters and straight edges `skyDeep`, curved arcs `brass`
  or `brassDeep`.
- Titles in Jost, body in Inter, maths in KaTeX. Answers appear when they are said.
- Slices move by turning about their point and sliding into the row in 0.9 s, one after another.
- Keep the corner zones clear (docs/CONTENT_AGENT_BRIEF.md, section 9).

## Scene 1: Hook

**Narration:**
"Salma is baking a round tray of basbousa for a party. The tray is thirty-six centimetres across. She wants a ribbon to go once round the edge. And she wants paper to cover the bottom of the tray. The ribbon is a length. The paper is an area. In this lesson, we find both. First, a quick look back at the edge. Then the big idea: the area of a circle."

**On screen:**
1. 0.0 s: a round tray (ink circle, radius 250) at (960, 540) with the word "basbousa" in `muted`.
2. At "thirty-six centimetres across": a `skyDeep` line under the tray at y = 830 and "36 cm" at (960, 870).
3. At "a ribbon to go once round": a `brass` ring (radius 272) draws round the tray.
4. At "paper to cover the bottom": the tray fills with `tile`.
5. At "The ribbon is a length": "length" at (1330, 300) in `brassDeep`; at "The paper is an area": "area" at (960, 620) in `skyDeep`.
6. At "the area of a circle": the title "The area of a circle" at (960, 140), Jost 64 px.

**Duration:** 31 s

## Scene 2: Circumference, a recap

**Narration:**
"Every circle has a centre. The radius goes from the centre to the edge. The diameter goes right across, through the centre. So the diameter is two radii. The circumference is the distance once round. It is pi times the diameter, or two pi r. Pi is about three point one four. For Salma's tray, the circumference is pi times thirty-six. That is about one hundred and thirteen centimetres of ribbon."

**On screen:**
1. 0.0 s: a circle (radius 240) at (620, 540) with its centre dot.
2. At "The radius goes": a `brassDeep` radius and the label r; at "The diameter goes": a `skyDeep` diameter at y = 620 and the label d.
3. At "two radii": d = 2r at (1320, 300).
4. At "The circumference is": a `brass` ring draws over the circle itself (centre (620, 540), radius 240).
5. At "It is pi times" and "or two pi r": C = πd and C = 2πr at x = 1320; at "Pi is about": π ≈ 3.14 in `muted`.
6. At "For Salma's tray": C = π × 36; at "one hundred and thirteen": ≈ 113 cm in `brassDeep`.

**Duration:** 31 s

## Scene 3: Slices make a rectangle

**Narration:**
"Now the area. Cut the circle into eight equal slices, like a cake. Lay them in a row, one pointing up, the next pointing down. It looks a bit like a rectangle with bumpy edges. Cut more slices, and the edges get straighter. Now it really is close to a rectangle. How tall is it? Each slice is one radius long, so the height is r. How wide is it? Half the curved edge is on top, and half is underneath. So the width is half of two pi r. That is pi r. The area of a rectangle is width times height. Pi r times r is pi r squared."

**On screen:**
1. 0.0 s: a circle of radius 170 at (960, 330), cut into 8 slices, filled `tile` and `surface` by half.
2. At "Lay them in a row": each slice turns and slides into a row from y = 560, pointing up and down in turn.
3. At "Cut more slices": the row fades; a circle of 24 slices appears; at "Now it really is close" they lay out in the same way.
4. At "so the height is r": a `skyDeep` bracket at the right of the row and the label r.
5. At "Half the curved edge": a `brass` bracket under the row; at "So the width is half": ½ × 2πr at (960, 840); at "That is pi r": = πr.
6. At "width times height": A = πr × r at (960, 960); at "is pi r squared": = πr².

**Duration:** 48 s

## Scene 4: Using the formula

**Narration:**
"So the area of a circle is pi r squared. Square the radius first, then multiply by pi. A coaster has radius seven centimetres. Seven squared is forty-nine. So the area is forty-nine pi square centimetres. That is the exact answer, in terms of pi. On a calculator, it is about one hundred and fifty-three point nine square centimetres. Back to the tray. It is thirty-six across, so the radius is eighteen. Eighteen squared is three hundred and twenty-four. The paper needs about one thousand and eighteen square centimetres."

**On screen:**
1. 0.0 s: A = πr² in a box at (960, 230).
2. At "A coaster has radius": a circle (radius 170) at (620, 600) with a `brassDeep` radius labelled 7 cm.
3. At "Seven squared": 7² = 49 at (1250, 420); at "So the area is forty-nine": A = 49π cm²; at "That is the exact answer": "exact: in terms of π" in `muted`.
4. At "one hundred and fifty-three": ≈ 153.9 cm² in `brassDeep`.
5. At "Back to the tray": the example fades. At "so the radius is": d = 36, r = 18; at "Eighteen squared": 18² = 324.
6. At "three hundred and twenty-four": A = 324π; at "one thousand and eighteen": ≈ 1018 cm².

**Duration:** 39 s

## Scene 5: Working backwards

**Narration:**
"Sometimes you know the area, and you need the radius. Undo the formula, one step at a time. A circle has an area of two hundred square centimetres. Divide by pi. That gives r squared, about sixty-three point seven. Then take the square root. The radius is about seven point nine eight centimetres. Check it: pi times seven point nine eight squared is close to two hundred. From a circumference, divide by two pi instead."

**On screen:**
1. 0.0 s: A = πr² in `muted` at (960, 230).
2. At "A circle has an area": 200 = πr²; at "Divide by pi": r² = 200 ÷ π; at "about sixty-three point seven": ≈ 63.7.
3. At "Then take the square root": r = √63.66…; at "The radius is about": ≈ 7.98 cm in `brassDeep`.
4. At "Check it": π × 7.98² ≈ 200 with a tick, in `success`.
5. At "From a circumference": r = C ÷ 2π in a box at (960, 880).

**Duration:** 33 s

## Scene 6: Semicircles and quarter circles

**Narration:**
"A semicircle is half a circle. Its area is half of pi r squared. Take a semicircle with a diameter of twelve centimetres. The radius is six, so the area is half of thirty-six pi. That is eighteen pi. Now the perimeter. The curved arc is half of the circumference, which is six pi. But do not stop there! The straight edge is part of the perimeter too. Add the diameter, twelve. The perimeter is six pi plus twelve, about thirty point eight centimetres. A quarter circle has a quarter of the area, and its perimeter has two straight radii."

**On screen:**
1. 0.0 s: a semicircle of radius 240 on the line y = 640, filled `tile`, labelled "diameter 12 cm".
2. At "Its area is half": A = ½πr² at (1340, 260); at "The radius is six": r = 6, ½ × 36π; at "That is eighteen pi": = 18π.
3. At "The curved arc is half": the arc draws in `brassDeep` and arc = 6π appears.
4. At "The straight edge is part": the diameter draws in `skyDeep`.
5. At "The perimeter is six pi": P = 6π + 12; at "about thirty point eight": ≈ 30.8 cm.
6. At "A quarter circle": a small quarter circle at (980, 960) with "area ¼πr², perimeter: arc + 2r".

**Duration:** 43 s

## Scene 7: Shapes made of parts, and a common mistake

**Narration:**
"Many shapes are made of parts. This window is a rectangle with a semicircle on top. The rectangle is eighty by one hundred, so eight thousand square centimetres. The semicircle has radius forty. Half of pi times forty squared is eight hundred pi. Add the parts. The glass is about ten thousand, five hundred and thirteen square centimetres. Watch out for one mistake. Karim uses the diameter, ten, in pi r squared. He gets one hundred pi. But the radius is five, so the area is twenty-five pi. His answer is four times too big."

**On screen:**
1. 0.0 s: a window, a rectangle 256 × 320 with a semicircle on top, at x = 572 to 828; the join dashed; labels 80 cm and 100 cm.
2. At "The rectangle is eighty": 80 × 100 = 8000 at (1350, 360).
3. At "The semicircle has radius": a `brassDeep` radius labelled 40; at "Half of pi times forty": ½ × π × 40² = 800π.
4. At "Add the parts": 8000 + 800π; at "ten thousand": ≈ 10 513 cm².
5. At "Watch out for one mistake": the window fades; a card "Karim's working, diameter 10 cm" with A = π × 10² = 100π.
6. At "He gets one hundred pi": a `danger` cross; at "But the radius is five": r = 5, A = π × 5² = 25π in `success`; at "four times too big": "100π is 4 times 25π" in `danger`.

**Duration:** 41 s

## Scene 8: Summary and your turn

**Narration:**
"Let us sum up. The circumference is pi d, or two pi r. The area is pi r squared. Halve the diameter first. To work backwards, divide by pi and take the square root. A perimeter includes the straight edges as well as the arc. Now your turn. Find the area of a circle with a diameter of twenty centimetres, in terms of pi. Pause the video, and try it."

**On screen:**
1. 0.0 s: the heading "Summary" at (960, 230).
2. Each row appears at its words, from x = 560: C = πd = 2πr; A = πr²; halve the diameter first; r = √(A ÷ π); perimeter: arc + straight edges.
3. At "Now your turn": the list fades; a `brass` card: "Your turn: the area of a circle with diameter 20 cm, in terms of π".
4. At "Pause the video": a pause sign at (960, 730) and the brass arc closes round it.

**Duration:** 31 s
