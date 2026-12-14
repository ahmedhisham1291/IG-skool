# Generating sequences: video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.1 Generating sequences
- **Target length:** about 4 minutes 55 seconds (8 scenes, 295 seconds, about 650 words at about
  145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Generate a sequence from a first term and a term-to-term rule that adds, subtracts or
    multiplies.
  - Tell a linear sequence from a non-linear one by its differences.
  - Make a sequence from a pattern of matchsticks or dots, and find a missing term.
  - Continue square numbers, triangular numbers and sequences whose differences change.
  - Work out terms from a position-to-term rule such as term = 3n + 2.
- **Pronunciation:** none needed. The letter n is written "n" and read as the letter.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Terms sit in `surface` boxes with a 3 px `ink` border
  (radius 20). Jumps between terms are `skyDeep` arcs with arrow heads; their labels sit above the
  arc. New or missing things are `brassDeep`.
- Matchsticks are 8 px `ink` strokes with a `brassDeep` head; every stick is computed from the
  pattern and counted, so the drawing always shows the number said.
- Titles and numbers in Jost 500, words in Inter. Sentence case.
- Nothing small in the four corner zones of section 9 of the content brief.
- Motion 260 ms ease-out for moves, 300 ms for fades. Nothing loops. One brass arc at the very end
  closes over 600 ms.
- x and y below are the centre of an item in canvas pixels.

## Scene 1: Hook

**Narration:**
"At a school fair in Alexandria, Nour builds a fence from matchsticks. One square needs four
matchsticks. Two squares need seven, because they share a side. Three squares need ten. How many
matchsticks will ten squares need? You do not have to build it. A sequence can tell you. Today we
learn how sequences are made, and how to find any term."

**On screen:**
1. 0.0 s: the title "Generating sequences" at (960, 130), Jost 60 px.
2. At "One square needs": one matchstick square (side 110) centred at (600, 430), with "4" under it
   at y = 600.
3. At "Two squares need": two squares sharing a side centred at (960, 430), "7" under them.
4. At "Three squares need": three squares centred at (1380, 430), "10" under them.
5. At "How many": "10 squares: ? matchsticks" at (960, 720), Jost 48 px.
6. At "A sequence can tell": the line "4, 7, 10, …" at (960, 820) in `brassDeep`.

**Duration:** 29 seconds

## Scene 2: Term-to-term rules

**Narration:**
"A sequence is a list of numbers made by a rule. Each number is a term. Here the first term is
five. Each term is four more than the one before. So the term-to-term rule is add four. The next
terms are nine, thirteen, seventeen and twenty-one. A rule can also subtract. Fifty, forty-three,
thirty-six. The rule is subtract seven. To generate a sequence, you need just two things. The
first term, and the rule."

**On screen:**
1. 0.0 s: the heading "Term-to-term rules" at (960, 130).
2. At "the first term is": a box "5" at (520, 360) with the label "1st term" under it.
3. At "four more than": an arc from 5 to the next box with "+4" above it.
4. At "nine": boxes 9, 13, 17, 21 at x = 740, 960, 1180, 1400, each at its own number, with "+4"
   arcs.
5. At "Fifty": a second row 50, 43, 36 at y = 620, then "−7" arcs at "subtract seven".
6. At "you need just two things": "first term + rule = sequence" at (960, 820).

**Duration:** 34 seconds

## Scene 3: Multiplying and linear sequences

**Narration:**
"Rules can multiply too. Start at three and multiply by two. You get six, twelve, twenty-four and
forty-eight. Now look at the differences. In five, nine, thirteen, seventeen, the difference is
always four. A sequence with the same difference every time is called linear. Its terms go up in equal steps, like a staircase. In three, six,
twelve, twenty-four, the differences are three, then six, then twelve. They change, so this
sequence is not linear."

**On screen:**
1. 0.0 s: the heading "Multiply, and linear or not" at (960, 130).
2. At "Start at three": the row 3, 6, 12, 24, 48 at y = 330 with "×2" arcs, each term at its word.
3. At "look at the differences": the row moves away; two rows appear: 5, 9, 13, 17 at y = 420
   with the differences +4, +4, +4 under the gaps, and the label "linear" in `success`.
4. At "In three, six": the row 3, 6, 12, 24 at y = 680 with the differences +3, +6, +12, and the
   label "not linear" in `danger` at "not linear".

**Duration:** 34 seconds

## Scene 4: Patterns of shapes

**Narration:**
"Back to Nour's fence. Pattern one is one square of four matchsticks. Each new square shares a
side with the one before, so it needs only three more. The sequence is four, seven, ten,
thirteen, with the rule add three. For ten squares, start with the first square, then add nine
more squares of three each. Four plus nine times three is thirty-one. Dots work the same way. A
cross of five dots grows by one dot on each arm, so it adds four each time."

**On screen:**
1. 0.0 s: the heading "Patterns of shapes" at (960, 130).
2. At "Pattern one": pattern 1, a matchstick square (side 70) at y = 320; patterns 2 to 4 follow
   at "only three more", the new sticks of each pattern in `brassDeep`.
3. At "The sequence is": the counts 4, 7, 10, 13 under the patterns at y = 450, with "+3" between.
4. At "For ten squares": "4 + 9 × 3 = 31" at (960, 560), the "= 31" part at "thirty-one".
5. At "Dots work": crosses of 5, 9 and 13 dots at y = 760, x = 700, 960, 1240, each with its
   count, the new dots in `brassDeep`.

**Duration:** 39 seconds

## Scene 5: Missing terms

**Narration:**
"Sometimes a term is missing. In eight, blank, twenty, twenty-six, the difference is twenty-six
minus twenty, which is six. So the missing term is fourteen. With two missing terms, count the
jumps. From five to seventeen there are three jumps, not two. The total change is twelve. Twelve
divided by three is four, so the missing terms are nine and thirteen. Check by adding four each time: five, nine, thirteen, seventeen."

**On screen:**
1. 0.0 s: the heading "Missing terms" at (960, 130); the row 8, ?, 20, 26 at y = 300.
2. At "twenty-six minus twenty": "26 − 20 = 6" at (960, 420); the "?" becomes "14" at "fourteen".
3. At "With two missing": a number line from 4 to 18 at y = 700 with the dots 5 and 17.
4. At "three jumps": three `skyDeep` arcs from 5 to 17, drawn one after another.
5. At "Twelve divided by three": "12 ÷ 3 = 4" at (960, 540) and "+4" over each arc.
6. At "nine and thirteen": the dots 9 and 13 in `brassDeep`.

**Duration:** 32 seconds

## Scene 6: Non-linear sequences

**Narration:**
"Some sequences grow in a different way. Square numbers come from squares of dots. One, four,
nine, sixteen. Their differences are three, five, seven. Triangular numbers come from triangles of
dots. One, three, six, ten. Their differences are two, three, four. These sequences are
non-linear, because the differences change. Here is another one. Four, six, ten, sixteen,
twenty-four. The differences are two, four, six, eight. They go up by two, so the next difference
is ten, and the next term is thirty-four. When a sequence is not linear, always look at its differences first."

**On screen:**
1. 0.0 s: the heading "Non-linear sequences" at (960, 130).
2. At "Square numbers": squares of 1, 4, 9 and 16 dots at x = 600, 820, 1060, 1320, y = 330,
   with the numbers under them and +3, +5, +7 between at "three, five, seven".
3. At "Triangular numbers": triangles of 1, 3, 6 and 10 dots on the same x, y = 620, with +2,
   +3, +4 at "two, three, four".
4. At "Here is another": the dots go; the row 4, 6, 10, 16, 24 at y = 380 with the differences
   under it, then "+10" and the box "34" at "thirty-four".
5. At "They go up by two": "+2 each time" at (960, 700) in `brassDeep`.

**Duration:** 42 seconds

## Scene 7: Position-to-term rules

**Narration:**
"A term-to-term rule always needs the term before. A position-to-term rule does not. It works out
a term straight from its position, n. Take the rule three n plus two. For the first term, n is
one. Three times one plus two is five. For the second term, three times two plus two is eight.
For the tenth term, three times ten plus two is thirty-two. No list needed. The rule gives any term you want, without the terms before it. Notice that the terms
go up by three, the number in front of n."

**On screen:**
1. 0.0 s: the heading "Position-to-term rules" at (960, 130).
2. At "Take the rule": "term = 3n + 2" at (960, 260), Jost 64 px.
3. A table: "position n" row at y = 420 with 1, 2, 3, 10 and "term" row at y = 640. Each term
   appears with its working ("3 × 1 + 2 = 5") at (960, 800) when it is said.
4. At "No list needed": the term 11 for position 3 fills its place.
5. At "go up by three": "+3" arcs under 5, 8, 11.

**Duration:** 42 seconds

## Scene 8: Common mistakes and summary

**Narration:**
"Watch out for three mistakes. Three, six, twelve does not add three. It multiplies by two.
Squares in a row share sides, so three squares need ten matchsticks, not twelve. And three n means
three times n. When n is four, three n plus two is fourteen, not thirty-six. To sum up. A first
term and a rule make a sequence. The differences tell you if it is linear. A position-to-term rule gives any term from its position. Now your turn. Find the
next two terms of one, three, six, ten. Pause the video and try."

**On screen:**
1. 0.0 s: the heading "Watch out" at (960, 130).
2. Three mistake cards at y = 300, 470, 640: the wrong claim crossed out in `danger` and the right
   one in `success`, each at its words.
3. At "To sum up": the cards go; three summary lines at y = 300, 380 and 460, each at its words.
4. At "Now your turn": a card "Your turn: 1, 3, 6, 10, …, next two terms?" at (960, 620).
5. At "Pause the video": a pause sign at (960, 800) and the brass arc closes round it.

**Duration:** 43 seconds
