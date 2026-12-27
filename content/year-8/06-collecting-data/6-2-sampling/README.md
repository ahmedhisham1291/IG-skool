# Year 8, lesson 6.2: Sampling, part 1

Withdrawn on 27 December 2026 (docs/adr/0129): The video and lab also teach a sample of every kth member, which no learner's book has (section 6.2, pages 132-135). To be remade; nothing is deleted.

This folder holds lesson 6.2 "Sampling: part 1" of Year 8, Unit 6 Collecting data. The book
sections on sampling (Year 8) and on bias (Year 9) do not fit one 4 to 5 minute video, so the topic
is split (owner's decision of 15 Dec 2026): this part teaches sampling, and "Sampling: part 2"
teaches bias. `pack.json` is the lesson pack: notes with 9 worked examples, 44 questions with
worked solutions, a 14-question practice quiz and a 24-question exam of other questions (30 marks,
30 minutes and 2 attempts), and 6 spare questions for the end-of-unit test. `diagrams/` holds the
5 SVG pictures the notes use (population and sample, random numbers, sample size, a sample that
does not represent the population, a systematic sample). `lab.html` is a self-contained
interactive lab: a school yard of 200 students with five steps (a sample by hand, a random sample,
sample size, a systematic sample with a draggable start, an "ask only here" box) and 6 guided
practice challenges. `video/script.md` is the plan for a narrated animation in 8 scenes of about
4 minutes 15 seconds in the lively style: Seif tastes one spoonful of a pot of molokhia, and his
sister Habiba samples the school for the council's trip survey.

## Coverage

Checked against the owner's Year 8 learner's book, section 6.2 "Sampling" (pages 132 to 135, with
the unit's check-your-progress on page 136). Ideas are in our own words; nothing is copied.

- Population means the people (or things) you are interested in, not everyone in a town (p. 132): key words, notes idea 1; video, scene 2; quiz (`q01`, `q13`).
- A population can be things, such as all the vehicles passing the school (p. 132): notes idea 1; video, scene 2; quiz (`q13`); check yourself 5.
- When you cannot ask the whole population you take a sample, and decide the best way to choose it (p. 132): notes ideas 2 and 7; video, scenes 2 and 3; exam (`e02`).
- Factors that may affect answers (age, gender) and a sample that takes account of them: equal numbers of men and women, age bands, several times of day (worked example, p. 133): notes idea 7 and example 8; video, scene 3; exam (`e25`).
- Advantages and disadvantages of a method, such as the first 50 customers or 10 at random every 2 hours (p. 133, exercise): notes idea 7 and example 8; video, scene 6; quiz (`q14`); exam (`e18`, `e20`).
- Several different ways of choosing a sample, tried and compared (p. 134, exercise): notes ideas 3, 6 and 7; video, scenes 4 and 5; lab; exam (`e03`, `e10`, `e12`, `e15`).
- Representative sample (p. 132 and the unit's exercise): key words, notes idea 5; video, scene 3; exam (`e14`).
- Two samples can give different results; does a sample support a conjecture; the mode (pp. 134 to 135, exercises): notes idea 8 and example 9; video, scene 7; exam (`e26`).
- Choose a sample of about 50 learners and explain the choice (p. 134, exercise; p. 136): notes idea 7; video, scene 8.

Beyond the book section (kept from the first version): census, random numbers (skip repeats and
numbers not on the list), systematic sampling with a step k and a random start, sample size and
reliability, and estimating a population count from a sample. Bias is named here and taught in
"Sampling: part 2".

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
