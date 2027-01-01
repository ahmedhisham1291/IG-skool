# Year 8, lesson 9.3: Using the nth term: part 2

This folder holds the lesson "Using the nth term: part 2" of Year 8, Unit 9 Sequences and
functions: non-linear sequences (the Year 9 part of the topic, which the owner's Year 8 classes
also study). It comes right after "Using the nth term: part 1" (`../9-3-using-the-nth-term`),
which teaches the nth term of linear sequences; the topic was split in two on 15 Dec 2026 because
both parts do not fit one video of 4 to 5 minutes. The questions on non-linear sequences that were
in lesson 9.3 moved here with their refs unchanged (`q11`, `q12`, `e05`, `e15`, `e16`, `s05`).
`pack.json` is the lesson pack: notes (getting started, key words, the idea in six steps, 6 worked
examples, common mistakes, check yourself and summary), 36 questions with keys and worked
solutions, an 11-question practice quiz and a different 22-question exam of 30 marks, 30 minutes
and 2 attempts, and 3 spare questions for the end-of-unit test. `diagrams/` holds the one SVG
picture the notes use (square numbers with their first and second differences, n² + 2 and 2n²),
with its PNG. `lab.src.html` is one lab over everything this video teaches: two rows of
differences, rules with squares and cubes, "is it a term?", then mixed practice. `video/script.md` is the plan for a
narrated animation in 8 scenes, about 4 minutes 20 seconds, in the "lively lessons" style: Salma
tiles a mosaic (pattern n uses n² + 8 tiles) and wants one pattern to use all 233 of her tiles,
while her brother Youssef builds every pattern tile by tile.

## Coverage

Checked against the owner's Year 9 learner's book, section 9.2 "Using the nth term" (pages 198 to
204). Its linear parts (the nth term of linear sequences, including fraction and decimal steps and
sequences that go down) and the Year 8 section 9.3 are covered by part 1. Ideas are in our own
words; nothing is copied.

- Using nth terms with squares, n² + c and n² − c, and 2n² (Y9 pp. 199 to 200): video, scene 4; notes, step 3 and example 2; quiz `q11`, `q12`; exam `e05`, `e30`, `e45`; spare `s05`.
- The key word "quadratic sequence": the highest power of n in the nth term is 2 (Y9 p. 199, key words and tip): video, scene 2; notes, key words and step 1.
- The nth term n³ and the cube numbers (Y9 p. 199): video, scene 4; notes, step 3; quiz `q23`; exam `e32`, `e44`, `e46`.
- nth terms n divided by a number, with answers as improper fractions, mixed numbers or whole numbers (Y9 pp. 199 and 202): video, scene 4; notes, step 3 and example 4; quiz `q24`; exam `e31`, `e34`, `e47`; spare `s11`.
- Matching sequences to the nth terms n, n², n³ and n divided by a number (Y9 p. 200): exam `e34`, `e46`; quiz `q12`.
- Comparing a term of one sequence with a term of another, including terms of n divided by different numbers in order of size (Y9 pp. 200 and 202): notes, step 6 and example 6; quiz `q29`; exam `e39`, `e40`.
- First differences and second differences (Y9 pp. 200 to 201, tips): video, scene 2; notes, key words, step 1 and example 1; quiz `q21`, `q22`; exam `e33`, `e48`.
- Same second differences make a quadratic sequence (Y9 p. 201): video, scene 2; notes, step 2; quiz `q25`.
- Deciding whether a sequence is linear, quadratic or neither, including doubling and halving sequences (Y9 p. 201): video, scene 5; notes, step 2; exam `e16`, `e38`; quiz `q25`.
- Finding the nth term of a quadratic sequence of the form n² + c by comparing with n² (Y9 pp. 201 to 202): video, scene 3; notes, step 4 and example 3; quiz `q26`; exam `e15`, `e37`, `e42`.
- Why an expression cannot be the nth term, by looking at the first term (Y9 p. 202): video, scene 3 (Youssef's rule); notes, step 4; quiz `q28`; exam `e42`.
- Is a number a term of n² + c or n³: listing the terms against solving an equation; n must be a positive whole number (Y9 pp. 202 to 203): video, scenes 6 and 7; notes, step 5 and example 5; quiz `q27`; exam `e35`, `e36`, `e43`, `e44`; spare `s10`.

Beyond the section, using only its methods: the first term greater than a value (`e41`).

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, the diagram and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the
  owner's ElevenLabs plan.
