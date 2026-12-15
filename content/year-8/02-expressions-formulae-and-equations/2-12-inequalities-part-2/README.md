# Year 8, unit 2: Inequalities: part 2

This folder holds the lesson "Inequalities: part 2" of Year 8, Unit 2 Expressions, formulae and
equations: solving inequalities (the Year 9 part of the topic, which the owner's Year 8 classes
also study). It comes right after "Inequalities: part 1" (`../2-12-inequalities`), which teaches the
signs, number lines, intervals and integer values; the topic was split in two on 15 Dec 2026
because both parts do not fit one video of 4 to 5 minutes. The questions on solving that were in
lesson 2.12 moved here with their refs unchanged.
`pack.json` is the lesson pack: notes (getting started, key words, the idea in six steps, 7 worked
examples, common mistakes, check yourself and summary), 39 questions with keys and worked
solutions, a 13-question practice quiz and a different 16-question exam of 30 marks, 30 minutes and
2 attempts, and 10 spare questions for the end-of-unit test. `diagrams/` holds the 3 SVG pictures
the notes use (a solution set on a number line, why a negative number reverses the sign, and the
steps of a two-sided inequality), each with its PNG. `lab.html` is a self-contained interactive lab
(Solve, where the student changes the numbers and the sign and sees each step and the solution set;
Reverse; then 6 practice challenges that report progress to the app). `video/script.md` is the plan
for a narrated animation in 8 scenes, about 4 minutes 11 seconds with the recording, in the "lively lessons" style: Eyad has
2000 MB of phone data, must keep at least 500 MB for maps, and wants to watch 120 MB football
clips.

Typed answers that are inequalities are marked by the exact-answer engine against every accepted
spelling (`<=`, `≤`, `\le`, `\leq`, `=<`, `⩽`, both directions such as `x > 4` and `4 < x`, and both
minus signs); `answer-checks.json` proves the usual forms.

## Coverage

Checked against the owner's Year 9 learner's book, section 4.3 "Inequalities" (pages 97 to 101).
The Year 8 section 2.6 (pages 57 to 63) is covered by part 1. Ideas are in our own words; nothing
is copied from the book.

- Solve an inequality the same way as an equation, by doing the same to both sides (p. 97): video scene 2; notes step 1, example 1; quiz `iq04`, `iq05`, `iq06`, `iq15`; exam `ie04`, `ie05`, `ie07`; spare `is02`; lab step 1.
- Key word solution set: the solution of an inequality is a range of values, not one value (p. 97): video scene 2; notes key words and step 1; quiz `iq26`; exam `ie36`.
- Show a solution set on a number line, open circle for a value not included and closed for one included, also at a non-integer end (p. 97, exercises 2 and 5): video scenes 2, 3 and 5; notes step 1 and its diagram, example 1; exam `ie36`; lab steps 1 and practice.
- Write the inequality that a number line of a solution set shows; integer values of a solution set (exercises 1 and 3): part 1 teaches these; here notes example 5; quiz `iq08`; exam `ie08`, `ie12`; spare `is04`.
- Brackets: multiply out first, or divide first (exercises 4d and 9a, d): video scene 6; notes step 2, example 2, check yourself 2; quiz `iq25`; exam `ie37`, `ie15`; spare `is14`.
- The unknown on both sides (exercises 9b, c and 12e, f): video scene 3; notes step 2; quiz `iq12`; exam `ie11`, `ie15`; spares `is06`, `is13`, `is16`.
- Check a solution set by substituting the end value, a value inside and a value outside (exercises 6, 7b, 8b and 9): video scenes 3, 4 and 6; notes step 3, example 2; quiz `iq26`; spare `is14`.
- Find the mistake in someone's solution, caught by a check (exercise 7): video scene 6 (Farah) and scene 4 (Eyad); notes common mistakes 1 and 3; quiz `iq14`; spare `is14`.
- Multiplying or dividing by a negative number reverses the sign, including a number on the left such as $-24 \ge -6y$ (exercise 12): video scene 4; notes step 4, examples 3 and 4; quiz `iq10`, `iq13`, `iq14`; exam `ie09`, `ie15`; spares `is06`, `is15`; lab steps 1 and 2.
- Two methods for the unknown on both sides, one of which avoids dividing by a negative number (exercise 11): notes step 4, example 3; spare `is16`.
- Two-sided inequalities: do the same to all three parts (exercise 14): video scene 5; notes step 5, example 5, check yourself 3; quiz `iq11`; exam `ie10`, `ie12`, `ie38`; spare `is03`; lab practice 3.
- Contexts with "at least" and "not more than", perimeters, and the largest possible lengths (worked example, exercises 10 and 13): video scenes 1 and 7; notes step 6, examples 6 and 7; quiz `iq27`; exam `ie13`, `ie14`, `ie17`; spares `is05`, `is12`, `is13`.
- A value that must fit two inequalities: exam `ie16` (joining is taught in part 1).

The video (3 775 spoken characters) carries the core: solving like an equation, the solution set,
the unknown on both sides, checking, reversing the sign, two-sided inequalities, brackets and a
context. The notes, questions and spares carry the rest.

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
