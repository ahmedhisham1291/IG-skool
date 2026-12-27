# 0135 Question figures are data, drawn by one shared function

- Status: accepted (design; not built yet)
- Date: 2026-12-26
- Work item: W251

## Context

None of the 2,786 quiz and exam questions shows a picture. Graphs, charts and shapes are described in
words, which makes them harder than the book's own questions. Today a question can hold one bitmap
(`image_path`, 0013), which a lesson pack cannot carry and an editor uploads by hand. The kinds of figure the
books' exercises need are listed in [`docs/question-figures/KINDS.md`](../question-figures/KINDS.md),
taken from the rendered exercise pages of Learner 8 and Learner 9. The books' own figures are never copied:
they only say which kinds we must be able to draw.

## Decision

**A figure is typed data in the pack**, next to its question: `"figure": { "kind": "bars", ... }`. There are 24
kinds, or 2 to 4 of them as lettered panels ("which graph?", two pie charts). Three worked questions per
kind are in [`examples.json`](../question-figures/examples.json). `solution_figure`, the same
format, is shown with the worked solution.

**One function draws it.** `drawFigure(figure, { width, fontScale })` in `packages/shared` returns lines,
outlines, discs and texts in points, with colour names. The phone turns them into react-native-svg
elements and the web panel into SVG elements; neither knows how a chart is laid out. No new dependency.

**Drawn from numbers, never by hand.** A shape is named by what defines it (a triangle by its sides, or a
base and two angles), a net or solid by its measures, a frequency polygon by its class boundaries. A
measured label is not typed: the drawing works out "6 cm" or "70°" from its own numbers, so it cannot
disagree. A typed label is for an unknown (`x`) only; a typed number must equal the measured one or the check fails.

**Not drawn to scale.** `"scale": "sketch"` prints "Not drawn to scale" and really draws the figure out of
scale: angles move by several degrees while right angles, equal sides and parallel lines stay true. It
is required when a letter marks a length or an angle the kid must work out.

**Security: the figure sent to a phone says no more than the picture shows.**

1. The schema is strict: unknown fields are refused, lists, numbers and texts are bounded, and labels are
   plain text drawn as text. No SVG, HTML, link or script can be written in a figure. One figure is at most 8 KB.
2. The pack's figure is *compiled* when the pack is read. Only the compiled form goes to `questions.figure`,
   which phones read. In it an unknown has only its letter, a sketch has only its out-of-scale geometry, and
   checking fields are gone. The author's form goes to `question_keys.figure_source`, beside the key, so the
   panel can edit and export it.
3. `solution_figure` lives in `question_keys` and is sent exactly when `solution_md` is.
4. A check refuses a question whose numeric key stands in the compiled figure, drawn or not, unless the
   question says `"figure_reads_answer": true`: reading the answer off a table or a graph is then the task.

What this does not stop: a figure drawn to scale can be measured, on paper as on a phone. That is why rule 4 and
the sketch exist, and why a bar's height, which the kid is meant to read, is not a secret.

**Correct against the key.** Each question with a figure carries `figure_check`: what to work out from the
figure (`"measure": "median"`, `"area"`, `"angle"`, a transformation, a net that folds). CI works it out from
the figure's data and compares it with the answer key. A question a machine cannot judge says
`"by_eye": "<why>"`, so nobody skips it silently.

**Legible.** Another check draws every figure at 360 points wide, at 100% and 160% text size, and fails when two
labels overlap or one leaves the frame. Text follows the device setting; axis numbers thin out before they touch.
Series differ by dash or by a label as well as by colour.

**Read aloud.** `describeFigure()` in `packages/shared` writes the accessibility description from the compiled
figure, so it can say only what is drawn: an unknown is "an angle marked x".

**Storage and delivery.** One forward migration adds `questions.figure`, `question_keys.figure_source` and
`question_keys.solution_figure` (jsonb, null). No new table; the existing policies and strong-session rule cover the
columns, with pgTAP proving a kid cannot read either key column. `save_question` keeps a stored figure when a caller does not
send one, so an edit in the panel cannot drop it. The publishing pipeline is unchanged: a figure is part of the pack's hash.

**Older apps.** The app reads `figure` leniently: a kind it does not know shows "Update the app to see this picture"
instead of failing the attempt. No pack gets a figure before the renderer has reached phones.

**Bitmaps stay the exception.** `image_path` and `image-url` stay as they are. Of the pages reviewed, only photographs, decorative patterns and
infographics need one, and none is a question the app can mark. If a chapter needs a bitmap, the pack
will name a file and the pipeline will upload it; that is not built before the first need.

**Unchanged.** A question without a figure looks and marks as today. Slots and draws (0115), marking and options do not
change: panels are lettered and the options say A, B, C, D.

## Options considered

- Bitmaps or SVG files drawn per question: soft or heavy, text ignores the device size, unreadable to a
  check or a screen reader, and thousands of files to keep in step with their keys.
- SVG text inside the pack: an untrusted document in a kid's app, and hand-made coordinates that can disagree with the question.
- A chart library: covers a third of the kinds, looks unlike the app, and adds a dependency to each app.
- A free canvas of lines and points: anything can be drawn, so nothing can be checked.
- Figures inside options: changes the option format, the marking input and the option list. Panels do the same.

## Consequences

Chapter builders write figures as data and CI tells them when a figure and its key disagree. A kind the books need later is one schema and one
drawing function. The design adds six chart fills (soft ink, blue and brass) to `docs/DESIGN.md` as tokens, and Inter Italic to the phone's fonts for letters such
as *x*. Crowded figures at the largest text sizes stay tight, so the phone's figure opens full screen when tapped.

## Open points for the build

Found in the review of the examples. Each is settled in the pull request that builds the part it names.

1. **Card edge and names.** On the bearings journey at 360 points, "Lighthouse" runs to the edge of the card and "Island" sits against its angle
   label. The overlap check must treat the card's edge as a boundary, with a margin, and compare place names with angle labels.
2. **Tick labels and drawn lines.** On a coordinate grid the label "-1" crowds the origin's "0" where a line passes. The check must compare
   tick labels with drawn lines, or the grid must drop the label nearest the origin on the negative side.
3. **Units stay with their number.** At 160% text size a number and its unit stay on one line, in figures and in the text around them.
4. **Bitmaps from packs** are built only when a chapter first needs one.

## Addendum, 27 December 2026: what the build settled (W352)

The first part is built: the schema, the drawn form, the drawing, the checks and descriptions in `packages/shared/src/figures`, the
migration, and the functions. No pack has a figure and no app draws one yet. The choices the text above left open:

- **"Compiled" is a second strict schema, the drawn form**, with a version `v`. It holds proportions out of 1000 in place of measures, and
  label texts ready to print. A shape made from cubes is only its visible faces and a view only its squares, so neither tells how many cubes there
  are; a mapping is its arrows, a line its two ends, a curve its points; a shape or a pyramid of bricks has no name and no rule. A solid keeps
  its form, which the drawing needs.
- **A sketch** is searched for: the mildest stretch or shift after which every unknown angle is at least 6° off and every unknown length at least 8% off
  against each given one, with right angles, equal sides and parallel lines kept. A figure whose own marks fix it (an equilateral
  triangle) is refused; it can be drawn to scale with `figure_reads_answer`. `solid` and `net` got `scale` too.
- **`figure_reads_answer` waives both rules**, the letter's and the key's. Letters that only name angles (a `pair` check) need no sketch. The numbers
  of an axis are its scale and do not count as the answer; a typed exact answer that is a number counts like a numeric one.
- **Refused where a pack is read**, so by the panel and the publishing function too: schema, size, letters, the key's number. **CI only**: the key
  worked out again, and the overlap check. Both run inside the existing key check, so chapter builders have nothing new to call.
- **`figure_source`** holds the author's `figure`, `solution_figure`, `figure_check` and `figure_reads_answer` together; `solution_figure` is stored drawn.
- **Two locks on the way out.** The database refuses an author's form in `questions.figure`, and the functions read every stored
  figure through the strict schema and send only what passes. Kids and parents have no direct read of `questions` at all.
- **Open point 1** (card edge, names): a name looks for a place clear of texts, lines and the edge, and the check asks for a margin. **Open point 2** (numbers and
  lines): a number on a grid's axis moves aside from a drawn line, or is left out. **Open point 3** (units): a number holds its unit with a space
  that does not break; `holdUnits()` is exported for the question's text. Open point 4 stays.
- Two worked examples changed to follow the rules: `lines-alternate` says `figure_reads_answer`, `net-cylinder-length` is a sketch.
