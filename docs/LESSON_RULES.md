# Lesson rules: how we make a lesson

Read this file and you can make a lesson of the same kind and quality as Level 8 chapters 15 and 16: video,
notes, quiz, lab, and the chapter's exam. It holds every rule for lessons. Where an older guide says otherwise, this file wins.

**How this file is kept.** Every new rule or note from the owner about lessons is written here the same day, in its
topic section and in the rules log at the end, by whoever receives it, in the next pull request or a small one of
its own. This file is the one source; handover files only point to it. A rule changes only on the owner's word.

## The lesson in one look

1. One lesson teaches one topic of one section of the book. The books are Level 7, Level 8 and Level 9.
2. The kid is about 12 and speaks English as a second language. The kid must understand, and enjoy it.
3. A lesson has four parts: a video, a notes card with common mistakes, a quiz, and a lab. Kids see it only when it has all four.
4. The video is an animated story of about 5 to 7 and a half minutes with three of our seventeen kids.
5. It teaches slowly, step by step: what it is, why, the long way, the short way, a mistake, exam practice, a summary.
6. The quiz shows 10 or 11 questions a try, drawn from 30 to 33, with pictures where a question needs one.
7. The lab is plain and quiet, like the recap labs: one task, one drawing, live numbers, 3 or 4 steps, then practice questions. No story.
8. The chapter has one exam: 40 marks, 45 minutes, 4 attempts, different questions on every try.
9. Every number is worked out by a program and again by hand. Nothing wrong may reach a kid.
10. One lesson is one branch and one pull request. It goes to test, then to production by itself.

## How to make one lesson

Commands are in [`tooling/lessons/README.md`](../tooling/lessons/README.md). The "coordinator" is the session that gives
you the work and speaks with the owner. If you are the only session, do its checks yourself, as a separate step, before you go on.

1. **Start.** Own worktree from the newest `origin/main`, own `pnpm install --frozen-lockfile`, branch `wNN-l8-15-4b`. Open a
   handover file outside the repository and write each step in it as you finish it: what is done, what runs, what must never run again.
2. **Read the topic**: the lesson's `idea` in the lesson map and those of the lessons before and after. Never write from the title.
3. **Make the chapter's topic table** once per chapter: topic, what it teaches, which lesson covers it, what is missing, what
   is in the wrong lesson. Send it to the coordinator. A missing topic gets a new lesson (see "Structure").
4. **Write the lesson's sheet** in your own words: what a kid will be able to do; the standard key words; our method, step by step;
   notation and units; our kinds of worked example and question from easy to hard; what this lesson does **not** teach.
5. **Write the script** from the sheet (see "Video"). Work every number in a small program. Read it against the seven teaching
   points. Send script and sheet for approval **before** the voice.
6. **Record one take** (see "Voice"). Save it and its address at once. Transcribe it once and compare every word.
7. **Build the voice files**, then the scenes. Look at stills of every scene. Then render once.
8. **While it renders**: notes, quiz with pictures, answer checks, exam questions, lab, README.
9. **Measure** the video and make the contact sheet. Send the report (see "Review and delivery"). Wait for the OK.
10. **Local checks**, push, 13 green checks, pull request.
11. **Hand over the take, merge** when the gate says go, then check test and production, and the app update for the lab.
12. Report, update the handover file, and start the next lesson. Script and voice of the next one may start while you wait.

Model of the look and method: copy the `video-rich/` folder and `lab.src.html` of the worked example (below) and replace the content.

## Correct, and our own

- "We have to give the kids the correct info. Can't teach them something wrong." Correct comes before funny, fast or pretty. The aim is elite, elegant and perfect for kids: nobody who watches, not even a maths teacher, should find a fault.
- **Our topic list decides what is taught**: topics, standard terms, notation, units, and what a quiz or exam may test (owner's
  decision, 31 Dec 2026, [ADR 0185](adr/0185-planned-from-our-topic-list.md)). Maths facts and standard methods belong to everybody.
- **How** we teach it is ours: our own examples, stories, questions, explanations and order.
- Nothing in the learner's book of the level may be missing ([ADR 0190](adr/0190-nothing-in-the-books-is-missing.md)): every goal of every section has a place. Teaching more is fine.
- Never plan or write the questions from a published book or an exam paper, and never copy one: not its sentences, data, worked examples,
  exercises, pictures or names, and not its choice of questions or their order.
- When a lesson is finished, the originality review compares it with published books ([`LESSON_PACK.md`](LESSON_PACK.md#original-work)).
  Change whatever is too close.
- A topic, method or term that is not in the lesson's topic goes out, or moves to the lesson that has it.
- Every number in script, scenes, captions, notes, quiz, exam and lab is worked again. In the video all numbers live in
  `video-rich/lib/data.js`, which stops the page if one differs from what the voice says; `check-numbers.mjs` prints them.
  Shapes must be possible too: a pyramid with base side 18 cm and face height 7 cm cannot stand.
- Anything wrong that you find is fixed, not only noted. Cost and repeated work are no reason to leave a fault.
- The owner's books are not in this public repository and never may be. They are for checking that no topic is missing, and for the review at the end.
- Content made up to #581 (31 December 2026) stays as it is. Many of its READMEs say which book pages it was checked against or planned
  from; keep those notes.

## Structure

- Content is divided by book, then chapter ("Chapter 1: Integers"), then lesson. Every kid sees all books; Year 8 kids study from
  Level 8 and Level 9. Folders of both books are in `content/year-8/` (Level 9 chapters as `101-` to `115-`), Level 7 in `content/year-7/`.
- One lesson, one topic. Never two or three. More, shorter, easier lessons. If a video would be long, split it in two lessons, each about 6 to 8 minutes at most.
- Work one chapter at a time, complete, then the next one, from the **end** of the book backwards. A video that is already
  finished may still be merged out of turn.
- **Complete lessons only**: kids see a lesson when it has a ready video, notes, a quiz and a lab ([ADR 0137](adr/0137-complete-lessons-only.md)).
  So a new lesson arrives with all four in one pull request. An unfinished one also hides the chapter's exam.
- **A new lesson** needs, besides its folder: its line in `tooling/lesson-map/books.mjs`, then `node tooling/lesson-map/build.mjs` and
  `node tooling/lesson-map/fill.mjs`, and the lesson count in `tooling/lesson-map/build.test.mjs`. Folder name: `15-3-0c-compound-prisms-and-equal-volumes`. Never rename a live folder.
- **Withdraw** a lesson that teaches the wrong thing with the `withdrawn` marker and the book page that decides it
  ([how](CONTENT_PIPELINE.md#withdraw-a-lesson), [ADR 0129](adr/0129-withdrawn-content.md)). Delete nothing. Replace its exam questions in the same pull request.
- **Recaps**: an older video over several lessons, title "Recap: ...", listed below them. It keeps its old style and its lab, and needs no quiz. One that teaches something wrong is withdrawn.

## Video

### Slow, step by step, and animated

- **Pace.** Teach slowly, one step at a time. One new line of working appears per spoken sentence, and the narrator says each step
  as it appears. Nothing is skipped or done "in the head". A kid who pauses at any frame can follow from the line above.
- "Slow" is the speed of the information, not of the voice. The voice is never slowed. Use more steps and more examples.
- A question gets its own short sentence before its answer ("How many of them? Four."), so there is a short natural pause. The long
  pause is 5 seconds, before "Ready?" in the exam practice. A final answer stays on screen for at least 2 seconds.
- **Animated.** The video is not a slideshow of finished slides. In the story, kids act and objects change. Shapes are drawn,
  cut, unfolded, moved and highlighted while the narrator speaks. Each line and label appears at its moment, in step with the voice. Earlier lines stay on screen.

Measured on the videos of chapters 15 and 16, so that you can copy the pace:

| | |
| --- | --- |
| Whole video | 306 to 452 s, 7 to 10 scenes |
| Words | 747 to 1065, that is 135 to 156 a minute with all silences |
| A new sentence | every 2 to 3 s |
| Worked example (scene 3 of the worked example) | 9 lines in 39 s, about one line every 4 s |
| One scene | mostly 30 to 70 s; the exam practice up to 109 s |
| A line or label fades in | in about 0.5 s, with no bounce |

### The teaching

The model is Math Antics: a lot of detail, clear simple pictures, a clear voice. Our voiced Multiplying decimals video set the standard. A Frequency polygons video failed: it began with the graph, and the kid did not know what it was or why it is drawn so. Our own models are Solving equations and Perimeter;
read both scripts before your first one: `content/year-8/02-expressions-formulae-and-equations/2-5-0a-solving-equations/video-rich/script.md` and
`content/year-7/15-shapes-area-and-volume/15-0-0a-perimeter/video-rich/script.md`.

1. Never open with the finished diagram, a definition or a calculation. Open with a real situation and a question a kid would ask.
2. Before the first mark is drawn, say **what** the thing is and **why** we use it, in plain words.
3. Start from what the kid already knows, name it, and change one thing at a time.
4. Give every step its reason when it is drawn: "we do this because...".
5. Do the first example the long way, slowly. Then show the shortcut, and explain it from the long way.
6. Say, show and explain a new word the first time. Never use it before that.
7. Test the script: could a 12-year-old who missed the class say after 90 seconds what this is and why we do it? If not, rewrite.

Find **one physical picture** that makes the idea obvious, and use it for the whole video: a balance that tips, blocks pushed together, a box
that opens into its net. Show the mistake through the same picture.

### Scene order, with real times

| Scene | Typical length | What happens | In "Surface area of a pyramid" |
| --- | --- | --- | --- |
| 1 Story | 30 to 45 s | Three kids, a real problem, a wrong first try or two answers. Ends: "Today we find out." | A gold pyramid for the school museum. Is the height 20 or 25? |
| 2 The idea | 45 to 70 s | What it is and why, with the one picture. Links to the last lesson | The faces fold down into a net; each gets a letter |
| 3 Worked example | 40 to 70 s | The method, line by line, with units | 900 + 4 × 375 = 2400 cm² |
| 4 to 6 More | 40 to 80 s each | "Do it with me": other kinds of question on the topic, harder step by step | A triangular base; a letter; backwards from the area |
| 7 Watch out | 32 to 50 s | One or two typical mistakes, shown in the picture and corrected | The stick inside; the base forgotten |
| 8 Exam practice | 65 to 109 s | An exam sheet with parts and marks (3 to 8 marks). "Pause the video now, and work it out." 5 s pause. "Ready?" Every part worked | Parts a, b, c: 3 + 2 + 3 marks |
| 9 Summary | 29 to 42 s | The method in 3 or 4 short lines, one memory line, then the story's end with a small joke | "What is inside?" "A stick, says Noha." |

- One story runs through the whole video and pays off at the end. No new story in each scene.
- Funny comes from the situation, dry and quick. No baby talk, no gushing praise, no silly sounds, no joke at a kid's expense.
- A video for a 12-year-old, not for an 8-year-old: friendly, never childish. At least one example is as hard as the lesson's exam questions.

### The screen

- The look is the rich animated 2D look of chapter 16. Binding details: [`RICH_VIDEO_LAYOUT.md`](RICH_VIDEO_LAYOUT.md).
- The teaching takes the whole screen. No half screen of kids who stand and do nothing.
- When the lesson has a real layout (a court, a room, a shape to measure), the layout fills the screen and we teach **on** it. When it teaches
  graphs, tables or equations, use the full-screen board (x 40 to 1880, y 24 to 944), as the stem-and-leaf video does.
- On the board, at most one small kid at a time (about 230 px high), at an edge, only while speaking, pointing or reacting. A wide story shot is for the opening.
- The picture matches the words. If the voice says padel, draw padel, never a football.
- Page 1920 × 1080, 30 frames a second. Main numbers 64 px or more, labels 32 px or more, nothing under 26 px. It must be readable at 360 px wide.
- Highlight what is being spoken about. The final answer is bigger and green. Nothing covers a label.
- Captions: the narrator's exact words, one sentence at a time in the band at the bottom (124 px, Inter 44 px); a sentence over 70 characters is split at a comma or colon.
- Navy ink, white paper, one brass accent, calm motion, Jost and Inter. No sparkles, confetti, flashing or rainbow fills.

### How a scene is made

- `video-rich/` holds `index.html`, `lib/` (shared drawing code, `data.js` with the numbers, `voice.js` made from the take), `scenes/s1-...js`,
  `captions.vtt`, `script.md`, `voice.json`, `check-numbers.mjs`. Copy the folder of the worked example, then replace data, scenes and its lesson-only drawing file (`pyr.js` there).
- A scene is `Lesson.add({ id: 's3', draw(t, S) { ... } })`: it returns the whole picture for second `t`. It holds no clock of its own.
- **Time everything by the voice**: `S.said('Thirty times thirty')` is the second at which the voice starts those words, `S.end(...)` when it ends
  them. The page stops if the voice never says the phrase. Never type a second by hand; only a small offset after a phrase.
- Lines of working are a list of `[when, text, size, colour]`, as in `scenes/s3-areas.js` (`Pyr.rows`). Each line fades in at its time and stays.
- Draw a kid with a fixed idle seed. A seed that depends on drawing order makes the frame check fail.
- Never change `tooling/rich-video/` for one lesson (its renderer, its Chrome version or the cast): every video would be rendered again.
- Take stills at the busiest moments of **every** scene and look at them: words match, no overlap, no glasses, nothing early, readable small. Then render. A render takes about 3 s per second of video on 2 cores.
- The joins: 0.8 s of silence before the first word of a scene, 2.4 s after its last word, and a short dip to navy. `build-voice.py` does this.

## Voice

- Made through the ElevenLabs connector (MCP), never through the API or the publishing workflow's `voice_api` box.
- Voice id `i9hX4qIXkXNEjyajxf8K` (its name there is "IG Skoool"), model `eleven_v4`, `generations_count` 1, no other setting: "use the voice as it is". No slowing, no stretching, no loudness change.
- **One take per video. Never repeat a generation call**: it charges again and makes duplicates, also after an error or a restart.
  1. Look at the newest flows (`creative_list_flows`) and your handover file: was it already requested?
  2. Note the usage (`account_get_usage`). Write "take requested, never again" in the handover file **before** the call.
  3. `creative_generate_speech` once with the whole text. Follow it only with `creative_get_flow_run_status`.
  4. Save `take.mp3`, the flow and generation ids, the cost and the address at once. The address lasts about a day; the file is kept.
  5. `creative_transcribe_audio` once on the take's node. Save its word times (the result's `words_download_url`) as `scribe-words.json` and run `check-words.py`. Every word must match.
- A second take is only for a fault that you can name, and only when the coordinator says so. A take costs about 2,100 to 2,950 credits and the transcription about 165. Credits are not the concern; the agents' tokens are.
- The text: short sentences, one paragraph per scene with an empty line between. Numbers and symbols in words ("eight point seven", "times", "x squared"), no digits.
  Write "Pause the video now, and work it out. Ready?" in one paragraph; the 5 seconds are added later.
- **No transliterated Arabic words** (Teta, fateer, konafa): this British voice cannot say them. Say "grandmother", "pie". If unsure about a word, use the English one. First names stay. This holds for new
  narration, captions, notes, quiz, exam and lab text. Nothing already recorded is remade for it.
- Finished video: every join silent (measured near -90 dB; it must be under -50), loudness about -20 to -21 LUFS with peaks of -1.7 to -2.6 dB. The take is not normalised; a very different value means that something is wrong.

## The cast

The same seventeen invented kids are in every video, lab and picture. All are drawn by one shared rig, `tooling/rich-video/cast/`; each kid's own file is `characters/<name>.js`.

![The seventeen kids: line-up, faces, and one panel each](lesson-rules/cast/cast.jpg)

| Kid | Age | Look that never changes | Character |
| --- | --- | --- | --- |
| Omar, boy | 12 | Dark curly hair, sky-blue football shirt 7, navy shorts | Keen, tries first |
| Yassin, boy | 13 | Tall, short straight hair, green football shirt 10 | Turns it all into football |
| Youssef, boy | 11 | The smallest, wavy brown hair, orange T-shirt | Asks "why?" |
| Eslam, boy | 13 | Buzz cut, deep brown skin, red hoodie, grey joggers | The joker, but checks |
| Mahmoud, boy | 14 | The tallest, short hair, white polo, navy trousers | Calm, estimates first |
| Ahmed, boy | 12 | Spiky hair, freckles, yellow T-shirt with a navy stripe | The fast guesser |
| Yassir, boy | 12 | Straight black fringe, purple T-shirt, jeans | Draws every problem |
| Mohamed, boy | 13 | Tall tight curls, teal hoodie, grey shorts | The organiser |
| Hussein, boy | 12 | Tall quiff, charcoal top with a brass band | Quiet, spots the pattern |
| Layla, girl | 12 | Long straight hair, pink dress, navy leggings | Plans before she starts |
| Hadeer, girl | 13 | Lavender hijab, white tunic, navy trousers | The careful checker |
| Noha, girl | 12 | High ponytail, coral T-shirt, denim skirt | The racer |
| Hana, girl | 11 | Mint hijab, mint dress with a white collar | Imagines the story |
| Rehab, girl | 13 | Burgundy hijab, cream top, long navy skirt | Bold, "let me try" |
| Aya, girl | 13 | Olive hijab, one end over the shoulder, sand tunic | The explainer |
| Talia, girl | 12 | Big curls, lime headband, lime T-shirt, jeans | Builds and measures |
| Nadeen, girl | 14 | High bun, royal-blue hoodie, grey pleated skirt | Fast mental maths |

- **No kid wears glasses.** The page stops if one does. Hadeer, Hana, Rehab and Aya wear a hijab; the other four girls do not.
- **No teacher and no adult teaching** on screen. The narrator explains and the kids help each other. No finished video of ours has a teacher character. A parent or a shopkeeper may be named in a story.
- Each kid has their own eyes, nose and mouth, and moves well (`Cast.walk`, `Cast.run`, `Cast.talk`, `Cast.blink`).
- Three kids a video: `Cast.choose(index, 3)`, where `index` is the lesson's place in `content/year-8/lesson-map.json`, counted from 0. Neighbouring lessons then share nobody. When lessons were added later, take the next
  three who are not in the lesson before or after, and write the index in `script.md`. A story may need a certain kid; say why in the README.
- **Rotate the slip.** The kid who makes the mistake changes from video to video, boys and girls. Keep a table in the handover file. Who was wrong in one video explains in a later one.
  So far, chapter 15: 15.1a Omar; 15.2b Mahmoud, Eslam; 15.2c Eslam, Mahmoud; 15.3a Ahmed, Talia; 15.3b Mohamed, Yassir; 15.3c Nadeen, Hana; 15.4a Hussein, Rehab; 15.4b Aya, Noha.
  Chapter 16: 16.1a Youssef, Eslam; 16.1b Eslam; 16.2a Mahmoud; 16.2b Noha, Aya; 16.3a Ahmed, Yassir; 16.3b Talia; 16.4a Nadeen; 16.4b Mohamed; 16.5a Omar, Hussein; 16.5c Rehab; 16.6a Eslam; 16.6b Aya.
  Eslam was once wrong in four videos running: do not let that happen to anyone.
- A mistake is normal: a shrug, "oh", then the fix. Never crying, shame, a low score as a joke, or tears. The faces `oops` and `tired` have a drop of sweat that looks like a tear; use the pose `shrug` or the face `puzzled`.
- A new character comes only when a story cannot do without one and the owner agrees. It is drawn with the same rig, shown to the owner, and added to this table and the sheets.
- Names in quiz and exam questions may be other invented Egyptian first names. Never a real person.
- **Photos of real people are never copied, committed or uploaded**, and no character is drawn from one.

### Character sheets

- The picture above and the poses below are made from the code by `node tooling/lessons/cast-sheet.mjs`. The drawings are the code: **use them from there, never redraw a kid and never keep a copy in a lesson.** Every page loads them from `/cast/`.
- `Cast.pose('point', { face: 'explaining' })` gives a pose; [`tooling/rich-video/cast/README.md`](../tooling/rich-video/cast/README.md) has the rest (talking, walking, holding, sitting).
- No new clothes or look for one video. Props may change: a card, a ball, a ruler, a book.
- In labs the same kids come as portraits in four moods only: `calm`, `happy`, `think`, `wow`.

![Every pose and face, with its name](lesson-rules/cast/poses.jpg)

## Egypt: the kids' own world

Stories happen in the life of a 12-year-old at an IG school in Egypt, told in plain English.

- **Places used so far**: the classroom, the playground, the school play's stage, the school museum, the school shop, assembly, a charity fair, open day with two campuses, the school bus, a sports club with a round fountain in its garden,
  football trials, karting, a camping trip, a beach with a sand-wall competition, a juice stand, a boat yard, a market with a balance, a pizza order, burgers delivered before a match.
- **Everyday things**: painting a ball-game circle, a carpet for the stage, wrapping a birthday present, lost pencils, the alarm clock, screen time, a second-hand phone's battery, crisps in a packet, pocket money, votes for a school trip, bags of dates and oranges.
- **Money** is Egyptian pounds, said "pounds", with sums a kid really meets, and only when the maths needs it. No currency symbol in pictures.
- **Units** are metric. Miles come only where the lesson teaches them, and that story is on a road in the UK.
- **Eid, Ramadan and the like are welcome**: stories may use the religious and seasonal words of the kids' life. An English voice says them well, so the rule on Arabic words does not catch them. Religion is still not the topic of a lesson, and nothing is taught or judged about it.
- **Avoid**: stereotypes, religion or politics as a topic (a story set in Ramadan is fine, a lesson about it is not), brands, real people, slang that dates, prices that date quickly, anything foreign to a kid here or childish (toy shops, cute animals as the joke).
- English only, simple words, sentences of at most about 20 words.

## Notes and common mistakes

- One screen, the card for the night before the exam. Fixed headings in this order: `## Remember`, `## Key points`, `## Example`, `## Watch out`.
- **Remember**: the one rule and its formula (the app shows it in a coloured box). **Key points**: 3 to 5 bullets. **Example**: one small one, up to 3 lines, with the unit. **Watch out**: one line, shown as a warning.
- 60 to 120 counted words (a formula counts as one). The content check refuses longer cards. No story, no "why", no practice, no second explanation.
- Same words, symbols and method as the video.
- **Common mistakes** is its own tab: three entries in `lesson.mistakes`, each with what is wrong, why, and what is right.

## Quiz

What chapters 15 and 16 have, and what a new lesson needs:

| | |
| --- | --- |
| Questions a try | 10, from a bank of any size ([ADR 0187](adr/0187-quiz-banks.md)) |
| Alternatives | 3 in each slot, so 30 or 33 questions in the pool. The next try shows different ones ([ADR 0115](adr/0115-fresh-questions-each-try.md)) |
| A slot | one skill: same kind, same difficulty, **same marks**, other numbers and story |
| Marks | mostly 1 and 2, a few 3: one mark per step. A choice question is 1 mark |
| Types | `numeric` (a typed number with its unit), `mcq` (4 options, each wrong one a real mistake), `exact` (such as `7x^2`) |
| Order | easy to hard; every kind of question on the lesson's sheet, including "find the mistake" and working backwards |
| Tries | no limit; the answer and a worked solution after each question |

Example, "Surface area of a pyramid", 11 slots of 3: one face; total; which height; four equal triangles; find the mistake; face height backwards; letters; and so on. 24 numeric, 6 choice, 3 exact.

- Every question has a **worked solution**: method, each line, the answer with its unit, and why the usual wrong answer is wrong. It begins with the method, never with the answer: the app makes its hint from the part before the answer (docs/adr/0173).
- Every question has a line in `answer-checks.json`: `right` lists what a kid would type (`45`, `45 cm^2`, `45cm²`), `wrong` the usual mistakes (`90`, `180`).
- **An answer is judged by its value**, in every lesson, quiz and exam. If the expected answer is 314 and the kid types `10x10x3.14`, it passes. So do `10 × 10 × 3.14`, `3.14 × 10²` and any
  expression equal to the answer, in any order or spelling. The kid does not have to finish the sum.
- The exceptions are narrow, and stated in the question's own words: in terms of π, as a fraction, simplify, write the formula. There the answer must also be in that form. Typing the question's own sum back as the answer does not pass.
- **The keyboard has every key an answer needs**, × and ÷ included. Authors: state the wanted form in the question and set its form field. Never write a question whose answer cannot be typed (the key check tests it).
  The rule in full: [ADR 0145](adr/0145-answers-judged-by-their-maths.md). Any order, spelling or unfinished sum equal to the answer passes: `r x r x pi` or `r × r × 3.14` for πr², `x = 28 ÷ 4` for 7. A rounding asked for still holds.
- **The `form` field** of a key says which form the question's words ask for; the content check asks for it. Its values:
  - `in_terms_of_pi`: any equal expression with π, never a decimal.
  - `formula`: any equal expression in the letters ("write an expression", "make y the subject").
  - `simplest`: simplified, as in the key.
  - `expanded`: multiplied out.
  - `factorised`: with the bracket.
  - `power`: index form.
  - `calculation`: the calculation itself, as in the key.
  - `fraction`: a fraction or a mixed number, no sum.
  - `decimal`: a decimal, no sum.
  - `number`: the final number, no sum.
  - `ratio`: the ratio, as in the key.
  - `standard_form`: standard form.
- **Capital letters in units count**: Mm is a megametre and is not mm; Gb is not GB. ML stays millilitres except in the lessons that teach the prefixes, and KM, Kg, CM² still pass.
- **Lessons that teach the arithmetic itself** (operations with integers, decimals and fractions, powers and roots, order of operations, percentages as calculations, rounding, standard-form calculations, solving, sharing in a ratio) require the final number: typing the sum does not pass there. A finished fraction or mixed number passes unless a decimal is asked: 73 1/2 for 73.5. Where arithmetic is only a tool (area, volume, perimeter, averages, substitution), an equal sum passes. Every pack with typed questions says in its `lesson` what it teaches: `"skill": ["arithmetic"]`, `["number_form"]`, `["units"]`, more than one, or `[]` when arithmetic is only a tool; the content check asks for it. With `arithmetic`, each question whose answer is a number, or a list of numbers, has `form` `number`; a solved inequality counts as a number, so `x > 3-7` does not pass for x > -4, and its key lists the finished spellings, `-4.0` and `(-4)` too ([ADR 0147](adr/0147-lessons-that-teach-the-arithmetic.md)).
- **The word a question counts** may follow the number: `4000 songs` for "How many songs". The key lists it in `units`; the content check asks for it ([ADR 0119](adr/0119-comparative-word-after-a-number.md)).
- **An equal amount in another unit** of the same kind passes: 45 mg for 0.045 g, 25 000 cm² for 2.5 m², 0.25 L for 250 cm³. Length, mass, area, volume with litres, time, speed and bytes (by 1024) are converted; miles, pounds, °C, percentages and money are not. A rounding asked for holds in the unit of the key. Where the question names the unit of its answer ("in metres", "how many grams"), only that unit or the bare number passes: the key says `"unit_asked": true`, and the content check asks for it. A lesson that teaches units has `"skill": ["units"]`, and its keys also say `units_strict`: `true` where the prefixes are taught, so that ML is a megalitre there, else `false` ([ADR 0148](adr/0148-equal-amounts-in-another-unit.md)).
- **The form asked for on a plain number** is enforced in the lessons that teach that form (fractions, mixed numbers, decimals, simplifying): "give your answer as a mixed number" takes 17 1/2 there, not 17.5 or 35/2. Elsewhere a right value in another form passes: 0.2 for a probability asked as a fraction. The pack says `"skill": ["number_form"]`; a numeric key that takes fractions then has `written_as`: `fraction`, `simplest_fraction`, `mixed_number` or `decimal`, one or more.
- One clear right answer, no trick, nothing that gives it away, nothing the lesson did not teach. It must be fair as shown on a phone.
- Never an "always true, sometimes true or never true" question, anywhere.

### Pictures in quiz and exam

- A question about a shape, a diagram, a compound or shaded area, a part of a circle, or a reading from a drawing, chart or graph **has a picture**. A question of words and numbers only needs none. This holds for all lessons.
- The picture is data in the pack (`figure`), never an image file, and the switch for it is on: 24 kinds, chosen in [`question-figures/GUIDE.md`](question-figures/GUIDE.md), with whole examples in [`examples.json`](question-figures/examples.json).
- Every figure has a `figure_check`; the machine works the answer out again from the picture. `by_eye` only when no machine can, with the working written in it.
- To scale, or honestly marked "Not drawn to scale" (`"scale": "sketch"`). An unknown length or angle is a letter on a sketch.
- Draw a length that is a radius on a radius, from the centre to the curve, never under a base. A length under a base means the whole base. (In chapter 7, 15 live pictures could be misread.)
- Run every sweep of the lessons (a check or a fix over many packs) on a branch that contains the latest `main`.
- The picture never shows the answer, and the stem still makes sense to a kid who hears it read.
- All alternatives of a slot have a picture, or none. Look at every figure (`figures.mjs`): labels free of lines, readable at 312 points wide.
- The pull request says: questions in total, with a picture, and why any shape question has none.

## Chapter exam

- A lesson has no exam of its own; `content/` refuses one. (An exam still inside an older pack totals 30 marks.) The chapter has one: `unit-test.json` in the chapter folder, title "Chapter 15: Distance, area and volume exam".
- **Every chapter exam is the same: 24 questions, 40 marks, 45 minutes (`2700` s), 4 attempts** (owner, 1 Jan 2027). About half of the questions are worth 1 mark, a third 2, the others 3 or 4. Nothing else passes ([`course-rules.ts`](../packages/shared/src/lesson-pack/course-rules.ts)).
- **24 slots with at least 4 alternatives each**, so all four attempts are different ([ADR 0192](adr/0192-four-attempts-and-exam-mistakes.md)). A question missed in an exam waits in Master My Mistakes, with its lesson.
- The exam draws from a bank of any size up to 240 ([ADR 0188](adr/0188-chapter-exam-banks.md), [0194](adr/0194-larger-exam-banks.md)). `tooling/chapter-exams/fill.mjs` adds the question bank of each chapter and arranges the slots: run it after the bank or a lesson changes. An old exam question is never removed or replaced.
- It tests **every** lesson of the chapter, in balance, easier questions first.
- Its questions are the spares in the lesson packs: listed in `questions` of `pack.json` but **not** in the quiz (refs like `x15-py-face-a`), about 6 a lesson. Add them, and their items in `unit-test.json`, in the lesson's pull request.
- No question from a withdrawn lesson or only from a recap. The same picture rule as the quiz.
- It opens for a kid when every lesson of the chapter is complete. Marks, correct answers and solutions show after each try ([ADR 0193](adr/0193-each-attempt-opens-its-solutions.md)).
- Build a missing exam as the last pull request of the chapter. Format: [`CONTENT_AGENT_BRIEF.md`](CONTENT_AGENT_BRIEF.md#end-of-unit-tests).

### Training exams

- "Year 8 Final Exam Training" is 26 exams over all the chapters ([ADR 0183](adr/0183-final-exam-training.md)), 40 marks, 50 minutes, 2 attempts, open without finishing a lesson. They are made from `tooling/exam-bank/`: change a template there, never the `unit-test.json`.
- Every question says which lesson `teaches` it; the kid's review links to that lesson.
- Never copy a question from an exam paper or a workbook. Write our own, from the topic of the lesson.

## Lab

The lab is the most important thing in the app: elegant, exactly the lesson's topic, and a kid wants one more go. The kid moves the maths and sees it answer at once.

- **Every lesson has its own lab**, for that lesson only. A recap has one lab over all the lessons it covers (owner's rule, 1 Jan 2027): one step for each topic of its video, then practice with all of them mixed. The recap labs made before that day stay as they are; a recap without a lab gets one in the style of the lesson labs. A new lab replaces the lesson's old one; the old one stays in Git history.
- **The model is "Area of a parallelogram" (L8-15.2a)**, in the style of the recap labs (owner's rule, 30 Dec 2026, [ADR 0156](adr/0156-plain-labs.md)). No story, no characters, no speech bubbles, no rewards to collect.
- **One task on the screen**, in one short sentence at the top. A 12-year-old must know at once what to do. Then one drawing, the live numbers, one clear button.
- **Everything the section of the book teaches** ([ADR 0190](adr/0190-nothing-in-the-books-is-missing.md)), our own sheet and questions: every skill of the section, easy to hard, with our own tasks, numbers, words and order. The practice ends with the hard and special cases (a zero, a negative, mixed units, no solution, a mistake to find).
- **Shape**: 3 or 4 steps, each with one idea the kid finds by moving something, then Practice with 6 to 10 questions.
- **The picture answers.** A usual mistake gets its own reason, in one or two short sentences, and is shown in the drawing where it can be. Hint gives the next move, never the answer.
- **On the phone**: zoom and swipe-back are off and only the X closes it. So everything must work at 360 points wide without zoom: targets of 44 points, no sideways scroll, no hidden button, a number pad in the page, nothing lost when the kid changes step, Reset asks first.

**How to build it, step by step: [`LAB_GUIDE.md`](LAB_GUIDE.md)** and the tools in `tooling/labs/make/`. Read it before you start a lab and follow it in
order: the sheet of the topic, the draft, the number test, the touch test, looking at every view, the quality bar, the release.

- **Any order is right** when a question asks for several values and does not say which goes where (owner's rule, 30 Dec 2026), in
  every lab, quiz and exam. If the order matters, the box or the question says it.
- **Labs are made by whole chapters** (owner's rule, 31 Dec 2026): all lessons of the chapter in one go, never one or two of them.
- A lab stays under 300 KB. Its texts and numbers are plain data in `Kit.data({...})`, and an answer that nobody checked fails the test.
- Waits in a touch test cost nothing (`page.waitForTimeout` passes the lab's own time at once); before you check something that comes
  after an animation or a chance delay, call `passTimeUntil` ([ADR 0149](adr/0149-lab-tests-pass-the-labs-own-time.md)).
- A plain lab has no chance in it: throws and random orders come from a fixed seed. An older lab with random orders is tested with every
  order forced, at phone and tablet size: `walk-lab.sh <name> <number of orders>`. (A test that met only some orders by luck turned main red.)
- Labs are inside the app. After the merge the app update goes to test, then to production by itself. A lab that is not in a production
  update is not on any phone.

## Words and names

- English only. Sentence case, no all-caps, no emoji. The app is IG-Skool; "IG" is fine.
- The names of the curriculum, the exam and the publisher, and syllabus codes, never appear in anything a user sees, nor anywhere under `content/`. The exact list is in `CLAUDE.md`, Product rules; `node tooling/brand-guard/check.mjs` checks it. Never say the app is official.
- The books are called Level 7, Level 8 and Level 9.

## Review and delivery

- Builders are Opus agents, reviewers are Fable agents. A stopped agent is resumed without asking the owner.
- The coordinator approves the script before the voice, and every video from its contact sheet before its pull request.
- **The report with a video**: contact sheet (jpg, 1920 px wide, two frames a row, 6 to 8 frames or more, every scene, readable numbers); path of the mp4; length; each join time and "all silent" as measured; loudness and peak; every number with its working; the three kids and who slips; credits used.
- **One lesson, one branch, one pull request**: video, notes, quiz, exam questions, lab. The body says what was made, the picture count, how to test, what a human must do. Keep it short.
- **Before every push** run `precheck.sh`: format, names, content, labs, the lab count, numbers, typecheck, keys and figures, phone bundle.
- **14 checks must be green**: checks, content-pipeline, db, functions, web-build, mobile-bundle, e2e (twice), secrets, supply-chain, code scan, CodeQL (three; they do not run while the repository is private, then it is 11, docs/adr/0180). A failed job gets one re-run at most, and only when the fault is not the pull request's (a download refused, a timing limit). Never skip, loosen or change a check. Fewer is not green: a pull request in conflict with main never starts the code scans. `gate.sh` asks for all of them by name.
- "Any video finish, merge it directly." Once approved and green, merge it yourself, in its turn. About 6 videos a day is a good pace.
- **Hand over the take right before the merge**, so its address is fresh and the row is read by your run. On the **test** project only (named `ig-skool-test`; read the project's name before you write, because production has a connector too), one row ([details](CONTENT_PIPELINE.md#rich-videos-docsadr0116)):
  `insert into public.content_narration_sources (lesson_key, url, narration_hash, edits) values ('year-8/<chapter>/<lesson>', '<take address>', '<sha256 of video-rich/voice.json>', '[]');`
  The run deletes the row after use. An address that is over: ask for the flow's status again for a new one; never make a new take for it.
- **Space the merges.** Production follows test by itself, but only for the newest commit. So the next lesson merge waits until "Publish lessons to production" has completed for a commit that contains the previous one, and no lessons run is active. `gate.sh` checks this. If the merge call answers 405 or 409: rebase, wait for the checks, merge again.
- **After the merge**, check each: the "Publish lessons" run is green and says `video=uploaded` or `replaced` and `lesson=published`; the test database has the video `ready` with the right length; the production run has completed; after the last lab of a chapter, "App update: update production" has completed for that
  commit. If it did not start: `gh workflow run app-update.yml --ref main -f action=update -f target=production -f confirm=production`.
- **Never write to the production database.** No keys, take addresses or personal data in a commit or a pull request: the repository is public.
- **Delete nothing that can be used again**: takes, sheets, mp4 files, labs, lessons. mp3 and mp4 files stay outside the repository.
- **The machine** (2 cores, little disk): one render at a time, heavy work one at a time, through the three lock files (`tooling/lessons/README.md`). The scripts take the heavy lock themselves; never wrap them in `flock`. Delete only your own scene pieces. Never link or borrow `node_modules` from another checkout. Commit often; a restart comes without warning.
- Videos and labs go into the app, not to the owner as files. Tell the owner when a chapter's structure, videos or labs are finished. **When a chapter is complete**, send the final table (lesson, video seconds, lab, quiz count with pictures, pull request, merged commit) and ask the owner to open the app and review.
- Say "works" only when a test, a run or a frame shows it. Say what only a real phone can show.

## The worked examples

| For | Copy from |
| --- | --- |
| The whole lesson | [`content/year-8/15-distance-area-and-volume/15-4-0b-surface-area-of-a-pyramid/`](../content/year-8/15-distance-area-and-volume/15-4-0b-surface-area-of-a-pyramid/): `README.md`, `pack.json` (notes, mistakes, quiz slots, pictures, spares), `answer-checks.json`, `video-rich/`, `lab.src.html`, `lab.test.mjs`; its touch test `apps/web/e2e/gold-pyramid.lesson-labs.spec.ts` |
| Data and charts (board mode) | [`content/year-8/16-interpreting-and-discussing-results/16-4-0b-pie-charts-find-the-total/`](../content/year-8/16-interpreting-and-discussing-results/16-4-0b-pie-charts-find-the-total/): video, 30 questions in 10 slots, lab "The missing total" |
| A script | `video-rich/script.md` of either; the teaching models Solving equations and Perimeter |
| Quiz pictures of charts | `16-1-0a-frequency-diagrams/pack.json`, in the chapter 16 folder |
| The chapter exam | [`content/year-8/15-distance-area-and-volume/unit-test.json`](../content/year-8/15-distance-area-and-volume/unit-test.json): 23 slots, 40 marks, 12 of 46 questions with a picture |
| A withdrawn lesson | `16-5-0b-misleading-graphs/pack.json`, in the chapter 16 folder |

Chapter 16 was finished before the picture rule: copy its video and lab, but give your shape and chart questions their pictures. Some older texts hold Arabic words or other names; do not copy those.

## Checklists

Before you send the script:

- [ ] Sheet made from our topic list; every line of it is taught, nothing else is
- [ ] What and why come before the first drawing; one picture carries the idea; one thing at a time
- [ ] No Arabic words, no digits, no unexplained word; numbers worked by a program; all are our own
- [ ] Three kids from the rotation; the slip belongs to someone new; the story is from a kid's life in Egypt

Before you send the contact sheet:

- [ ] One take, saved with its address; transcription equals the script word for word; every cut is in silence
- [ ] `check-numbers.mjs` passes; every number seen on the stills was worked again
- [ ] `voice-cues.mjs` finds no early cue, and a frame was looked at every 5 seconds or closer, not only the sheet
- [ ] Each line appears when it is said and stays; things move; nothing covers a label; picture matches words
- [ ] Full screen used; readable at 360 px; no glasses, no teacher, no tears; captions are the exact words
- [ ] Pause of 5 s before "Ready?"; all joins silent; loudness about -20 to -21 LUFS; length measured

Before you merge:

- [ ] Sheet approved
- [ ] Originality review done; nothing too close to a published book
- [ ] Notes on one screen, 3 common mistakes, same method as the video
- [ ] Quiz: 10 or 11 slots of 3, solutions, answer checks, pictures looked at, count in the pull request
- [ ] Exam still 24 questions and 40 marks, covers every lesson, spares only
- [ ] Lab walked by touch at 360 px and at tablet size, every random order forced, and looked at; generated files committed; lab count raised
- [ ] README and `script.md` written; `precheck.sh` ends without a failure; every check green on this head (`gate.sh`)
- [ ] Row handed over on test; the gate says go; handover file is current

## Rules log

Newest first. Add one line per new rule, with its date.

- 2 Jan 2027: a fault is made once: when one is found, its cause gets an automatic check, or a line in this file where no check can see it. First one: `voice-cues.mjs`, a highlight that lit up before its words
- 2 Jan 2027: the learner's books are used to check that a lesson or a video misses no topic, the workbooks to see every kind of question, and the past papers for the marks and the weight of each topic in exam practice; the words, numbers and stories stay our own (ADR 0185, 0190)
- 2 Jan 2027: a background or an object of a video may be a generated picture, with at most 20 Higgsfield credits for a lesson: ask for the price first, and choose the option that gives the better quality. The cast is always drawn from `tooling/rich-video/cast/`, and a picture never holds words or numbers
- 2 Jan 2027: agents are Opus and the reviewer is Fable; Fable reviews everything before it is merged, and the owner is told the result
- 1 Jan 2027: a topic that a lab teaches is also in the notes, the quiz and the chapter exam (owner; the banks are `book-topics.mjs`, ADR 0190, 0194)
- 1 Jan 2027: each exam attempt opens its own solutions when it is handed in (ADR 0193)
- 1 Jan 2027: a chapter exam has 4 attempts, all different, and a question missed in an exam goes to Master My Mistakes (ADR 0192)
- 1 Jan 2027: a chapter exam holds every bank question of its lessons, next to the old ones, which stay; every chapter exam has 24 questions, 40 marks, 45 minutes and 2 attempts (ADR 0188)
- 1 Jan 2027: a recap has one lab that teaches and asks everything of all the lessons it covers
- 1 Jan 2027: a lesson quiz shows 10 questions a try, its bank holds any number, and each try asks other ones; the question bank of the training exams is in the quizzes too; an old quiz question is never removed or replaced (ADR 0187)
- 1 Jan 2027: no topic of the learner's book of the level may be missing in lessons, labs, quizzes and exams, and teaching more is fine; the questions stay our own, written from our topic list (ADR 0190, adds to ADR 0185)
- 31 Dec 2026: new lessons, labs and questions are planned from our own topic list, not from a book, workbook or exam paper; what exists stays as it is (ADR 0185). This replaces the older lines below that say to follow the books
- 30 Dec 2026: every agent makes labs the same way, from `LAB_GUIDE.md`: same books, same kinds of question, same checks, same quality
- 30 Dec 2026: every lesson's lab is plain, like the recap labs: no story, one clear task, every question type of the workbook exercise with the hard cases; it replaces the old lab
- 28 Dec 2026: a lab with random orders is tested with every order forced, at phone and tablet size; a merge needs all 13 checks by name
- 28 Dec 2026: stories may use religious and seasonal words such as Eid and Ramadan; religion is still not the topic of a lesson
- 28 Dec 2026: the form asked for on a plain number is enforced in the lessons that teach that form; elsewhere a right value in another form passes (ADR 0147)
- 28 Dec 2026: an equal amount in another unit of the same kind passes, except where the question names the unit (ADR 0148)
- 28 Dec 2026: lessons that teach the arithmetic itself require the final number (ADR 0147)
- 28 Dec 2026: capital letters in units count: Mm is not mm, Gb is not GB; ML stays millilitres
- 28 Dec 2026: the accepted answer forms and the `form` field of a key are ADR 0145
- 28 Dec 2026: in a picture a radius is drawn from the centre to the curve, never under a base; a sweep of the lessons runs on the latest main
- 28 Dec 2026: an answer is judged by its value, in every quiz and exam: any expression equal to the answer passes, except where the question asks for a form; the keyboard has every key needed, × and ÷ included
- 28 Dec 2026: this file is the reference for any agent, holds all rules, and is kept current the same day
- 28 Dec 2026: the characters' names, their sheets and the Egyptian settings are part of this file
- 28 Dec 2026: teach slowly, step by step, and animated
- 28 Dec 2026: every quiz and exam question that needs a picture has one, in all lessons
- 28 Dec 2026: no transliterated Arabic words in new narration and texts; nothing old is remade for it
- 27 Dec 2026: kids see a lesson only when it has video, quiz, notes and lab
- 27 Dec 2026: one chapter at a time, complete, then the next; a finished video is merged directly; about 6 a day
- 27 Dec 2026: rotate who makes the mistake; voice credits are not the concern, tokens are; still one take
- 26 Dec 2026: the book first, never from the title; the book is the reference, our own examples are welcome
- 26 Dec 2026: say what it is and why before drawing or calculating; models are Solving equations and Perimeter
- 26 Dec 2026: the standard is elite and elegant; fix what is wrong, whatever it costs; every lesson has a lab
- 26 Dec 2026: everything on test goes to production by itself; Opus builds, Fable reviews; resume a stopped agent
- 21 Dec 2026: the teaching takes the whole screen; the picture matches the words; real layout or full-screen board
- 21 Dec 2026: keep the rich animated 2D look; work from the end of the book backwards
- 20 Dec 2026: one lesson, one topic, with its own video, notes, quiz and lab; one exam per chapter; recaps below their lessons
- 20 Dec 2026: the voice "IG Skoool" as it is, never slowed; the voiced Multiplying decimals video set the standard
- 20 Dec 2026: the cast's names; own faces; good movement; no glasses; the audience is a 12-year-old
- 20 Dec 2026: notes are a one-screen card with the formula box, a warning line and a Common mistakes tab
- 20 Dec 2026: the next try shows different questions; the lab is the most important thing
- 19 Dec 2026: Math Antics is the teaching model; slow means the information; the same characters always; no teacher character
- 19 Dec 2026: three books, seen by every kid; the answer keypad must have every key that an answer needs
- 15 Dec 2026: nothing wrong is ever taught; funny and creative with good examples; split a video that is too long
- 15 Dec 2026: the lab page has no zoom and no swipe-back, and closes by the X only
- 14 Dec 2026: narration through the connector, not the API; no "always, sometimes or never true" questions; at least 10 questions in a quiz
