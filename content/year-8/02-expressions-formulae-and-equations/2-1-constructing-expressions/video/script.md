# Constructing expressions: video script

- **Lesson:** Year 8, Unit 2 Expressions, formulae and equations, lesson 2.1 Constructing expressions
- **Target length:** about 4 minutes 30 seconds (8 scenes, 260 seconds planned, about 670 words, which is about 275 seconds at 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Name the parts of an expression: term, variable, coefficient and constant.
  - Write expressions from words, using brackets when a step must come first.
  - Use the order of operations to see what an expression means.
  - Collect like terms, including terms with powers such as $x^2$ and $x^3$.
  - Build expressions with several unknowns and for the perimeter and area of shapes.
- **Pronunciation:** none needed. Single letters are spoken as letters ("four p", "two q").

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Text and lines `ink`. Maths in KaTeX, titles and
  numbers in Jost, words in Inter. Sentence case.
- Accents: coefficients `brass-deep`, variables and a second group of terms `sky-deep`, mistakes
  `danger`, a corrected answer `success`. Shapes are drawn with a 3 px `ink` line on a `tile` fill.
- Motion 260 ms ease-out for moves, 180 ms for fades. Nothing loops. One brass arc at the very end
  closes over 600 ms.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner zones.

## Scene 1: Hook

**Narration:**
"Salma sells bracelets at a stall in Khan el-Khalili. Every bracelet has the same price, but we do
not know it yet. So we call it b. Four bracelets cost four b. Add a gift bag for three pounds, and
the total is four b plus three. That is an expression. It works for any price at all. Today we
build expressions like this from words, from shapes, and from real situations."

**On screen:**
1. 0.0 s: the title "Constructing expressions" at (960, 240), Jost 72 px; four `brass` rings
   (radius 54, 6 px) at y = 440, from x = 660 to 1260.
2. "So we call it b": the label "b pounds each" under the rings at y = 540, `sky-deep`.
3. "Four bracelets cost": "4b" at (960, 660), KaTeX 96 px.
4. "Add a gift bag": "+ 3" joins it, so the line reads "4b + 3".
5. "That is an expression": a hairline box draws round "4b + 3".
6. "Today we build": three words appear at y = 810 in the middle: "words", "shapes",
   "situations", `muted`.

**Duration:** 30 s

## Scene 2: The parts of an expression

**Narration:**
"Look at three a plus five b minus two. Each part is a term, so this expression has three terms.
In the term three a, the letter a is the variable. It stands for a number we do not know. The
three in front is the coefficient. Three a means three times a. The last term has no letter. It is
called a constant. And notice the sign. The minus belongs to the term after it."

**On screen:**
1. 0.0 s: "3a + 5b − 2" at (960, 440), KaTeX 120 px, in four parts.
2. "Each part is a term": a `brass` bracket draws under each of the three terms, with "term"
   under each at y = 640.
3. "the letter a is the variable": the a turns `sky-deep`; label "variable" at (1000, 230).
4. "The three in front": the 3 turns `brass-deep`; label "coefficient" at (640, 230).
5. "Three a means": "3a = 3 × a" at (960, 740), 64 px.
6. "It is called a constant": label "constant" at (1300, 230).
7. "The minus belongs": a `danger` ring round "− 2".

**Duration:** 30 s

## Scene 3: From words to an expression

**Narration:**
"Now let us turn words into maths. Nine more than d is d plus nine. Four less than d is d minus
four. Careful here. Start with d, then take four away. Four minus d would be a different number. D
multiplied by six is six d. We write the number first, with no times sign. And d divided by eight
is written as a fraction, d over eight. Read the words one step at a time."

**On screen:**
1. 0.0 s: heading "Words into maths" at (960, 140), Jost 56 px.
2. Four rows, words at x = 360 (left), maths at x = 1180 (left), at y = 280, 420, 560 and 700.
   Each row's words appear when said; each row's maths when its answer is said.
3. "Four minus d would be": "≠ 4 − d" in `danger` to the right of row 2.
4. "with no times sign": a `brass` ring round "6d".

**Duration:** 30 s

## Scene 4: Brackets and the order of operations

**Narration:**
"Think of a number, n. Add seven, then multiply by three. The adding happens first, so it goes in
brackets. Three, open bracket, n plus seven, close bracket. Now do the steps the other way round.
Multiply n by three, then add seven. That is three n plus seven. No brackets are needed, because
multiplying comes first anyway. Test both with n equals four. With brackets, we get three times
eleven, which is thirty-three. The other gives twelve plus seven, which is nineteen. Different
answers, so the brackets matter."

**On screen:**
1. 0.0 s: "n" at (300, 260) and its first arrow.
2. "Add seven": the first machine "+ 7"; "multiply by three": the second machine "× 3" (boxes 200 × 110).
3. "open bracket": "3(n + 7)" at (1420, 260) in `brass-deep`.
4. "Multiply n by three": the second row at y = 470 with machines "× 3" then "+ 7".
5. "That is three n plus seven": "3n + 7" at (1420, 470) in `sky-deep`.
6. "Test both": "n = 4" at (960, 610); "which is thirty-three": "3(4 + 7) = 3 × 11 = 33" at y = 690;
   "which is nineteen": "3 × 4 + 7 = 12 + 7 = 19" at y = 770.

**Duration:** 36 s

## Scene 5: Collecting like terms

**Narration:**
"Now simplify seven p plus two q minus three p plus five q. Like terms have exactly the same
letters. Collect the p terms. Seven p minus three p is four p. Collect the q terms. Two q plus
five q is seven q. The answer is four p plus seven q. We cannot go further. P and q are unlike
terms, so four p plus seven q is not eleven p q."

**On screen:**
1. 0.0 s: "7p + 2q − 3p + 5q" at (960, 240), KaTeX 100 px, in four parts.
2. "Collect the p terms": a `brass` underline under "7p" and "− 3p"; "7p − 3p = 4p" at (600, 440).
3. "Collect the q terms": the q terms turn `sky-deep`; "2q + 5q = 7q" at (1320, 440).
4. "The answer is": "= 4p + 7q" at (960, 600) in a hairline box.
5. "is not eleven": "≠ 11pq" in `danger` at (960, 740) with a cross.

**Duration:** 28 s

## Scene 6: Several unknowns, perimeter and area

**Narration:**
"Real problems often have more than one unknown. Give each unknown its own letter. Here is an
L-shape. A square of side x sits on a rectangle three x long and x high. To find the perimeter,
walk round and add every side. Three x, plus x, plus two x, plus x, plus x, plus two x. Collect
the like terms. The perimeter is ten x. For the area, add the two parts. The square is x squared.
The rectangle is three x times x, which is three x squared. Together, that makes four x squared."

**On screen:**
1. 0.0 s: heading "Perimeter and area" at (960, 140).
2. "Here is an L-shape": the L-shape drawn at the left (160 px for x): corner (240, 720), a
   rectangle 480 × 160 with a square 160 × 160 on its left end, on a `tile` fill.
3. "A square of side x": side labels appear: 3x, x, 2x, x, x, 2x.
4. "walk round": the sum "3x + x + 2x + x + x + 2x" writes in at (1300, 330), 60 px.
5. "The perimeter is ten x": "= 10x" at (1300, 430), `brass-deep`, boxed.
6. "The square is x squared": "x²" inside the square; "The rectangle is three x": "3x²" inside it.
7. "which is three x squared": "x² + 3x²" at (1300, 580); "Together": "= 4x²" at (1300, 710),
   boxed.

**Duration:** 38 s

## Scene 7: Powers, and a common mistake

**Narration:**
"Let us look at powers. X times x is x squared. X times x times x is x cubed. But x plus x is two
x. That is not the same as x squared. When x is five, two x is ten, but x squared is twenty-five.
So x squared and x are unlike terms. Now simplify five x squared plus four x minus two x squared
minus x. The x squared terms give three x squared. The x terms give three x. The answer is three
x squared plus three x. A common mistake is to write six x cubed. Never add unlike terms."

**On screen:**
1. 0.0 s: heading "Powers in expressions" at (960, 140).
2. "X times x is": "x × x = x²" at (660, 300); "X times x times x": "x × x × x = x³" at (1260, 300).
3. "But x plus x": "x + x = 2x" at (960, 440); "That is not the same": "2x ≠ x²" in `danger`
   at (960, 540).
4. "When x is five": "x = 5: 2x = 10, x² = 25" at (960, 660).
5. "Now simplify": everything above fades; "5x² + 4x − 2x² − x" at (960, 260), 88 px.
6. "The x squared terms": "5x² − 2x² = 3x²" at (960, 400); "The x terms": "4x − x = 3x" at
   (960, 510).
7. "The answer is three": "= 3x² + 3x" at (960, 640) in a `success` box.
8. "A common mistake": "6x³" in `danger` at (1250, 760) with a cross.

**Duration:** 38 s

## Scene 8: Summary and your turn

**Narration:**
"Let us sum up. An expression is made of terms, and the number in front is the coefficient. Turn
words into maths one step at a time. Use brackets when adding must happen before multiplying.
Collect like terms, with the same letters and the same powers. Perimeter adds every side. Area
multiplies length by width. Now your turn. A rectangle is two x plus one long and x wide. Write
its perimeter. Pause the video and try it."

**On screen:**
1. 0.0 s: heading "Summary" at (960, 160).
2. Six hairline rows at x = 560 (left), one per sentence, at y = 270 to 720:
   "Terms; coefficient in front", "Words into maths, step by step", "Brackets: that step first",
   "Like terms: same letters, same powers", "Perimeter: add every side",
   "Area: length × width".
3. "Now your turn": the list fades; a `brass`-bordered card at (960, 540):
   "Your turn: a rectangle $(2x + 1)$ by $x$. Write its perimeter."
4. "Pause the video": a pause icon under the card at (960, 785) with the brass arc. The answer ($6x + 2$) is
   not shown.

**Duration:** 30 s

## Timing check

- Scene 1: 30 s
- Scene 2: 30 s
- Scene 3: 30 s
- Scene 4: 36 s
- Scene 5: 28 s
- Scene 6: 38 s
- Scene 7: 38 s
- Scene 8: 30 s
- Total: 260 s

Planned 260 s; the 670 narrated words take about 275 s (4 minutes 35 seconds) at 145 words a minute. The recording sets the real length.
