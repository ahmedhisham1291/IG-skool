# Year 8, lesson 4.3: Dividing by decimals

This folder holds the complete lesson 4.3 "Dividing by decimals" of Year 8, Unit 4 Decimals, with
the matching Year 9 work on dividing decimals taught in the same lesson. `pack.json` is the lesson
pack: notes in ten steps with 10 worked examples, 51 questions with worked solutions, an
18-question practice quiz, a 20-question exam of other questions (30 marks, 30 minutes, 2
attempts) and 13 spare questions for the end-of-unit test. `diagrams/` holds the 5 SVG pictures the
notes use (jumps on a number line, equivalent divisions, digits moving in place value columns, the
size of the answer for divisors between 0 and 1, and divisions related to one known fact), each
with its PNG. `lab.html` is a self-contained interactive lab (four steps, Fit, Scale, Size and
Facts, with draggable handles on a number line and on a graph, then 6 guided practice challenges
that report progress to the app). `video/script.md` and `video/scenes.js` are a narrated animation
in 8 scenes (planned 4 minutes 38 seconds; the voice usually reads a little faster).

## Coverage

Checked against the owner's Year 8 learner's book, section "Dividing by decimals" (pages 93 to 97),
and the dividing part of the Year 9 section "Multiplying and dividing decimals" (pages 63 to 67;
its multiplying part is in lesson 4.2). Ideas are in our own words; nothing is copied from the
books.

- Write the division as a fraction and multiply the numerator and the denominator by 10 to make an equivalent calculation with a whole-number divisor (Y8 p. 93; Y9 p. 64): video, scene 2; notes, steps 2 and 3, example 1; quiz `dd01`, `dd02`, `dd04`; exam `dd14`, `dd17`, `dd39`; lab, Scale.
- Divisors with two or three decimal places: multiply by 100 or 1000 (Y9 pp. 64 and 65, Q4 to Q6): video, scene 5; notes, step 3; quiz `dd03`, `dd11`; exam `dd15`, `dd16`; lab challenge 3.
- Negative dividends and negative divisors with the sign rules (Y8 p. 93 worked example, Q1 and Q4; Y9 p. 64 worked example, Q4): video, scene 5; notes, step 5 and example 2; quiz `dd41`, `dd42`; exam `dd46`, `dd47`.
- Short division, the decimal point in line, and carrying on past a remainder with zeros (Y8 pp. 93 and 96, Q4, Q8 and Q9): video, scene 4; notes, step 4 and examples 3 to 5; quiz `dd43`; exam `dd18`, `dd23`, `dd49`.
- Do not divide by 10 at the end: the equivalent calculation has the same answer (Y8 p. 94 Q3): video, scene 3 (Adham); notes, step 2 and common mistake 1; exam `dd51`.
- Spot the calculation that does not belong / equivalent divisions (Y8 p. 94 Q2; Y9 p. 65 Q5): notes, step 2; quiz `dd01`; exam `dd17`.
- Cost per unit with a formula, and finding a length from an area (Y8 pp. 95 and 97, Q5, Q11 and Q12; Y9 p. 67 Q15): video, scene 4; notes, step 4 (cost per metre and a length from an area) and example 5; exam `dd48`, `dd27`; spare `dd35`.
- Estimate first, rounding to one significant figure, with the sign for "approximately equal to" (Y8 p. 95 Q6 and Q7; Y9 p. 67 Q14): video, scene 7; notes, step 6 and example 7; quiz `dd07`; exam `dd19`; lab challenge 6.
- Check with a reverse calculation (Y8 pp. 95 and 96, Q6 and Q10): video, scenes 3 and 8; notes, step 6 and examples 3 and 7; quiz `dd44`.
- Divisors greater than 1 with one decimal place, using the divisor's times table (Y8 p. 96, Q8 to Q11): notes, step 3 and example 4; exam `dd24`, `dd48`.
- Find and explain a mistake (Y8 p. 96 Q8 and Q9; Y9 p. 66 Q9): video, scene 3; notes, common mistakes; quiz `dd12`; exam `dd29`, `dd51`.
- Related divisions from one known product (Y8 p. 97 Q13): notes, step 9 and example 8; quiz `dd10`; exam `dd24`; lab, Facts and challenge 5.
- Round an answer to a number of decimal places by working to one more place (Y8 pp. 97 and 98, Q14): video, scene 7; notes, step 7 and example 6; quiz `dd45`; exam `dd49`.
- Dividing a positive number by a number between 0 and 1 gives a bigger answer, by more than 1 a smaller one; with a negative dividend it goes the other way; compare without working out (Y9 pp. 65 and 66, Q7 and Q8): video, scene 6; notes, step 8 and example 10; quiz `dd09`; exam `dd20`, `dd28`; lab, Size and challenge 4.
- Calculations written as fractions with products in the numerator and the denominator (Y9 pp. 64 and 66, worked example e, Q9 and Q10): notes, step 10 and example 9; exam `dd50`.
- Missing numbers in a division (Y9 p. 65 Q5): quiz `dd13`; exam `dd31`, `dd39`.
- Key words (equivalent calculation, reverse calculation, short division; estimate and ≈): notes, key words.

The section fits one lesson: the video teaches the core and the notes carry the rest.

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
