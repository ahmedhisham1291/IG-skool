# Year 8, lesson 9.4: Representing functions

This folder holds the lesson "Representing functions" of Year 8, Unit 9 Sequences and functions,
with the Year 9 part on function machines that use powers taught in the same lesson. `pack.json`
is the lesson pack (notes with 8 steps and 9 worked examples, 50 questions with worked solutions,
an 18-question practice quiz and a 20-question exam of other questions, 30 marks, 30 minutes and 2
attempts, and 12 spare questions for the end-of-unit test); `diagrams/` holds the 7 SVG pictures
the notes use (a function machine, three more forms, a mapping diagram drawn to scale, running a
machine backwards, the inverse function and its reverse equation, finding a function from a table,
and running a square backwards), each with its PNG; `lab.html` is a self-contained interactive lab
on two number lines joined by mapping arrows (four steps, Machine, Backwards, Table and More forms,
then 6 practice challenges that report progress to the app); and `video/script.md` is the plan
for a narrated animation of 8 scenes (about 4 minutes 30 seconds; lively-lesson style: Hagar's
secret code for the start time of the school felucca trip, and her cousin Bassel, who always
undoes the steps in the wrong order). Graphs of functions are a later lesson.

## Coverage

Checked against the owner's Year 8 learner's book, section 9.4 "Representing simple functions"
(pages 216 to 222), and the Year 9 learner's book, section 9.3 "Representing functions" (pages 204
to 210). Both are taught in this one lesson: the Year 9 section runs the same machines with
squares and cubes, so its ideas fit two scenes of the video and two steps of the notes. Ideas are
in our own words; nothing is copied.

- Function, function machine, input and output (Y8 p. 216): video, scenes 1 and 2; notes, key words and step 1.
- One-step and two-step functions (Y8 p. 216): video, scene 2; notes, key words and step 1; quiz `fn17`; exam `fn21`.
- Working out outputs of one-step and two-step machines, with whole-number, fraction, decimal and negative inputs (Y8 pp. 217 to 218; Y9 p. 206): video, scene 2; notes, step 1 and example 1; quiz `fn01`, `fn02`, `fn16`; exam `fn20`, `fn22`; spares `fn50`, `fn51`.
- Table of values (Y8 p. 217; Y9 p. 205): video, scene 3; notes, step 3 and example 1; quiz `fn04`, `fn14`; exam `fn22`.
- Mapping diagram on two number lines, "maps to" (Y8 pp. 217 to 218; Y9 p. 205): video, scene 3; notes, step 3 and example 2; quiz `fn07`; exam `fn28`; lab steps 1 and 3.
- Writing a function algebraically as an equation: x for the inputs, y for the outputs, x × 2 written 2x; x + 5 = y is correct but y = … is usual (Y8 p. 217): video, scene 2; notes, step 2; quiz `fn05`, `fn06`; exam `fn23`.
- Brackets and division in the equation: (x − 3) × 8 written 8(x − 3), y = x/2 − 3 (Y8 pp. 218, 221): video, scene 7; notes, step 2 and example 4; quiz `fn09`, `fn10`; exam `fn23`, `fn25`; spares `fn26`, `fn35`; lab step 4 and challenge 2.
- Missing inputs from outputs with inverse operations, the last step first (Y8 p. 219): video, scene 4; notes, step 4 and example 3; quiz `fn03`; exam `fn21`, `fn27`, `fn33`, `fn42`; spare `fn53`; lab step 2 and challenges 1 and 4.
- The inverse function and its reverse equation x = (y − 7)/2 style; comparing one-at-a-time with the reverse equation (Y8 pp. 220 to 221): video, scene 5; notes, step 5 and examples 3 and 4; quiz `fn13`; exam `fn34`, `fn40`; spare `fn54`; lab step 2 and challenge 6.
- Matching functions to their reverse equations, including brackets and division (Y8 p. 221): notes, step 5 (three more pairs); quiz `fn13`; exam `fn40`.
- Finding a function machine and its equation from a table of values, including one-step functions with negative and decimal values (Y8 p. 222): video, scene 6; notes, step 6 and example 5; quiz `fn08`, `fn17`; exam `fn30`; spare `fn52`; lab challenge 3.
- Checking claims about a function against a table whose inputs do not go up by 1 (Y8 p. 222): notes, step 6 and example 6; quiz `fn18`; exam `fn31`.
- A function from rises in the inputs and outputs and one pair (Y8 p. 222): notes, step 6 and example 9; quiz `fn12`; exam `fn64`; spares `fn32`, `fn41`, `fn55`; lab challenge 5.
- Function machines with squares and cubes, written as equations such as y = x² + 1 (Y9 pp. 204 to 206): video, scene 7; notes, step 7 and example 7; quiz `fn11`, `fn14`; exam `fn60`.
- The order of the steps with powers: x² + 3 against (x + 3)², 3x² against (3x)² (Y9 pp. 206 to 207): video, scene 7; notes, step 7 and example 7; exam `fn61`.
- x and −x give the same output of a square; a cube keeps the sign (Y9 pp. 207, 210): video, scene 7; notes, step 7; exam `fn24`, `fn65`.
- Missing inputs with powers: two square roots, one input when the inputs are positive, one cube root (Y9 pp. 207 to 208): video, scene 7; notes, step 8 and example 8; quiz `fn15`; exam `fn24`, `fn62`; spares `fn66`, `fn67`.
- Reverse equations with ± and square or cube roots (Y9 pp. 208 to 209): notes, step 8; exam `fn63`.
- Checking that two ways of writing a function agree, by working them through (Y9 p. 209): notes, step 7 ((3x)² and 9x² are the same function, 3x² is not; the check by numbers); exam `fn61`.

Not taught as separate items: the book's activities of swapping machines with a partner (the lab's
practice stands in), and Year 9 question 11 (finding a missing multiplier in a machine with a
power), which uses only the methods above.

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
