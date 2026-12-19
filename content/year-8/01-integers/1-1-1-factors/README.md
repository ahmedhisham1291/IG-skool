# Year 8, lesson 1.1, part 1: Factors (pilot, not published)

This folder is the pilot of the "slow and detailed" style (docs/CONTENT_AGENT_BRIEF.md, "Style: slow and detailed"): the first of six one-idea lessons that would replace lesson 1.1 "Factors, multiples and primes" if the owner approves. It must not be merged before that decision; lesson 1.1 stays live and unchanged. `pack.json` holds the notes (getting started, key words, the idea in four steps with 4 diagrams, 5 worked examples going from worked for you, to do it with me, to your turn, common mistakes, check yourself, summary) and 37 questions with keys and worked solutions: a 12-question practice quiz, a different 19-question exam of 30 marks (30 minutes, 2 attempts; marks by level 9, 13 and 8) and 6 spare questions for the end-of-unit test. `diagrams/` has the 4 SVG pictures of the notes with their PNGs: testing 4 and 5 with 24 dots, the four rectangles of 24, and the factor-pair method for 24 and for 36. `video/script.md` plans a narrated animation in 8 scenes, about 7 minutes (419 seconds planned at 125 words a minute, 4 482 characters, about 2 300 credits). There is no `lab.html` yet: the lab is planned below and is built only if the style is approved.

## The one idea

A factor of a number divides it exactly, and factors come in pairs; the factor-pair method finds every factor in order. Multiples, prime numbers, prime factors, the highest common factor and the lowest common multiple each get their own lesson.

## Coverage

Checked against the owner's Year 8 learner's book. Ideas are in our own words; nothing is copied, and none of the book's numbers are used for the same task.

- Find all the factors of a number (unit 1 getting started, p. 9, a recap of the year before): notes, steps 1 to 4 and examples 2 to 5; video, scenes 2 to 7; quiz and exam.
- The meaning of factor, divides exactly and remainder (assumed by section 1.1, pp. 11 to 15, which writes numbers as products of factors): key words, notes step 1; video, scene 2.
- Factor pairs, the two numbers whose product is the number (used by the factor trees of p. 11, where every branch is a factor pair and 1 is not used): notes, step 2; video, scene 3.
- 1 and the number itself are always factors; a number that pairs with itself is counted once: notes, step 4 and common mistakes; video, scenes 5 and 6; quiz and exam.

Left for the next lessons of the split: multiples (p. 9), primes below 20 and between 20 and 30 (p. 9), prime factors, factor trees and index notation (pp. 11 to 13), HCF and LCM from prime factors (pp. 12 to 15).

## Lab plan (not built)

"Salma's tray", one self-contained `lab.html` in the shape of the other labs:

1. Guided: a number of dots (24) and a slider for the number of rows. The dots regroup; a full rectangle turns green and adds its factor pair to a factor-pair ladder; rows with pieces left over show the remainder in red.
2. Guided: the same ladder for 36, where 6 rows of 6 lands in the middle and is written once.
3. Six challenges that report `lab-progress`: is 7 a factor of 84; the partner of 6 in 54; all the factors of 28; the factors of 49; find the missing factor of 32; the number below 50 with the most factors.

## Publishing

Not to be published while it is a pilot. If approved, this folder is published by the "Publish lessons" workflow like any lesson (docs/CONTENT_PIPELINE.md), with a recording made through the connector.

## Sources and licences

- All text, questions, diagrams and the video are our own work (docs/LESSON_PACK.md, "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its fonts (MIT).
- Narration (when recorded): the ElevenLabs voice "Sattar - Warm Egyptian explainer" (model eleven_v4), under the owner's ElevenLabs plan.
