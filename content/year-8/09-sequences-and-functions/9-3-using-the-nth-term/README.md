# Year 8, lesson 9.3: Using the nth term: part 1

This folder holds the lesson "Using the nth term: part 1" of Year 8, Unit 9 Sequences and
functions: the nth term of linear sequences. Part 2 (`../9-3-using-the-nth-term-part-2`) follows
it with first and second differences and non-linear nth terms such as n² + c; the topic was split
on 15 Dec 2026 because both books' sections do not fit one video of 4 to 5 minutes, and the
questions on non-linear sequences moved to part 2 with their refs unchanged. `pack.json` is the
lesson pack (notes with 9 steps and 7 worked examples, 41 questions with worked solutions, a
15-question practice quiz and a 20-question exam of other questions, 30 marks, 30 minutes and 2
attempts, and 6 spare questions for the end-of-unit test); `diagrams/` holds the 5 SVG pictures
the notes use (position to term, the nth term from the common difference, is it a term on a
number line, a decreasing sequence and a tile pattern), each with its PNG; `lab.html` is a
self-contained interactive lab on a graph of position against term, with draggable first and
second terms (four steps, Position to term, Find the nth term, Is it a term? and Patterns, then 6
practice challenges that report progress to the app); and `video/script.md` is the plan for a
narrated animation of 8 scenes (about 4 minutes 30 seconds; lively-lesson style: Zeina's seat on
the school trip bus to Alexandria, and Fares, who writes every list out by hand).

## Coverage

Checked against the owner's Year 8 learner's book, section 9.3 "Using the nth term" (pages 210 to
216), and the linear parts of the Year 9 learner's book, section 9.2 "Using the nth term" (pages
198 and 203 to 204). The rest of the Year 9 section (differences, quadratic sequences, n², n³ and
n/k) is part 2. Ideas are in our own words; nothing is copied.

- The position-to-term rule written as an nth term expression: "position number" replaced by n, and 2 × n written 2n (Y8 p. 210): video, scene 2; notes, key words and step 1.
- Using the nth term: substitute n = 1, 2, 3 and a later position, such as the 10th term (Y8 p. 211; Y9 p. 198): video, scene 2; notes, step 2 and example 1; quiz `q01`, `q02`, `q03`; exam `e01`, `e02`; spare `s01`.
- nth terms that give negative terms, such as n − 4 (Y8 p. 212): notes, step 2; exam `e20`.
- Matching sequences to their nth terms (Y8 p. 212): quiz `q05`; exam `e04`.
- Comparing a term of one sequence with a term of another (Y8 p. 212): notes, step 8; quiz `q17`; exam `e18`; quiz `q13` (same position).
- nth terms with fractions and decimals, using them (Y8 p. 212): video, scene 4; notes, step 2; quiz `q14`; exam `e21`.
- Increasing and decreasing nth terms, sorted by the number in front of n (Y8 pp. 212 to 213): video, scene 5; notes, step 5; quiz `q08`, `q16`; exam `e07`.
- Why an expression cannot be the nth term of a sequence, by looking at the terms (Y8 p. 213): video, scenes 3 and 5 (Fares's rules); notes, step 6; exam `e17`, `e23`.
- Is a number a term: listing the terms against solving an equation; the position must be a positive whole number (Y8 pp. 213 to 214): video, scenes 6 and 7; notes, step 7 and example 3; quiz `q07`; exam `e09`, `e12`, `e14`; spares `s03`, `s04`.
- Finding the nth term with a table of position numbers, terms and the difference times n (Y8 p. 214; Y9 p. 198): video, scene 3; notes, step 3 and example 2; quiz `q04`, `q06`; exam `e03`, `e10`; spares `s02`, `s06`.
- nth terms of patterns, and a later pattern from the nth term (Y8 p. 214): notes, step 9 and example 5; quiz `q10`; exam `e08`, `e13`, `e19`; lab step 4 and challenge 6.
- Finding nth terms with fraction and decimal differences, and the first-term mistake (Y8 p. 215; Y9 pp. 203 to 204): video, scene 4; notes, step 4 and example 6; quiz `q15`; exam `e22`.
- Finding nth terms of sequences that go down: the difference times n is negative, such as −2n (Y8 pp. 215 to 216; Y9 p. 204), including fraction and decimal steps: video, scene 5; notes, step 5 and example 4; quiz `q09`; exam `e11`, `e20`; spare `s07`.

Kept from the earlier lesson, beyond the two sections: the first term above a value (exam `e14`)
and the position where two sequences have the same term (example 7, `q13`, `e18`); both use only
the methods taught here.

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
