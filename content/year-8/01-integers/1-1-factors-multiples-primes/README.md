# Year 8, lesson 1.1: Factors, multiples and primes

This folder holds the complete first lesson of Year 8, Unit 1 Integers. `pack.json` is the lesson pack (notes, 32 questions with keys and worked solutions, a 12-question practice quiz and a different 14-question exam of 30 marks, 30 minutes and 2 attempts). The notes go in this order: getting started, key words, the idea (seven steps), 5 worked examples, common mistakes, check yourself and summary. `diagrams/` has the 4 SVG pictures that the notes use, each with the PNG drawn from it: a factor tree for 252, repeated division of 540, a Venn diagram for 126 and 210, and multiples of 18 and 24 on number lines. `lab.html` is a self-contained interactive lab: a factor-tree builder with index form, a live Venn diagram for HCF and LCM, and 6 guided-practice challenges that report `lab-progress` to the app. `video/script.md` is the plan for a narrated animation in 8 scenes (the recording is about 5 minutes 17 seconds); it is the pilot of the "lively lessons" style (docs/CONTENT_AGENT_BRIEF.md). The lesson covers factors, multiples, prime factors, HCF and LCM, with reasoning built into the explain and find-the-mistake questions. Everything is original (see "Original work" in `docs/LESSON_PACK.md`).

## Coverage

Checked against the owner's Year 8 learner's book, section "Factors, multiples and primes"
(pages 11 to 15, with the unit's getting-started questions on page 9). The Year 9 book does not
continue this topic (its Unit 1 is irrational numbers, standard form and indices). Ideas are in our
own words; nothing is copied from the book.

- Every whole number bigger than 1 is a prime or a product of primes (p. 11): notes, step 3; video, scene 3.
- Factor tree: split into factor pairs, never use 1, ring the primes, stop when every branch ends in a prime (p. 11): notes, step 3 and example 1; video, scene 3; lab.
- Index and index notation for repeated prime factors (p. 11): key words, notes step 4; video, scenes 3 and 4.
- Different factor trees for one number end in the same primes (p. 12, exercise): notes, step 3; video, scene 3.
- Match a number to its product of primes, and work out a number from its primes in index form (p. 13, exercise): notes, step 6; quiz (product of primes for 126).
- Use the primes of two numbers to find the primes of their product (p. 13, exercise): notes, step 6.
- Squaring a number doubles every index of its primes (p. 14, exercise): notes, step 6 and check yourself.
- HCF from the primes: shared primes, smaller count (lower power) (p. 12): notes, step 5 and example 3; video, scenes 5 and 7; quiz and exam.
- LCM from the primes: every prime, larger count (higher power) (p. 12): notes, step 5, examples 3 and 4; video, scenes 5, 6 and 8; quiz and exam.
- Two numbers with no common prime have HCF 1 (p. 14, exercise): notes, step 6.
- HCF and LCM of two different primes (p. 14, exercise): notes, step 6 and check yourself.
- Recap from Year 7: primes below 20, factors, multiples, HCF and LCM by listing (p. 9): notes, getting started and step 1; video, scene 2.
- Key words of the section (factor tree, HCF, index, integer, LCM, prime factor): notes, key words.

Beyond the book section (kept): repeated division and the Venn diagram as a second method and a
picture for HCF and LCM, the check HCF times LCM equals the product, and choosing HCF or LCM in a
problem. The book section fits in this one lesson: the video teaches the core (definitions, factor
tree, index notation, HCF and LCM, a common mistake) and the notes carry the rest.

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
