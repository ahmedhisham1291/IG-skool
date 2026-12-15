# Year 8, lesson 4.2: Multiplying decimals

This folder holds the complete lesson 4.2 "Multiplying decimals" of Year 8, Unit 4 Decimals, with
the matching Year 9 work on multiplying decimals taught in the same lesson. `pack.json` is the
lesson pack: notes in seven steps with 9 worked examples, 48 questions with worked solutions, a
17-question practice quiz, a 19-question exam of other questions (30 marks, 30 minutes, 2
attempts) and 12 spare questions for the end-of-unit test. `diagrams/` holds the 5 SVG pictures the
notes use (tenths times tenths on a unit square, the grid method for 2.4 × 1.3, the three
place-value steps, bars for multiplying by more or less than 1, and the related products of
23 × 47), each with its PNG. `lab.html` is a self-contained interactive lab (a grid stage with a
draggable rectangle and four steps, Area model, Place value, Smaller or bigger and Related
products, then 6 practice challenges that report progress to the app). `video/script.md` and
`video/scenes.js` are a narrated animation in 8 scenes (planned 4 minutes 52 seconds; the voice
usually reads a little faster). Dividing by decimals is lesson 4.3.

## Coverage

Checked against the owner's Year 8 learner's book, section "Multiplying decimals" (pages 87 to 92),
and the multiplying part of the Year 9 section "Multiplying and dividing decimals" (pages 63 to 67;
its dividing part is in lesson 4.3). Ideas are in our own words; nothing is copied from the books.

- Multiply without the decimal points, then give the answer as many digits after the point as the question has in total (Y8 p. 87): video, scene 3; notes, step 2 and examples 1 to 5; quiz and exam throughout; lab, Place value.
- Multiplying a decimal by a negative number, mentally, with the sign rules (Y8 p. 88 worked example, exercise Q1 to Q3; Y9 p. 65 Q1): video, scene 4; notes, step 3 and example 2; quiz `md-q14`, `md-q15`; exam `md-e20`.
- Decimal times decimal mentally, such as tenths times hundredths (Y8 p. 88, Q5): video, scenes 2 and 3; notes, step 1 and example 1; quiz `md-q01`, `md-q02`, `md-q08`, `md-q13`; exam `md-e01`, `md-e08`; lab.
- Written method (column multiplication) for harder products, and dropping an end zero only after the point is placed (Y8 p. 88): video, scenes 3 and 5; notes, steps 2 and 4, example 3; quiz `md-q16`; exam `md-e22`, `md-e23`.
- Check with an estimate, rounding each number to one significant figure (Y8 pp. 88 and 91; Y9 p. 67 Q14): video, scene 5; notes, step 5 and examples 3, 4 and 8; quiz `md-q06`, `md-q16`; exam `md-e04`; lab challenge 3.
- Order the answers of several products by size, with negative answers (Y8 p. 89 Q3): notes, example 7; exam `md-e21`.
- Explain with place value why 0.4 × 0.3 is 0.12 and not 1.2, with the pattern from a whole-number fact (Y8 pp. 89 and 90, Q4 and Q5; Y9 p. 65 Q2): video, scene 2; notes, step 1; quiz `md-q12`; lab, Area model.
- Different calculations with the same answer (equivalent calculations) (Y8 p. 90 Q6; Y9 p. 65 Q3): video, scene 6; notes, step 7 and example 6; quiz `md-q17`.
- Related products from one known whole-number product, and a general method (Y8 pp. 90 and 91, Q7 and Q8; Y9 p. 67 Q12 and Q13): video, scene 6; notes, step 7 and example 5; quiz `md-q05`, `md-q10`; exam `md-e05`, `md-e12`, `md-e16`; lab, Related products and challenges 5 and 6.
- The grid method and choosing a method (Y8 p. 91 Q9; Y9 p. 67 Q14): notes, step 4 (grid diagram); lab, Area model.
- Find a mistake with an estimate (Y8 p. 92 Q11; Y9 p. 67 Q14): video, scene 5 (Ziad's 444 pounds); notes, example 8; exam `md-e19`.
- Multiplying in context and with a formula (Y8 p. 92 Q12 and Q13): video, scene 5; notes, example 4; exam `md-e11`, `md-e23`.
- Multiplying a positive number by a number between 0 and 1 makes it smaller, by 1 leaves it, by more than 1 makes it bigger; comparing without working out; with a negative number it goes the other way (Y9 pp. 65 and 66, Q7 and Q8): video, scene 7; notes, step 6; quiz `md-q09`; exam `md-e07`, `md-e18`; lab, Smaller or bigger and challenge 4.
- Products of three numbers with negatives (Y9 p. 66 Q11): notes, step 3 and example 9; exam `md-e24`.
- Missing numbers in a product (Y8 p. 90 Q5 and Q6): exam `md-e17`.
- Key words (estimation, mentally, place value, written method; Y9: equivalent calculation): notes, key words.

The lab practises the area model, place value, bigger or smaller and related products; negative
numbers are practised in the notes, quiz and exam (an area cannot be negative). The section fits
one lesson: the video teaches the core and the notes carry the rest.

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
