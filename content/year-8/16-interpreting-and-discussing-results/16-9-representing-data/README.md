# Year 8, lesson 16.9: Representing data

Withdrawn on 27 December 2026 (docs/adr/0129): Learner 8, section 16.5, pages 376-380: the video and lab also teach misleading graphs, which this book does not have (Learner 9, section 6.2, pages 133-136). To be remade from the ten new lessons. Nothing is deleted: the video, the lab and the questions stay here.

## Now

This folder is now a recap item (docs/adr/0112): its video, lab, recap card and the old long notes (`notes-full.md`, for reference only). Its quiz and exam are gone and its questions went to the one-topic lessons of chapter 16 (W197, W207). Its last three, on scatter graphs (`rd13-scatter-point`, `rd14-negative-correlation`, `rd45-choose-scatter`), went to Learner 9 chapter 15 in W207, so it holds no questions. The text below describes the lesson as it was first written.

This folder holds the complete lesson 16.9 "Representing data" of Year 8, Unit 16 Interpreting and
discussing results. `pack.json` is the lesson pack: notes (getting started, key words, the idea in
eight steps, 8 worked examples, common mistakes, check yourself and summary), 46 questions with
worked solutions, a 16-question practice quiz and a different 22-question exam of 30 marks,
30 minutes and 2 attempts, and 8 spare questions for the end-of-unit test. `diagrams/` holds the
7 SVG pictures the notes use (the three kinds of data, the same data as a bar chart and a pie
chart, a dual and a compound bar chart, a time series graph, a scatter graph, an axis that does
not start at zero, and a picture scaled in two directions), each with its PNG. `lab.html` is a
self-contained interactive lab (four steps, Bar or pie, Two sets, Choose and Misleading, then 6
guided practice challenges that report progress to the app). `video/script.md` is the plan for a
narrated animation in 8 scenes (about 3 800 narrated characters, 4 to 5 minutes) in the "lively
lessons" style: Bilal and his cousin Hagar make a poster for the school open day, and Bilal wants a
pie chart for everything.

## Coverage

Checked against the owner's Year 8 learner's book, section "Representing data" (pages 376 to
379, with time series graphs from page 361), and the Year 9 learner's book, section "Representing
data" (pages 342 to 347). Ideas are in our own words; nothing is copied from the books.

- Choosing a representation and justifying the choice (Y8 pp. 376-378, Y9 p. 342): notes, steps 2 and 7, examples 1 to 3, 6 and 8; video, scenes 2 and 8; quiz `rd03`, `rd04`, `rd06`, `rd07`, `rd11`, `rd16`; exam `rd22`, `rd24`, `rd27`, `rd33`, `rd35`, `rd42`, `rd45`.
- The questions to ask: discrete or continuous, individual or grouped, which charts suit, which is best (Y9 p. 342): notes, steps 1 and 2; video, scene 2; quiz `rd01`, `rd02`; exam `rd20`, `rd21`.
- Venn and Carroll diagrams for sorting (Y8 p. 376, Y9 p. 342): key words; notes, step 2; video, scene 6.
- Bar charts, dual bar charts and compound bar charts (Y8 p. 376): key words; notes, steps 3 and 4; video, scene 3; quiz `rd06`, `rd16`; exam `rd24`, `rd33`.
- Compound bar chart or pie chart: individual and total amounts against proportions (Y8 p. 379): notes, step 4; quiz `rd16`; spare `rd54`.
- Pie charts for proportions of a whole, angles (Y8 p. 377): notes, step 3, example 2; video, scene 3; quiz `rd05`, `rd10`; exam `rd23`, `rd26`, `rd32`, `rd44`.
- Frequency diagrams for continuous data, and frequency polygons to compare two grouped sets (Y8 p. 376, Y9 p. 342): key words; notes, steps 1 and 2, example 1; quiz `rd07`.
- Time series graphs for change over time, the book's term (Y8 pp. 361 and 376): key words; notes, step 5; video, scene 4; quiz `rd03`; exam `rd22`, `rd35`.
- Scatter graphs: when to use one, how to draw and read it, positive, negative and no correlation (Y8 p. 377, Y9 pp. 342 and 346): key words; notes, step 5b, example 8; video, scene 5; quiz `rd13`, `rd14`; exam `rd45`.
- Infographics (Y8 p. 377, Y9 p. 342): key words; notes, step 2; video, scene 6.
- Stem-and-leaf diagrams that keep every value, always with a key; drawing one from raw data and finding the mode, median and range (Y8 pp. 377 and 379): key words; notes, examples 6 and 7, common mistakes; video, scene 6; quiz `rd11`, `rd15`; exam `rd27`, `rd42`, `rd46`.
- Two-way tables as a way to record two features at once (Y9 p. 342): notes, step 2.
- Drawing a chart for a data set and making a comment on what it shows (Y8 pp. 378-379, exercise): notes, examples 4, 7 and 8; video, scenes 3 to 5.
- Honest charts: a bar chart's axis starts at zero; a time series or scatter graph may start elsewhere with the break marked; even scales; titles, labels and units (beyond the book section, kept from the lesson): notes, steps 5, 5b and 6, example 5; video, scene 7; quiz `rd08`, `rd12`; exam `rd25`, `rd30`, `rd31`, `rd34`, `rd40`, `rd43`.

Not covered here: lines of best fit and estimating from them (Y9 p. 346, check your progress),
which belong to the scatter graph section of the Year 9 statistics unit.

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
