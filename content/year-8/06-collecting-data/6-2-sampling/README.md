# Year 8, lesson 6.2: Sampling

This folder holds the complete lesson 6.2 "Sampling" of Year 8, Unit 6 Collecting data. It teaches
the Year 8 topic first and then extends it to the Year 9 topic in the same lesson. `pack.json` is
the lesson pack: notes with 7 worked examples, 39 questions with worked solutions, a 12-question
practice quiz and a 21-question exam of other questions (30 marks, 30 minutes and 2 attempts), and
6 spare questions for the end-of-unit test. `diagrams/` holds the 5 SVG pictures the notes use
(population and sample, random numbers, sample size, a biased sample, a systematic sample).
`lab.html` is a self-contained interactive lab: a school yard of 200 students on a grid, with five
steps (choose a sample by hand, a random sample, the effect of sample size, a systematic sample
with a draggable start, and a draggable "ask only here" box that shows a biased sample), live cards
for the population, sample size, estimate and true value or step k, a words-and-formulas list, and
6 guided practice challenges that report progress to the app. `video/script.md` is the plan for a
narrated animation of about 4 minutes 48 seconds in 8 scenes. The lesson covers population and
sample, why we take samples, random samples by drawing names and with random numbers, sample size
and reliability, samples that do not represent the population, systematic sampling with a step
k = population size ÷ sample size, and choosing a method. Bias is covered only briefly here;
lesson 6.3 treats it in depth.

## Publishing

The "Publish lessons" workflow publishes this folder to the test project when a change to it is
merged (docs/CONTENT_PIPELINE.md). Do not import it by hand in the web panel or by SQL.

## Sources and licences

- All text, questions, diagrams, the lab and the video are our own work (docs/LESSON_PACK.md,
  "Original work").
- Fonts: Jost and Inter (SIL Open Font License 1.1, from `@fontsource-variable`); KaTeX and its
  fonts (MIT).
- Narration: the ElevenLabs voice "Sattar - Warm Egyptian explainer", under the owner's ElevenLabs
  plan.
