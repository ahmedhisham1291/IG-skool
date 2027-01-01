# Lesson pack

A lesson pack is one JSON file that holds a lesson, its questions with their answer keys and
worked solutions, its quiz and its exam. Lessons can be written as files, checked in review, and
imported in the web panel (Questions, Lesson packs). Any lesson can be exported in the same
shape.

The schema is `lessonPackSchema` in `packages/shared/src/lesson-pack`; `parseLessonPack(text)`
reads a file and lists every problem with its place in the file. The complete example below is
read by the tests (`pack.test.ts`), so it always passes the schema.

A pack holds answer keys and solutions. Treat the file like the question bank itself: share it
only with editors.

Writing lessons? Start with docs/CONTENT_AGENT_BRIEF.md: every rule for content authors in one file.

## Shape

| Field             | Type                        | Rules                                                                                                                |
| ----------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `format`          | `"ig-skool/lesson-pack"`    | Required, exactly this text.                                                                                         |
| `version`         | `1`                         | Required. A later format gets a new number.                                                                          |
| `lesson.title`    | text                        | 1 to 160 characters.                                                                                                 |
| `lesson.summary`  | text                        | Up to 500 characters. Optional. Plain text: the apps show it as typed, so no Markdown and no `$...$`.                |
| `lesson.notes_md` | Markdown with `$...$` LaTeX | Up to 100 000 characters. Optional.                                                                                  |
| `lesson.lab_slug` | text                        | Optional. The interactive lab bundled with the apps: `y<year>-<lesson folder>`, such as `y8-1-3-square-cube-roots` (docs/adr/0034). Leave it out under `content/`: the publishing run sets it when the folder has `lab.html`. |
| `lesson.skill`    | list | Needed in a pack with typed questions. `arithmetic`: the lesson teaches the arithmetic itself, so a typed sum is not an answer. `number_form`: it teaches a way of writing numbers. `units`: it teaches changing units (docs/adr/0148). `[]`: neither. The key check then asks each key for `form` or `written_as` (docs/adr/0147). Not stored. |
| `lesson.kind`     | `"lesson"` or `"recap"`     | Optional, default `"lesson"`: a one-topic lesson. `"recap"` is an older video over several lessons, listed after the last of them (docs/adr/0112). |
| `lesson.covers`   | list of lesson keys         | A recap item only: 1 to 20 keys `year-<n>/<unit folder>/<lesson folder>` of the lessons it covers. A key not published yet is added by a later run. |
| `lesson.mistakes` | list                        | A one-topic lesson's common mistakes, 0 to 4 items `{ "wrong_md", "why_md", "right_md" }` (Markdown with `$...$`, each 1 to 2 000 characters). The app's Common mistakes tab shows them; empty hides it. |
| `lesson.withdrawn`   | `{ reason, date }`        | Optional: takes the lesson or recap item out of what kids see on every project (docs/adr/0129; docs/CONTENT_PIPELINE.md, "Withdraw a lesson"). The reason names the page that decides it. |
| `lesson.coming_soon` | `true`                    | Optional: a one-topic lesson of the map shown before it has anything in it (docs/adr/0117). It may have no questions and has no quiz or exam; remove it once the quiz has at least 3 questions. |
| `questions`       | list                        | 1 to 200 questions (below).                                                                                          |
| `quiz`            | object                      | Optional: `title` and `questions`, a list of `{ "ref", "marks"?, "slot"? }` (slots: see "Fresh questions on each try"). |
| `exam`            | object                      | Optional: `title`, `time_limit_s` (60 to 14 400) and `max_attempts` (1 to 10), each left out to use the admin's default from the settings (30 minutes and 2 attempts until changed), and `questions`. |

Unknown fields are refused everywhere, so a typing mistake is reported instead of ignored.

### Writing the texts

The phone reads a small part of Markdown: paragraphs, headings, lists (a list item may go on over
an indented line), `**bold**`, `*italic*`, `` `code` `` and maths between `$...$` (inline) or
`$$...$$` (a line of its own). It has no tables, links, quotes or nested lists: write a table as a
list, one line per row. Titles and the summary are plain text.

- A `$` closes maths only after a character that is not a space: write `$23 + 29 =$ **$52$**`,
  not `$23 + 29 = $ **$52$**`. A dollar meant as money is `\$`.
- Use `\times` and `\div`, never `*` or `x`; braces round an index of more than one character
  (`2^{10}`, `2^{-3}`); a negative number after a sign goes in brackets, `5 \times (-2)`; a number
  of five digits or more takes a thin space, `10\,000`.
- Key words read `**Word** — meaning`, and a worked example reads `**Question:**`, `**Method:**`,
  `**Answer:**`. What a person says goes in quotation marks.

`node tooling/content-check/check.mjs` (CI) renders every text of every pack with the web panel's
renderer and the phone's reader and KaTeX in strict mode, and fails on an error, on markup that
would show as typed and on the rules above that a script can see. It also checks each
`video/captions.vtt`.

### A question

| Field         | Type                              | Rules                                                                                                                                                                                                                             |
| ------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ref`         | text                              | The question's name inside this file, used by the quiz and the exam: 1 to 40 lower-case letters, digits, `-` and `_`. Unique in the file.                                                                                         |
| `type`        | `"mcq"`, `"numeric"` or `"exact"` |                                                                                                                                                                                                                                   |
| `stem_md`     | Markdown with LaTeX               | 1 to 10 000 characters.                                                                                                                                                                                                           |
| `options`     | list of `{ "id", "text_md" }`     | Multiple choice only: 2 to 8 options with unique ids. Leave out for the other types.                                                                                                                                              |
| `answer_key`  | object                            | The key of the marking engine for the type (`packages/shared/src/marking/README.md`): `{ "correct": "b" }`, `{ "value": 12.6, "sig_figs": 3 }` or `{ "accepted": ["25pi"] }`. A multiple-choice key must name one of the options. Any answer equal to the key is right; a question that asks for a form in words ("in terms of π", "as a fraction", "simplify", "write the formula") says so with `form` in its key, and the content check asks for it (docs/adr/0145). |
| `solution_md` | Markdown with LaTeX               | The worked solution, up to 10 000 characters. Optional.                                                                                                                                                                           |
| `marks`       | whole number                      | 1 to 100, default 1.                                                                                                                                                                                                              |
| `calculator`  | true or false                     | Whether a calculator is allowed. Default true.                                                                                                                                                                                    |
| `tags`        | list of text                      | Up to 12; lower-case letters, digits, spaces and hyphens. Default none.                                                                                                                                                           |

A question may also have a figure ([ADR 0135](adr/0135-question-figures-as-data.md)). While the switch
`feature.question_figures` is off, a pack with one is refused: it goes on once the app version that draws figures is on the phones.

- `figure`: the picture as data, one of the 24 kinds of [`KINDS.md`](question-figures/KINDS.md) or 2 to 4 lettered
  panels, at most 8 KB. [`examples.json`](question-figures/examples.json) has three questions for each kind.
- `solution_figure`: the same format, shown with the worked solution.
- `figure_check`: what to work out from the figure, which CI compares with the answer key, or `{ "by_eye": "<why>" }`.
  Required with a figure.
- `figure_reads_answer`: `true` when the answer stands in the figure because reading it off is the task.

A pack is refused when the figure would give the answer away: a letter on a figure that is not
`"scale": "sketch"`, or the key among the figure's numbers without `figure_reads_answer`.

In the quiz and the exam, `marks` is the mark for the question in that assessment; left out, the
question's own `marks` is used. A question may be in the quiz or in the exam, not in both: the
quiz shows its solution after each try, which would give the exam's answer away (the database
refuses it). A question in neither is only added to the bank.

## Rules for lesson videos

A lesson's video is made from `video/script.md` and `video/scenes.js` (tooling/lesson-video) and a
narration recording (docs/CONTENT_PIPELINE.md). Every rule below is checked; the check is named
after it. A video that breaks one is not rendered or not uploaded, and the old one stays.
A lesson may instead hold a rich video, `video-rich/` with its page and `voice.json`; the rules
below are for `video/` only, and the rich video's own checks are in docs/CONTENT_PIPELINE.md,
"Rich videos" (docs/adr/0116).

1. **Time every step that goes with words by those words.** `.show(s.said('two goes in'))`, never
   `.show(14)`. Plain seconds are allowed only for the scene's opening set-up (its first 3 s) and
   for small offsets after a `s.said` time (a step's own parts, a hide just before the next
   words: up to 1 s before and 3 s after). Checked: `plain_seconds_step` (layout check), and a
   phrase not in the scene's narration stops the layout check (CI runs it on every lesson) and the
   render. `said.test.mjs` covers only the four Year 8 Unit 1 lessons and is not run by CI.
2. **Show a result when it is said, not before.** Split a line into parts and show the answer part
   at its own words: `['\\text{LCM} =', '2^2 \\times 3^2', '= 36']`. Checked by eye on the stills
   (`check-layout.mjs --stills`); no script can tell an answer from a working.
3. **Set-up content appears at 0 s**, so no scene opens on a blank page: a title, a number line,
   the expressions the scene works on.
4. **Captions come from the recording.** Never write times into `captions.vtt`: the pipeline finds
   each line in the recording (docs/adr/0061). Checked: `caption_sync_s` and `step_sync_s` at most
   0.3 s on the finished file (the quality bar in `tooling/content-publish/src/video.mjs`).
5. **Nothing overlaps, is clipped or sits under the caption band.** No text over text, no text
   partly over a box or a dot, no line through text, nothing past the frame or below it (the
   caption band is under the picture), no label under a filled shape painted above it (put
   filled shapes on `layer: 'under'`). Checked: `text_over_text`, `text_over_shape`,
   `text_under_shape`, `line_through_text`, `past_the_frame`, `under_the_caption_band`. An overlap that is the point
   (a strike-through, a ring or a box round an answer, a cross) is made with
   `{ allow: 'the reason' }`; `boxAround`, `ringAround`, `underline` and `cross` carry their own.
   `node tooling/lesson-video/check-layout.mjs <lesson-dir> --allowed` lists them.
6. **Text is at least 26 px on the 1920 × 1080 canvas** (2.4% of the height, about 8 pt when the
   video fills a phone held across). Checked: `text_too_small`.
7. **No large mid-tone areas.** Keep fills light (paper, surface, the soft tints) or ink; avoid
   large areas in grey levels 80 to 176 of 255 (mid greys, `sky` or `brass` as a fill). The app
   draws the kid's username over the video in the opposite colour of the picture under it
   (docs/adr/0062), and the opposite of a mid-tone is a mid-tone, so the name fades there (its
   thin ink ring is all that is left). Checked: `check-layout.mjs --mid-tone` (in CI) warns when
   such grey covers more than 8% of a frame.
8. **Breaks between scenes are long and clear.** Print the text with
   `pnpm content:narration --v4 <lesson-dir>`: eleven_v4 takes no break tags, so the line
   `[long pause]` stands between scenes. Each break must be at least 0.8 s of silence and 1.3 times
   the longest pause inside any scene; with eleven_v4 a pause inside a scene reaches about 1.1 s, so
   aim for 1.5 s. The 1.3 recording had one break too short and needed 1.0 s of silence inserted.
   Checked: `narration.scene_breaks_unclear`, which says how long the breaks must be and, by the
   text, which break is too short and where to listen.
9. **No exam-board names or syllabus codes** in the script, the scenes or the narration. Checked:
   the brand guard (`pnpm lint`).

## Pictures

A pack folder holds `pack.json` and, next to it, a `diagrams/` folder. The pictures in
`diagrams/*.png` travel with `pack.json`: the notes link each one as
`![description](diagrams/<file>.png)`, on a line of its own.

| Rule        | Detail                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| File name   | Lower-case letters, digits and hyphens, ending in `.png` (`.jpg` and `.webp` are taken too). No sub-folders.   |
| File        | A real PNG, JPEG or WebP of up to 2 MB, of the type its name says; all the pictures of a pack up to 1.9 MB.    |
| Description | 1 to 200 characters that describe the whole picture for someone who cannot see it.                            |
| Count       | Up to 30 pictures in the notes.                                                                                |

Diagrams are drawn as SVG and kept as the source. The bucket takes PNG, JPEG and WebP only, so
each `diagrams/<name>.svg` has a `diagrams/<name>.png` drawn from it at twice the size on white:
run `node tooling/diagrams/diagrams.mjs` after changing an SVG (it needs Playwright's Chromium; set
`CHROMIUM_PATH` to use another one) and commit the PNG. CI (`--check`) fails when a PNG is older
than its SVG or a notes link breaks a rule above.

## Importing

In the web panel, Questions, Lesson packs: choose the section and the pack file. When the notes
link pictures, the page lists them; choose the files from the pack's `diagrams/` folder (several at
once) and each one shows as ready, not chosen, or not a picture the panel can store.

Import creates a new draft lesson at the end of the chosen section, every question of the pack as
a new question in the bank, and the quiz and the exam unpublished. Each linked picture is stored
as a picture of the new lesson, and its link in the notes becomes `![description](lesson-image:<name>)`.
Files the notes do not link are not stored. Everything is checked before anything is written; a
missing or wrong picture refuses the whole import, and if a picture cannot be stored the import is
taken back, so nothing is half-imported (docs/adr/0048). Publish the lesson and its quiz and exam
when they have been checked.

## What a pack leaves out

- Question images. Add them in the question editor after the import.
- Figures on export: a question is exported with the figures and the check of its pack, in the author's form.
- A question's figure is changed in the pack only. The panel shows it, and refuses another answer key for a question that has one (LS-105).
- Pictures on export: an exported pack's notes keep their `lesson-image:` links, which only work
  in the lesson they came from.
- The lab page itself. A pack only names a lab by `lab_slug`; the page ships with the apps from
  `content/<year>/<unit>/<lesson>/lab.html`.
- The video, captions and attachments of a lesson.
- On export, what the database keeps apart from the lesson or not at all: the lessons a recap item
  covers (`covers`), what the lesson teaches (`skill`), `coming_soon` and `withdrawn`. The kind and
  the common mistakes are exported. A one-topic lesson with no question yet gives a file that the
  import refuses until it has one.
- Whether a lesson is published or free, and its place in the section or in other sections.
- Ids: they are made by the database on import, so the same pack can be imported twice.

## Answer checks

A wrong key is the worst defect a lesson can have, so CI marks every key of every pack under
`content/` with the marking engine, the way a pupil's answer is marked
(`checkPackKeys` in `packages/shared/src/lesson-pack/key-check.ts`, run by `content-keys.test.ts`):

- the keyed answer must be marked right: the numeric value at the key's precision, with a unicode
  minus, with each accepted unit; each accepted exact form, with a unicode minus;
- common mistakes must be marked wrong: the sign changed, and a numeric value ten times too big or
  too small; for multiple choice every option except the key;
- no two options of a multiple-choice question may have the same text;
- a right answer to every numeric and exact question must be one a pupil can enter with the phone's
  answer keypad (W180, `keypad-check.ts`): its digits and signs (`. , + − ± × ÷ / ( ) √ xⁿ π = < > ≤ ≥ : % °`,
  space, `x`, `y`, `n`) and any letter through its abc key. The check writes each key form the way
  the keypad types it (`+-5` as `±5`, `<=` as `≤`, `2^3` as `2^(3)`, `sqrt(5)` as `√(5)`, `pi` as
  `π`) and asks the engine to mark it right. A key whose every form needs another sign (`…`, `!`,
  LaTeX) fails: add a form the keypad can type, or make the question multiple choice.

Next to `pack.json`, `answer-checks.json` lists what the reviewer typed for each question by
`ref`: `right` answers must be marked right and `wrong` ones wrong (option ids for multiple
choice). Add the forms a child is likely to type (`x = -8`, `2²×3×5`, `-10 °C`, `60 = 2^2 × 3 × 5`)
and the likely mistakes (a sign error, an index added instead of multiplied, a half answer such as
`13` for both square roots of $169$). When a right answer is marked wrong, add its form to
`accepted`, a unit to `units`, or say in the stem how to write the answer. The engine reads words
as letters and does not keep their order, so never accept `-4 and 3`: `-3 and 4` would be marked
right too. Use a comma list instead.

## Original work

Every lesson under `content/` is our own work, and the repository is public. The rule for notes,
questions, keys, solutions, video scripts, narration, captions, diagrams and labs:

- Write from the topic list only: the names of the topics and the standard facts and definitions
  of mathematics. Never write from a textbook, a past paper or another course: not its wording, its
  worked examples, its exercises, its choice of questions or their order, the order of its
  explanation paragraph by paragraph, or its figures, and not a close paraphrase of any of them.
- Invent every number, name and context. Do not reuse a textbook's numbers for the same task, even
  with new wording (a worked example that cubes the same base, or solves the same equation, is a
  copy). Very common facts, such as $5^2 = 25$ or the primes below $20$, are fine.
- Draw every diagram from scratch in our own design; never trace or redraw a figure from a book.
- No publisher, exam board or curriculum names in anything users see, and no syllabus codes or
  course stage names: say "Year 8, Unit 1 Integers". `tooling/brand-guard/check.mjs` checks
  everything under `content/` in CI, the READMEs included.
- Fonts, pictures, sounds and voices come only from sources whose licence allows this use; name the
  source and the licence in the lesson README.

W44 compared the Year 8 Unit 1 lessons with a published textbook and rewrote the few places that
reused its numbers.

**Originality review.** Every new lesson and lab has one before it is merged (docs/adr/0185): a person or an agent who did not write
it compares it with published books on the topic, outside this repository, and looks for the same task with the same numbers,
the same set of questions in the same order, the same explanation, a close paraphrase and the same figure. What is too close is
changed. The pull request says that the review was done and by whom. Labs made up to #581 (31 December 2026) were planned from
workbooks (docs/adr/0156); do not write that they had this review unless they did.

## Several courses in one year

A year folder holds one course: the year's main subject. When a year holds more (Year 9: its own
course and a bridging course to Year 10), put `courses.json` in the year folder and list each
**extra** course with its unit folders. Units not listed stay in the main course. Folders do not
move: a lesson is still `content/year-<n>/<unit>/<lesson>/` (docs/adr/0066).

```json
{
  "format": "ig-skool/year-courses",
  "version": 1,
  "courses": [
    {
      "slug": "bridging-to-year-10",
      "title": "Bridging to Year 10",
      "position": 4,
      "units": ["20-bridging-number", "21-bridging-algebra"]
    }
  ]
}
```

| Field      | Rules                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------- |
| `slug`     | Lower case words and digits joined by `-`, at most 60; not the main course's slug.       |
| `title`    | 1 to 120 characters; the heading kids see above the course's units.                      |
| `position` | Optional, 0 to 10 000: the subject's place in lists. Left out: after every other subject. |
| `units`    | 1 to 50 unit folders of this year; each in one course only and present in the folder.     |

At most 5 extra courses a year. Give the lessons of an extra course folder names of their own
(`b1-1-...`): a lesson folder name is unique within a year. The schema is `yearCoursesSchema` in
`packages/shared/src/lesson-pack/courses.ts`.

## Books of a year

When a year's kids study from more than one book (Year 8: the Year 8 book and parts of the Year 9
book), `content/year-<n>/books.json` places each lesson in its book's units, in the book's order
(docs/adr/0108). `main` names the book of the year's unit folders; `books` lists every other book
with its units (`number`, `title`) and their lessons by folder name. A lesson listed plainly moves
to that unit; a lesson listed with `"also": true` stays in its own unit and is shown in the other
book's unit too: one lesson, one video, quiz, exam and lab, one set of progress and grades. Folders
never move. The schema is `yearBooksSchema` in `packages/shared/src/lesson-pack/books.ts`; a
lesson listed twice or a folder that does not exist stops the run before anything is sent.
A year with one book lists no other book (`"books": []`) and only names it: Year 7, "Level 7".

```json
{
  "format": "ig-skool/year-books",
  "version": 1,
  "main": { "title": "Level 8" },
  "books": [
    {
      "title": "Level 9",
      "position": 100,
      "units": [
        {
          "number": 4,
          "title": "Equations and inequalities",
          "lessons": [
            { "lesson": "2-10-constructing-and-solving-equations", "also": true },
            { "lesson": "2-12-inequalities-part-2" }
          ]
        }
      ]
    }
  ]
}
```

## Unit tests

A unit can end with one test: `unit-test.json` in the unit folder, next to its lesson folders
(`content/year-8/01-integers/unit-test.json`). It becomes one exam of the unit's section (an
`assessments` row with `section_id` set and no lesson), shown to kids after the unit's lessons
(docs/adr/0067). Schema: `unitTestSchema` and `parseUnitTest` in
`packages/shared/src/lesson-pack/unit-test.ts`.

| Field          | Rules                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `format`       | `"ig-skool/unit-test"`                                                                                    |
| `version`      | `1`                                                                                                       |
| `title`        | 1 to 160 characters, such as "Integers: end-of-unit test".                                                |
| `withdrawn`    | Optional, `{ reason, date }`: the chapter has no exam for now (docs/adr/0129). |
| `time_limit_s` | 60 to 14 400. Left out: the admin's exam default (30 minutes until changed). Set it for a longer test.   |
| `max_attempts` | 1 to 10. Left out: the admin's default (2 until changed).                                                 |
| `questions`    | Optional: the test's own questions, written exactly like a pack's (with `ref`, keys and solutions).      |
| `items`        | 1 to 100, in the order kids see them. Each is a lesson question or an own question (below).              |

An item is either

- `{ "lesson": "<lesson folder>", "ref": "<ref in its pack.json>" }`: a question of a lesson of
  **this unit**, used as it is (the same question in the bank, never a copy), or
- `{ "ref": "<ref in questions>" }`: one of the test's own questions.

Both take an optional `"marks"` (1 to 100); left out, the question's own marks.
Both also take an optional `"slot"` (1 to 100): items with the same slot are alternatives, and
each attempt shows one of them (see "Fresh questions on each try").

**Which lesson questions may be used.** Only the spare questions of a pack: those in neither the
lesson's quiz nor its exam, because the kid has seen the others (the quiz shows the worked
solution). A question of the lesson's quiz is always refused: a question is in quizzes or in
exams, never both, and a unit test is an exam. A question of the lesson's exam is refused unless
its item says `"reuse": true`, and even then the database refuses to publish the unit test (or to
add the question to a published one) once any kid has finished that lesson exam, since its answer
may have been shown; the check cannot know this, so the publish fails then. Use `reuse` only
before launch or with the owner's word. A question is listed once; every own question must be in
an item.

**Checks.** The publishing tool and CI read the file with the schema, check each lesson item
against the unit's packs (`checkUnitTestRefs`), run the answer-key check on the own questions
(with `unit-test-checks.json` beside it, same format as `answer-checks.json`) and the lesson
text check on every text. Pictures are not supported in a unit test's own questions.

**Publishing.** The unit folder is the test's identity (`year-8/01-integers`): a changed file
updates the same exam in place, a question taken out leaves it, and attempts are never touched.
The test is published once every lesson of the unit is published. A test that staff unpublish
stays hidden until its file changes (docs/adr/0074).

### Complete unit test example

The lesson `3-2-area-of-a-circle` is the pack of the complete example below; `3-1-circumference`
holds a spare question `circumference-spare`.

```json
{
  "format": "ig-skool/unit-test",
  "version": 1,
  "title": "Circles: end-of-unit test",
  "time_limit_s": 1500,
  "max_attempts": 2,
  "questions": [
    {
      "ref": "u-sector",
      "type": "numeric",
      "stem_md": "A circle has radius $6$ cm. Find the area of a quarter of it, correct to 3 significant figures.",
      "answer_key": { "value": 28.2743339, "sig_figs": 3, "units": ["cm^2"] },
      "solution_md": "The circle's area is $\\pi \\times 6^2 = 36\\pi$. A quarter is $9\\pi = 28.27\\ldots$, which is $28.3$ cm$^2$.",
      "marks": 3,
      "calculator": true,
      "tags": ["circles"]
    }
  ],
  "items": [
    { "lesson": "3-1-circumference", "ref": "circumference-spare" },
    { "lesson": "3-2-area-of-a-circle", "ref": "area-3sf", "reuse": true, "marks": 2 },
    { "ref": "u-sector" }
  ]
}
```

## Fresh questions on each try

The owner's rule (docs/adr/0115): a kid who opens the same quiz or exam again finds different
questions. A quiz or exam item may name a `"slot"` (1 to 100). Items with the same slot are
**alternatives**: questions on the same skill, of the same difficulty and **the same marks**. Each
attempt shows one question per slot, the ones this kid has not seen first, then the least recently
seen, in a shuffled order. So every attempt has the same number of questions, the same marks and
the same balance of topics, and grades compare. An item without a slot is a slot of its own and is
shown in every attempt; a quiz or exam without slots shows all its questions in their order, as
before.

```json
"quiz": {
  "title": "Area of a circle: practice",
  "questions": [
    { "ref": "area-r3", "slot": 1 },
    { "ref": "area-r5", "slot": 1 },
    { "ref": "area-r7", "slot": 1 },
    { "ref": "area-d10", "slot": 2 },
    { "ref": "area-d14", "slot": 2 }
  ]
}
```

Sizes for content under `content/` (`packages/shared/src/pools/rules.ts`, checked by the content
check once a quiz or exam uses slots; the chapter exam's marks, minutes and attempts are
`CHAPTER_EXAM_SIZES` in `packages/shared/src/lesson-pack/course-rules.ts`, checked on every
`unit-test.json`):

| | Shown per try | Alternatives per slot |
| --- | --- | --- |
| Lesson quiz | 10 slots, or every question while it has fewer than 10 (docs/adr/0187) | at least 2, 3 preferred; 1 only while no other slot of the same marks has one to give |
| Chapter exam (`unit-test.json`) | 40 marks, 45 minutes, 2 attempts | at least 2, so both attempts are fully different |
| Chapter exam of a smaller chapter | 30 marks, 35 minutes (`2100`), 2 attempts; never below 30 marks (the owner's rule; the content check fails any other size) | at least 2 |

The alternatives of a slot must carry the same marks (the pack schema, the content check and the
database refuse otherwise). The quiz's size for the course rules is its number of slots.

## Complete example

```json
{
  "format": "ig-skool/lesson-pack",
  "version": 1,
  "lesson": {
    "title": "Area of a circle",
    "summary": "Use the area formula and give answers in terms of π or to 3 significant figures.",
    "skill": [],
    "notes_md": "## The formula\n\nThe area of a circle of radius $r$ is $A = \\pi r^2$.\n\nKeep $\\pi$ in the answer when the question says *in terms of* $\\pi$."
  },
  "questions": [
    {
      "ref": "area-formula",
      "type": "mcq",
      "stem_md": "Which formula gives the area of a circle of radius $r$?",
      "options": [
        { "id": "a", "text_md": "$2\\pi r$" },
        { "id": "b", "text_md": "$\\pi r^2$" },
        { "id": "c", "text_md": "$\\pi d$" },
        { "id": "d", "text_md": "$2\\pi r^2$" }
      ],
      "answer_key": { "correct": "b" },
      "solution_md": "The area is $\\pi r^2$. $2\\pi r$ and $\\pi d$ give the circumference.",
      "marks": 1,
      "calculator": false,
      "tags": ["circles", "mensuration"]
    },
    {
      "ref": "area-in-pi",
      "type": "exact",
      "stem_md": "A circle has radius $5$ cm. Find its area in terms of $\\pi$.",
      "answer_key": { "accepted": ["25pi"], "form": "in_terms_of_pi", "units": ["cm^2"] },
      "solution_md": "$A = \\pi \\times 5^2 = 25\\pi$ cm$^2$.",
      "marks": 2,
      "calculator": false,
      "tags": ["circles"]
    },
    {
      "ref": "area-3sf",
      "type": "numeric",
      "stem_md": "A circle has diameter $9$ cm. Find its area, correct to 3 significant figures.",
      "answer_key": { "value": 63.6172512, "sig_figs": 3, "units": ["cm^2"] },
      "solution_md": "$r = 4.5$, so $A = \\pi \\times 4.5^2 = 63.617\\ldots$, which is $63.6$ cm$^2$ to 3 s.f.",
      "marks": 2,
      "calculator": true,
      "tags": ["circles", "rounding"]
    },
    {
      "ref": "radius-from-area",
      "type": "numeric",
      "stem_md": "A circle has area $50$ cm$^2$. Find its radius, correct to 2 decimal places.",
      "answer_key": { "value": 3.9894228, "decimal_places": 2, "units": ["cm"] },
      "solution_md": "$r = \\sqrt{\\dfrac{50}{\\pi}} = 3.989\\ldots$, which is $3.99$ cm.",
      "marks": 3,
      "tags": ["circles"]
    }
  ],
  "quiz": {
    "title": "Area of a circle: practice",
    "questions": [{ "ref": "area-formula" }]
  },
  "exam": {
    "title": "Area of a circle: exam",
    "time_limit_s": 900,
    "max_attempts": 2,
    "questions": [
      { "ref": "area-in-pi", "marks": 2 },
      { "ref": "area-3sf" },
      { "ref": "radius-from-area", "marks": 4 }
    ]
  }
}
```
