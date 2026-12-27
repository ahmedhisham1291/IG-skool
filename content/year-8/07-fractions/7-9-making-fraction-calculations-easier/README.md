# Year 8, lesson 7.9: Making fraction calculations easier: part 1

This folder holds lesson 7.9 part 1 of Year 8, Unit 7 Fractions: mental strategies for fraction
calculations. `pack.json` is the lesson pack: notes in nine steps with 12 worked examples, 47
questions with worked solutions, a 16-question practice quiz, an 18-question exam of other
questions (30 marks, 30 minutes and 2 attempts) and 13 spare questions for the end-of-unit test.
`diagrams/` holds the 6 SVG pictures the notes use (multiplying across, fraction bars that make a
whole, twenty squares with three quarters shaded for the distributive law, cancelling before
multiplying, an estimate on a number line, and the four questions for choosing a strategy).
`lab.html` is a self-contained interactive lab (Make wholes, Common factor, Cancel first and
Estimate, then 6 practice challenges that report progress to the app). `video/script.md` is the plan
for a narrated animation in 8 scenes (3 623 narrated characters): Marwan races his sister Reem's
calculator with mental fraction tricks. Part 2, with decimals, is the next lesson
(`7-9-making-fraction-calculations-easier-part-2`).

## Coverage

Checked against the owner's Year 8 learner's book, section "Making fraction calculations easier"
(pages 165 to 169). The matching Year 9 section ("Making calculations easier", pages 184 to 188,
decimals and fractions together) is taught in part 2: the two did not fit one video, so the lesson
was split at the break between the two books. Ideas are in our own words; nothing is copied from
the book, and no example or exercise uses the book's numbers for the same task.

- Strategies that make fraction calculations easy enough to do in your head; write down steps for harder ones (p. 165): video, all scenes; notes, getting started, step 9 and key words.
- Add and subtract when one denominator is a multiple of the other; answer in simplest form and as a mixed number (pp. 165 and 166): video, scenes 1 and 2; notes, step 1 and example 1; quiz fe-q13, exam fe-e18.
- Add and subtract any two fractions by multiplying across (pp. 165 to 167): video, scene 3; notes, step 2 and example 2; quiz fe-q14, exam fe-e19.
- Divide a whole number by a fraction: multiply by the denominator, divide by the numerator, the same as multiplying by the fraction upside down; answers that are not whole (pp. 166 to 168): video, scene 4; notes, step 3 and example 3; quiz fe-q15, exam fe-e20.
- The order of operations with brackets (pp. 166 and 168): video, scene 5; notes, step 4 and example 4; quiz fe-q16, exam fe-e21.
- Word problems: the fraction that is "the rest" (p. 167): video, scene 7; notes, step 4; exam fe-e22.
- A length from an area and a fractional width (p. 168): notes, example 3; exam fe-e23.
- Find and explain a mistake in the order of operations (p. 168): video, scene 5; exam fe-e24.
- The calculator's fraction key and changing an improper fraction to a mixed number (pp. 167 and 168): notes, step 4.
- Key word: strategies (p. 165): notes, key words.

Kept from the earlier lesson (strategies that are not in this book section but are correct and
useful): reordering and regrouping to make wholes and taking out a common factor (video, scene 6;
notes, steps 5 and 6), cancelling before multiplying and estimating to check (notes, steps 7 and 8),
and choosing a strategy for harder calculations (notes, step 9). The key word "common factor" now
starts from the meaning in lesson 1.1. Left out: the book's activity on making sequences from
answer cards, and its self-assessment questions.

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

Withdrawn in W341 with the marker in `pack.json` (docs/adr/0129): scene 6 and the lab's four teaching
tabs are outside section 7.6 (pp. 165 to 170). The lab file stays. A new recap is to be made.
