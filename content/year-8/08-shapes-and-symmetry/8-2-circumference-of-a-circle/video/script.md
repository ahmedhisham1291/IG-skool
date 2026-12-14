# The circumference of a circle: video script

- **Lesson:** Year 8, Unit 8 Shapes and symmetry, lesson 8.2 The circumference of a circle
- **Target length:** about 4 minutes 50 seconds (8 scenes, 288 seconds, about 3 500 narrated characters at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Name the parts of a circle: centre, radius, diameter, chord, arc and circumference, and use d = 2r.
  - See, by rolling a circle, that its circumference is a little more than three diameters.
  - Know that the circumference divided by the diameter is the same number, pi, for every circle.
  - Use C = πd = 2πr, giving exact answers in terms of π or rounded decimals.
  - Work backwards from a circumference to the diameter and the radius.
  - Find the perimeter of a semicircle and a quarter circle: the arc plus the straight edges.
- **Pronunciation:** "pi" is said like the word "pie". No other notes.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Circles are drawn in `ink` with a 4 px stroke; the
  circumference or arc being measured is `brass`; diameters and straight edges `sky-deep`;
  chords `success`.
- Titles in Jost 500, maths in KaTeX, labels in Inter. Sentence case.
- Motion 260 ms ease-out for moves, 180 ms for fades. Rolling uses ease-in-out over 4 s. One
  brass arc at the very end closes over 600 ms.
- Grid: x and y below are the centre of an item in canvas pixels. Nothing small sits in the
  corner zones (x < 520 or x > 1400, with y < 200 or y > 780).

## Scene 1: Hook

**Narration:**
"Salma rides her bicycle along the Corniche in Alexandria. Every time her front wheel turns once,
the bike moves forward. But how far? The distance is the length round the edge of the wheel. You
cannot hold a straight ruler against a curve. Today we find a rule that gives the distance round
any circle. You only need one straight measurement. And you will meet a very famous number."

**On screen:**
1. 0.0 s: a road line at y = 720 from x = 300 to 1620; a wheel (circle r = 160, four spokes) at
   (560, 560).
2. "Every time her front wheel turns once": the wheel rolls one turn to x = 1565 (4 s) while a
   `brass` line draws along the road under it.
3. "But how far?": "How far?" appears at (1060, 860), Jost 56.
4. "You cannot hold a straight ruler": a straight `muted` ruler bar appears above the wheel,
   touching the curve at one point only.
5. "Today we find a rule": the title "The circumference of a circle" at (960, 240), Jost 64.

**Duration:** 31 s

## Scene 2: Parts of a circle

**Narration:**
"First, the parts of a circle. Every point on a circle is the same distance from one point, the
centre. A line from the centre to the edge is a radius. Every radius of a circle has the same length. A line right across, through the centre,
is a diameter. A diameter is two radii, so the diameter is two times the radius. A chord joins any
two points on the circle. An arc is a curved part of the edge. And the distance all the way round
is the circumference. It is the perimeter of the circle."

**On screen:**
1. 0.0 s: the heading "Parts of a circle" at (960, 120); a circle centre (680, 540), r = 240.
2. "the centre": a dot at the centre and "centre O" in the list on the right (x = 1120, y = 300).
3. "is a radius": a `sky-deep` radius draws to the upper right; "radius r" joins the list.
4. "is a diameter": an `ink` diameter draws across; "diameter d" joins the list.
5. "two times the radius": "d = 2r" in the list.
6. "A chord joins": a `success` chord below the centre; "chord" joins the list.
7. "An arc is": a `brass` arc on the upper left; "arc" joins the list.
8. "the distance all the way round": the whole circle turns `brass`; "circumference C" joins the list.

**Duration:** 40 s

## Scene 3: Rolling a circle

**Narration:**
"Here is a way to measure a curve. Put a dot on the edge of a circle. Stand the dot on a line, and
roll the circle for one full turn. Every part of the edge touches the line once. So the line it
covers is exactly the circumference. Now measure that line in diameters. One diameter, two,
three, and a little bit more. The circumference is just over three diameters. Try it at home with a cup and a piece of string."

**On screen:**
1. 0.0 s: the heading "Roll the circle" at (960, 120); a line at y = 700; a circle r = 100 at
   (420, 600) with its diameter in `sky-deep`.
2. "Put a dot on the edge": an `ink` dot on the bottom of the circle.
3. "roll the circle for one full turn": the circle rolls one turn to x = 1048 (4 s); a `brass` line
   draws under it.
4. "measure that line in diameters": ticks one diameter apart; "One diameter, two, three": the
   numbers 1, 2, 3 appear in turn under the line.
5. "a little bit more": a `brass` ring around the short leftover piece, with "a bit more".
6. "just over three diameters": "C ≈ 3d and a bit" at (960, 880).

**Duration:** 34 s

## Scene 4: Pi, the same for every circle

**Narration:**
"Is that true for every circle? Measure a coin, a plate and a bicycle wheel. Divide each
circumference by its diameter. The coin gives about three point one six. The plate and the wheel
give about three point one four. Measuring is never perfect, so small differences are normal. Big or small, the answer is always the same number. We call it
pi. Its decimals never stop, so we use three point one four, or the pi key on a calculator. Pi is a little more than three, just as the rolling showed."

**On screen:**
1. 0.0 s: three circles in `brass`: a coin (600, 430) r = 50, a plate (930, 430) r = 120 and a
   wheel (1410, 430) r = 190, with the names under them at y = 700. "not to scale" in `muted` at (960, 200).
2. "Divide each circumference": the diameters draw in `sky-deep`.
3. "three point one six": "C ÷ d ≈ 3.16" under the coin (y = 760).
4. "three point one four": "C ÷ d ≈ 3.14" under the plate and the wheel.
5. "We call it pi": "C ÷ d = π" at (960, 880), Jost 72; "three point one four, or the pi key":
   "≈ 3.14" is added.

**Duration:** 40 s

## Scene 5: The formula

**Narration:**
"Circumference divided by diameter is pi. So the circumference is pi times the diameter. And the
diameter is two radii, so it is also two pi times the radius. Try a circle with diameter eight
centimetres. The circumference is eight pi centimetres. That is the exact answer, in terms of pi.
On a calculator, eight pi is twenty-five point one three. To one decimal place, that is
twenty-five point one centimetres. Round only at the end, so the answer stays accurate."

**On screen:**
1. 0.0 s: a `brass` circle (560, 540) r = 220 with its diameter d (`ink`) and radius r
   (`sky-deep`).
2. "pi times the diameter": "C = πd" at the right (x = 1000, y = 260); "two pi times the radius":
   "= 2πr" is added.
3. "diameter eight centimetres": "d = 8 cm" (y = 380).
4. "eight pi centimetres": "C = 8π cm" (y = 470), "exact" in `success` beside it.
5. "eight pi is twenty-five": "8π = 25.13…" (y = 560).
6. "To one decimal place": "C ≈ 25.1 cm" (y = 650), boxed.

**Duration:** 38 s

## Scene 6: Working backwards

**Narration:**
"Now work backwards. A round flower bed in Cairo has a circumference of forty-four metres. How
wide is it? We know the distance round, and we want the distance across. Circumference is pi times the diameter, so divide by pi. Forty-four divided by pi is
fourteen point zero metres. That is the diameter. Halve it for the radius, seven point zero
metres. Remember: dividing by pi gives the diameter, not the radius."

**On screen:**
1. 0.0 s: the heading "Working backwards" at (960, 120); a flower bed: a `brass` circle (560, 560)
   r = 200.
2. "forty-four metres": "C = 44 m" over the circle (560, 300).
3. "Circumference is pi times": "C = πd" (x = 1000, y = 320); "so divide by pi": "d = C ÷ π".
4. "Forty-four divided by pi": "d = 44 ÷ π"; "fourteen point zero": "= 14.0 m" is added; the
   diameter draws in `sky-deep`.
5. "Halve it": "r = 14.0 ÷ 2 = 7.0 m"; a radius draws.
6. "Remember": "C ÷ π gives the diameter" in a hairline box at (960, 860).

**Duration:** 34 s

## Scene 7: Semicircles and quarter circles

**Narration:**
"Part of a circle has straight edges too. Take a semicircle with diameter ten centimetres. The
curved arc is half of pi times ten, which is five pi. But the perimeter goes all the way round the
shape. Add the straight edge, ten centimetres. Five pi plus ten is about twenty-five point seven
centimetres. A quarter circle has two straight edges. Add both radii to its arc. For a quarter circle with radius six, that is three pi plus twelve, about twenty-one point four centimetres."

**On screen:**
1. 0.0 s: the heading "Perimeter of part of a circle" at (960, 120), "not to scale" under it; a semicircle on a diameter
   from x = 300 to 820 at y = 600, its straight edge in `line` grey; "d = 10 cm" under it.
2. "The curved arc is half": the arc turns `brass`; "arc = ½ × π × 10 = 5π" (x = 1000, y = 300).
3. "Add the straight edge": the diameter turns `sky-deep`; "+ 10" is written.
4. "Five pi plus ten": "P = 5π + 10"; "about twenty-five point seven": "≈ 25.7 cm".
5. "A quarter circle": a quarter circle at (1080, 760), r = 160, with its arc in `brass`;
   "Add both radii": both radii in `sky-deep` and "arc + 2 radii".
6. "three pi plus twelve": "r = 6: 3π + 12 ≈ 21.4 cm" at (1290, 600).

**Duration:** 39 s

## Scene 8: Summary and your turn

**Narration:**
"Let's sum up. The diameter is two radii. The circumference is pi times the diameter, or two pi
times the radius. Pi is about three point one four. Give an exact answer in terms of pi, or round
at the end. For part of a circle, add the straight edges. Your turn: a circle has radius three
point five centimetres. Find its circumference, then check it in the quiz. Pause the video and give it a go."

**On screen:**
1. 0.0 s: the heading "Summary" at (960, 140).
2. A hairline list down the left at x = 560, one line as each is said: "d = 2r", "C = πd = 2πr",
   "π ≈ 3.14", "exact: in terms of π, or round at the end", "part of a circle: arc + straight
   edges".
3. "Your turn": a `brass`-bordered card at (960, 860): "Your turn: r = 3.5 cm. Find C."
4. "check it in the quiz": a thin `brass` arc closes once (600 ms) at (1300, 860), with a dot at
   its end. The answer is not shown (22.0 cm; the same question is in the quiz, `c08-c-from-r-1dp`).

**Duration:** 32 s

## Timing check

| Scene | Seconds |
| ----- | ------- |
| 1     | 31      |
| 2     | 40      |
| 3     | 34      |
| 4     | 40      |
| 5     | 38      |
| 6     | 34      |
| 7     | 39      |
| 8     | 32      |
| Total | 288     |

Total about 4 minutes 48 seconds, inside the 4 to 5 minute target.
