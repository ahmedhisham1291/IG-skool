# Year 8, lesson 2.12: Inequalities: part 1

This folder holds lesson 2.12 "Inequalities: part 1" of Year 8, Unit 2 Expressions, formulae and
equations: the Year 8 part of inequalities (signs, number lines, two-sided inequalities and
intervals, integer values, equivalent inequalities, joining two inequalities). Solving inequalities
(the Year 9 part) is the next lesson, "Inequalities: part 2", in `../2-12-inequalities-part-2`; the
topic was split in two on 15 Dec 2026 because both parts do not fit one video of 4 to 5 minutes.
`pack.json` is the lesson pack: notes (getting started, key words, the idea in seven steps, 8
worked examples, common mistakes, check yourself and summary), 42 questions with keys and worked
solutions, a 14-question practice quiz and a different 22-question exam of 30 marks, 30 minutes
and 2 attempts, and 6 spare questions for the end-of-unit test. `diagrams/` holds the 5 SVG
pictures the notes use (the four signs, open and closed circles, intervals, integer solutions, and
joining two inequalities), each with its PNG. `lab.html` is a self-contained interactive lab (Signs
and Integers on a number line the student drags, then 6 practice challenges that report progress
to the app). `video/script.md` is the plan for a narrated animation in 8 scenes, about 4 minutes 13
seconds with the recording, in the "lively lessons" style: Tarek is at level thirty of a phone game and sure he can
enter a tournament for "at least fifteen and less than thirty".

Typed answers that are inequalities are marked by the exact-answer engine against every accepted
spelling (`<=`, `≤`, `\le`, `\leq`, `=<`, `⩽`, both directions such as `-2 < x <= 4` and
`4 >= x > -2`, and both minus signs); `answer-checks.json` proves the usual forms.

## Coverage

Checked against the owner's Year 8 learner's book, section 2.6 "Inequalities" (pages 57 to 63).
The Year 9 section 4.3 (pages 97 to 101) is covered by part 2. Ideas are in our own words; nothing
is copied from the book. The book's own example on page 58 calls an interval with one end
included a closed interval; that is not right, and the lesson uses the correct meaning (closed:
both ends included; open: neither; one end only: neither open nor closed).

- The four signs and their words, "at least" and "at most" (p. 57): video scene 2; notes key words and step 1; quiz `iq01`, `iq07`; exam `ie01`; spare `is01`.
- An inequality stands for every number in a range, not only whole numbers (p. 57): video scene 2; notes step 1, common mistake 7; quiz `iq07`.
- Open circle for $<$ and $>$, closed circle for $\le$ and $\ge$ (p. 57, tip): video scene 3; notes step 2; quiz `iq02`; exam `ie02`, `ie22`; lab step 1.
- Two-sided inequalities and reading them from the letter (p. 58): video scene 4; notes step 3, example 1; quiz `iq09`, `iq16`.
- Key words open and closed interval (pp. 57 and 58): video scene 4; notes key words and step 3, check yourself 4; exam `ie20`; lab step 2.
- Show an inequality on a number line (p. 58, worked example; exercise 3): video scenes 3, 4 and 5; notes steps 2 and 3, example 1; lab steps 1 and 2 and practice.
- Write an inequality in words (exercise 1): notes example 1; quiz `iq16`.
- Write a statement as an inequality (exercise 2): notes step 3, example 2, check yourself 1; quiz `iq17`; exam `ie18`; spare `is07`.
- Write the inequality a number line shows (exercise 4): notes step 2; quiz `iq02`, `iq18`; exam `ie02`, `ie30`.
- Smallest integer, largest integer and the list of integers (p. 58, worked example; exercises 7 and 8): video scene 5; notes step 4, example 3; quiz `iq03`, `iq19`; exam `ie03`, `ie06`, `ie19`; lab step 2.
- Ends that are decimals or fractions, also negative decimals (exercises 12 and 13): video scene 5; notes step 4, examples 3 and 4; quiz `iq21`; exam `ie23`, `ie24`, `ie25`, `ie35`; spare `is08`.
- A method for these questions: smallest first, then largest, then the list (exercise 13): notes step 4.
- Equivalent inequalities: add, subtract, multiply or divide by a positive number on both sides; there are as many as you like (exercises 5 and 6): video scene 6; notes step 5, example 5, check yourself 3; quiz `iq20`; exam `ie21`, `ie28`, `ie34`; spare `is09`.
- Write a two-sided inequality from the other end, turning both signs; a reversed order without turned signs fits no number (exercises 9 and 10): video scene 6; notes step 6, example 6, common mistake 4; quiz `iq22`; exam `ie26`; spare `is11`.
- Join two inequalities into one, and see when two cannot be joined (exercise 11): video scene 7; notes step 7, example 7; quiz `iq23`; exam `ie27`, `ie29`, `ie32`; spare `is10`; lab practice 5.
- Find and correct the mistakes in someone's answer (exercises 7 and 12): video scene 5 (Tarek); notes example 8; quiz `iq24`; exam `ie31`, `ie34`; spare `is11`.
- Key words integer and inequality (p. 57): notes key words; video scene 5.

The video (3 790 spoken characters) carries the core: the signs, circles, two-sided inequalities
and intervals, integers with a decimal end, equivalent inequalities and joining two. The notes,
questions and spares carry the rest.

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
