# Year 8, lesson 2.1: Constructing expressions

This folder holds the complete lesson 2.1 "Constructing expressions" of Year 8, Unit 2
Expressions, formulae and equations. `pack.json` is the lesson pack: notes (getting started, key
words, the idea in nine steps, 9 worked examples, common mistakes, check yourself and summary),
51 questions with keys and worked solutions, a 19-question practice quiz and a different
18-question exam of 30 marks, 30 minutes and 2 attempts, and 14 spare questions for the
end-of-unit test. `diagrams/` holds the 5 SVG pictures the notes use (the parts of an expression,
two number machines for brackets, collecting like terms, the perimeter and area of an L-shape, and
a square and a cube for $x^2$ and $x^3$), each with its PNG. `lab.html` is a self-contained
interactive lab (four steps, Rectangle, Brackets, L-shape and Powers, on a drawing grid with a
handle to drag, then 6 practice challenges that report progress to the app). `video/script.md` is
the plan for a narrated animation in 8 scenes, about 4 minutes 40 seconds, in the "lively lessons"
style: a "think of a number" trick on the school-trip bus that always ends in five, explained with
algebra in scene 7.

## Coverage

Checked against the owner's Year 8 learner's book, section 2.1 "Constructing expressions"
(pages 30 to 35), and the Year 9 learner's book, section 2.2 "Constructing expressions" (pages 27
to 33), which the owner's Year 8 classes also study. Ideas are in our own words; nothing is copied
from the books.

Year 8 section (pp. 30 to 35):

- A letter for an unknown number; key words unknown, variable, term, coefficient, constant, expression (p. 30): video scene 2; notes key words and step 1; quiz `q05`.
- $n + 5$ is the same as $5 + n$; $3 \times n$ is written $3n$; $n \times n$ is $n^2$ (pp. 30 and 31): notes step 1; video scenes 2 and 5.
- Linear expression: the letter only multiplied by a number; $n^2$ is not linear (p. 31): video scene 5; notes key words, step 9, check yourself 3; quiz `q15`; exam `e20`.
- Words to an expression with the order of operations, brackets when a step comes first (p. 31, worked example): video scene 3; notes steps 2 and 3, examples 1 and 2; quiz `q01` to `q04`, `q09`; exam `e01`, `e02`, `e09`.
- An expression is not equal to anything, so it cannot be solved (p. 31, exercise 1): video scene 2; notes key words and step 1.
- Choose the expression for a situation, then find its value for a given number (p. 31, exercise 2; p. 32, exercise 3): video scenes 1 and 3; notes example 2; quiz `q10`; exam `e10`, `e11`.
- Match descriptions to expressions, and describe an expression in words (p. 32, exercise 4; p. 34, exercise 10b): notes step 2 and example 3; quiz `q09`, `q16`.
- Halve then add, against add then halve; divide by 3 then multiply by 2 (p. 32, exercise 5; p. 33, exercise 7): video scene 4; notes step 4 and example 3.
- Equivalent expressions, including forms such as $\frac{3x}{4}$ and $\frac{3}{4}x$ (p. 33, exercise 8): video scene 4; notes key words, step 5, example 4; quiz `q17`; exam `e22`.
- Fractions of a number: "one third of $x$ add 4", find the mistake (p. 33, exercise 9; p. 34, exercise 10a): video scenes 4 and 8; notes step 4, example 3; quiz `q14`; exam `e19`.
- Perimeter and area of rectangles with fraction sides (p. 34, exercise 11): notes step 8; spare `s08`.
- Perimeter of a triangle from a description of its sides (p. 35, exercise 12): notes example 9; exam `e15` (same kind of reasoning with ages).
- Total cost with several letters, also with fractions of a kilogram (p. 35, exercises 13 and 14): video scene 6; notes step 7, example 6; quiz `q13`; exam `e17`.
- Add a fraction of a number, then multiply the sum (p. 35, exercise 15): notes step 4 (the fraction line as a bracket) and example 3.

Year 9 section (pp. 27 to 33):

- Expressions "in terms of" several letters; total, difference, $2(a + c)$ or $2a + 2c$ (p. 27): video scene 6; notes key words and step 7.
- Square, square root, cube, cube root, divide a number by the letter, subtract the letter from a number (p. 28, worked example; p. 29, exercises 1 and 2): video scene 5; notes step 2 and step 3 ($(3n)^2$), example 8; quiz `q18`; exam `e05`, `e21`.
- Perimeter and area of a rectangle with expression sides, in simplest form, multiplying out a bracket (pp. 28 to 30, exercises 3 and 5): video scene 6; notes step 8, example 7; quiz `q11`, `q19`; exam `e08`, `e12`, `e23`.
- Check an expression by putting in a value (p. 30, exercise 4): video scene 6; notes steps 5 and 8, examples 7 and 9.
- Show that two totals are equal by simplifying each (p. 31, exercise 6): notes step 6 and example 6.
- Sides given as expressions in two letters, a value that gives a negative length is not a valid measurement (p. 32, exercises 7 and 8): notes step 8, example 9; exam `e24`.
- A square of area $x$ has perimeter $4\sqrt{x}$; a cube of volume $y$ has edge $\sqrt[3]{y}$ (p. 33, exercises 10 and 11): notes step 9, example 8; spare `s07`.

Beyond the books' sections (kept from the earlier lesson): collecting like terms (a Year 7 skill
that the perimeter work needs), the L-shape, and the cube's surface area (spare `e18`).

The two sections fit in one lesson: the video (3 400 spoken characters) teaches the core of both
years, and the notes, questions and spares carry the rest, so the lesson is not split.

The lab practises perimeter, area, brackets and powers with letters (the drawing part of the
section). It does not yet practise fractions of a number, equivalent or linear expressions; the
notes and questions do.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams, the lab and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the
  owner's ElevenLabs plan.
