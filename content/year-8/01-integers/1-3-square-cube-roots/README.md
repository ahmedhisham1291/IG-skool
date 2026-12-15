# Year 8, Unit 1, lesson 1.3: Square roots and cube roots

This folder holds one complete lesson. `pack.json` is the lesson pack: notes (getting started, key words, the idea in ten steps, seven worked examples, common mistakes, check yourself, summary) and 47 original questions with worked solutions: a 15-question practice quiz, a 19-question exam (30 marks, 30 minutes, 2 attempts) and 13 questions in the bank. `diagrams/` has the 5 SVG pictures that the notes use, each with its PNG (a square of tiles, the two square roots of 25 on a number line, cubes on matching number lines, estimating a root between squares, and the nested number sets). `lab.html` is a self-contained lab with a tile square, a number line for square roots, a cube stacker, a root estimator and six guided challenges that report progress to the app. `video/script.md` is the plan for a narrated video in 8 scenes of about 4 minutes 25 seconds, in the "lively lessons" style: Nadine squares her number and gets 49, her cousin Mazen says 7, and the lesson shows why both 7 and -7 fit, why a negative number has no square root, and why cubes give one answer only.

## Coverage

Checked against the owner's Year 8 learner's book, section "Square roots and cube roots"
(pages 20 to 23). The Year 9 book has no matching section (its Unit 1 starts with irrational
numbers). Ideas are in our own words; nothing is copied from the book.

- Squares of positive and negative integers (p. 20; p. 21, Q1): notes, step 1 and example 1; video, scene 2; quiz `sq-neg-6`; exam `sq-plus-cube`, `cube-minus-square`; lab, step 1.
- Every positive integer has two square roots, one positive and one negative; the root sign means the positive one (p. 20): notes, key words and step 2; video, scene 3; quiz `sqrt-144`, `roots-of-169`; exam `sqrt-196`; lab, challenges 1 and 2.
- No negative number has a square root; an equation x² = (a negative number) has no solution (p. 20): notes, step 3; video, scene 4; quiz `no-real-root`, `mistake-sqrt-neg`; exam `solve-no-solution`; lab, challenge 3.
- Cubes of positive and negative integers; every number has only one cube root (p. 20; p. 21, Q1 and Q2): notes, step 4; video, scene 5; quiz `cube-neg-4`; exam `cbrt-neg-125`, `cbrt-343`, `cube-6`, `claim-cbrt-neg`; lab, challenge 4.
- Solve x² = a (two solutions or none) and x³ + a = 0 (one solution) (p. 20 to 21, worked example, Q3 to Q5): notes, steps 2 to 4 and example 2; video, scenes 3 to 5; quiz `solve-square`; exam `solve-cube`, `solve-no-solution`.
- Use a fact (a number that is both a square and a cube) to find roots (p. 21, Q5): notes, step 7.
- Explain results such as a square minus the square of its negative, and the cube root of a cube (p. 21, Q6): notes, step 5; exam `cube-root-of-cubes`.
- From the square of an integer, say what its cube can be (p. 21, Q7): notes, example 4; exam `square-to-cube`.
- Use prime factors to find a square root and solve x² = n (p. 21, Q8): notes, step 7; exam `root-from-primes`.
- The difference between −5² and (−5)², and between −5³ and (−5)³ (p. 21, Q9): notes, step 5 and example 1; video, scene 6; quiz `minus-7-sq`; exam `minus-cube-compare`.
- Decide whether statements about sums of squares of negative numbers are true (p. 22, Q10): quiz `true-statement-squares`.
- Equations such as x² + x = 6 with a negative solution, and their pattern (p. 22, Q11): notes, step 6 and example 5; video, scene 6; quiz `two-solutions-quadratic`.
- Check an expression pattern with negative values of x (p. 22, Q12): notes, example 6; bank `pattern-negative-x`.
- Natural numbers (the counting numbers and zero), integers and rational numbers; sort numbers into the sets and a Venn diagram (p. 20 tip; p. 23, Q13 and Q14): notes, key words, step 8 and example 7; video, scene 7; quiz `rational-not-integer`; exam `natural-zero`; lab, challenge 5.
- Key words of the section (cube root, natural numbers, rational numbers, square root): notes, key words.

Beyond the book section (kept): estimating a root between consecutive whole numbers and roots in
the order of operations (notes steps 9 and 10, quiz `between-50`, `root-of-sum`, `two-cbrt-plus`,
`cbrt-plus-sqrt`; exam `root-then-add`, `root-of-diff`, `cbrt-then-square`, `root-times-cbrt`,
`plot-fence`; the lab's estimate step and challenge 6). The book section fits in this one lesson:
the video teaches the core and the notes carry the rest.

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
