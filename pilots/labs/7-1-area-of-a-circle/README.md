# Lab: Area of a circle (one topic)

For the one-topic Year 9 lesson "Area of a circle" (Unit 7, book section 7.1, lesson L9-7.1a):
A = πr², from the radius or from the diameter (halve it first), in terms of π and to 1 decimal
place, in square units. Same world and numbers as the approved video (`pilots/circle-area-rich`,
branch `w187-circle-area-rich`): Teta's feteer, the club fountain, the park sprinkler, Omar and the
cat. Built with the lab kit (`lab.src.html`, docs/adr/0113).

| Tab | Topic practised | What the kid does |
| --- | --- | --- |
| Step 1 Slices | why A = πr² | cuts the feteer into 8, 16 or 32 slices and drags it down: the slices unroll into a row, gold crust along the bottom; chooses the width (r, πr or 2πr): πr wide, r tall, so πr × r = πr² |
| Step 2 Fountain | A = πr² from the radius | drags the radius from the centre to the edge on a 1 m grid (r = 3), chooses 3 × 3 = 9 (not 3 × 2), gets 9π m², rounds to 28.3 m² (not 28.3 m) |
| Step 3 Across | given the diameter: halve it | Omar's 900π feteer is drawn as a dashed circle twice as wide; the kid measures the real radius (15 cm) and finds 225π, about 706.9 cm² |
| Try it Practice | the same | sprinkler r = 6 m (113.1 m², then the cat is wet inside the circle), 7 m across (38.5 m²), r = 4 cm (50.3 cm²), 10 cm across (78.5 cm²) |
| Your turn Free play | any circle | drags the radius from 0.5 m to 7 m; Omar reads the area |

Tests: `node --test pilots/labs/7-1-area-of-a-circle/lab.test.mjs` and
`LAB_FONT_CSS_FILE=<fonts css> python3 pilots/labs/7-1-area-of-a-circle/walk.py 390`.
