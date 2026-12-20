# Lab: Perimeter (one topic)

For the one-topic Year 7 lesson "Perimeter" (Unit 15, lesson L7-15.0a): the distance all the way
round a shape, adding every side, finding missing sides first, the rectangle shortcut, units, and
perimeter (fence) against area (carpet). Same world and numbers as the approved video
(`pilots/perimeter-rich`, branch `w185-perimeter-rich`): the ant, Omar's pitch in Giza, Nour's
L-shaped garden, the goat in Mansoura. Built with the lab kit (`lab.src.html`, docs/adr/0113).

| Tab | Topic practised | What the kid does |
| --- | --- | --- |
| Step 1 Walk | counting edges on squared paper | drags the ant along the edge (or taps corner by corner); each edge is numbered as it is walked; 4 + 1 + 2 + 2 + 2 + 3 = 14 cm |
| Step 2 Pitch | running total; the rectangle shortcut | runs round 50 m by 30 m: 50, 80, 130, 160; the check is 2 × (50 + 30) |
| Step 3 Garden | missing sides first | Omar's 28 m (only the labels) is wrong; the kid drags the 6 m top onto the 10 m bottom (4 m left over) and the 4 m short side onto the 8 m side (4 m left over), then walks round: 36 m |
| Try it Practice | the same | the goat garden 12 m by 7 m (after two sides Omar warns the goat could walk out of the gap; 38 m); fence and carpet on a 6 m by 4 m floor (walk 20 m, roll tiles 24 m²); the 3, 4, 5 triangle (12 m); a second L-shape (42 m) |
| Your turn Free play | fence and carpet | drags the corner of a pen; fence 2 × (l + w) and carpet l × w update; which pens use 24 m? |

Tests: `node --test pilots/labs/15-0-perimeter/lab.test.mjs` and
`LAB_FONT_CSS_FILE=<fonts css> python3 pilots/labs/15-0-perimeter/walk.py 390`.
