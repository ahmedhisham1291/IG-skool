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
- **A sketch is out of scale at random.** Each time a figure is stored, a cryptographic random number picks how far it is off: an unknown angle or bearing by 10° to
  30°, up or down and off the round steps; an unknown length by at least 15% against each given one, longer or shorter. Right angles, equal sides and
  parallel lines stay, an angle stays on its side of 90°, and a cut-out circle stays inside. No rule in this public repository undoes it: one drawn angle fits many true ones. The picture is stored,
  so every kid sees the same one every time. **The same question may be drawn differently on test and on production**, and anew after a publish that changed its
  pack. Whether a figure can be sketched does not depend on chance: a figure whose own marks fix it (an equilateral triangle) is always refused; it
  can be drawn to scale with `figure_reads_answer`. A sketch on which texts would touch is drawn again. `solid` and `net` got `scale` too.
- **`figure_reads_answer` waives both rules**, the letter's and the key's. Letters that only name angles (a `pair` check) need no sketch. The numbers
  of an axis are its scale and do not count as the answer; a typed exact answer that is a number counts like a numeric one, and so do all the numbers of the
  right option of a multiple-choice question.
- **Refused where a pack is read**, so by the panel and the publishing function too: schema, size, letters, the key's number. **CI only**: the key
  worked out again, and the overlap check. Both run inside the existing key check, so chapter builders have nothing new to call.
- **`figure_source`** holds the author's `figure`, `solution_figure`, `figure_check` and `figure_reads_answer` together; `solution_figure` is stored drawn.
- **Two locks on the way out.** The database refuses an author's form in `questions.figure`, and the functions read every stored
  figure through the strict schema and send only what passes. Kids and parents have no direct read of `questions` at all.
- **Open point 1** (card edge, names): a name looks for a place clear of texts, lines and the edge, and the check asks for a margin. **Open point 2** (numbers and
  lines): a number on a grid's axis moves aside from a drawn line, or is left out. **Open point 3** (units): a number holds its unit with a space
  that does not break; `holdUnits()` is exported for the question's text. Open point 4 stays.
- **A switch, `feature.question_figures`, off for now.** While it is off, `content-publish` and the panel's import refuse a pack with a figure (`feature_off`), and the
  attempt functions send none. Part 2 turns it on once the released apps draw figures.
- **A stored figure that is not a valid drawn form** is sent as "cannot draw this picture" and logged by event name and question id.
- Worked examples changed to follow the rules: `lines-alternate`, `freq-polygon-modal`, `nl-inequality`, `machine-mapping`, `venn-where` and
  `venn-mistake` say `figure_reads_answer`; `net-cylinder-length` is a sketch.

Left for later, from the security review of 27 December:

- **For the authoring guide (part 3).** A pie or a spinner drawn to scale holds its exact angles in the data, where the eye only estimates: label the
  sectors, or say `figure_reads_answer`. The form of a solid or a net (`cylinder`) is in the data and is read aloud, so a figure cannot
  ask for its name. A sketch defeats a protractor only when wrong options lie near: options far apart can still be told by eye.
- **For part 2, with the panel's preview.** The panel's question form does not show a figure, so an editor who changes the key keeps the old
  picture: `save_question` must then refuse a changed key on a question with a figure.

## Addendum, 27 December 2026: the screens (W356)

The phone app and the website draw figures now. The switch stays off, and no pack has a figure.

- **One rule for the size, `fitFigure()`** in the shared package. A figure is drawn at 312 to 512 points and at 100% to 160% text, the range the overlap
  check stands for, then scaled down to a narrower column (inside the solution's card). At 200% device text a figure's texts stay at 160%; full screen
  enlarges the drawing up to three times. The check now draws every figure at both widths and at 100%, 130% and 160%.
  On the website's narrowest columns at 200% a figure is scaled down with its card; the people who use it there are staff, mostly on large screens.
- **In an exam the timer stays in view** in the header of the full-screen picture.
- **Labels are SVG text elements** in both apps: no HTML, no WebView. The words for a screen reader are `describeFigure()` of the drawn form.
- **The second line colour is brass deep**, not brass, for the 3:1 contrast that a line needs.
- **An app that is too old** says "Update the app to see this picture" for a kind it does not know. Apps from before W352 leave the field out and open the
  attempt. A figure that cannot be drawn shows a line of words, and only the event name is logged. Figures live in memory: the phone keeps answers, not questions.
- **The panel shows figures and does not edit them.** `save_question` refuses another answer key while the stored question or its solution has a figure and the
  caller sends none (`IG005`, shown as LS-105). Another text for the right option counts as another answer.
  The words and the wrong options can still be changed. Keys are compared as stored, so a key with a flag written out as `false`, which the form leaves out, would
  be refused without need; no pack has one, and changing the pack is the way round it.
- **The export carries the author's form**, its four known fields only, so an exported and imported lesson keeps its figures; a sketch is drawn anew.
- **`holdUnits()` is not applied to the question's text**: stems write numbers as maths (`$5$ cm`), which it does not reach, and it would change questions without a figure.
- **The galleries** draw one worked example of each kind from `figureSamples.generated.json` in each app, which a test of the shared package writes from the examples.

## Addendum, 27 December 2026: a notice while the switch is off (review M-3)

While `feature.question_figures` is off, the attempt functions send `UNKNOWN_FIGURE` (`{ "unknown": true }`) in place of each stored figure, a solution's
figure included, where they used to leave the field out: a question that says "The diagram shows" came with no diagram and no word about it. No drawn figure
leaves while the switch is off, a question without a figure is unchanged, and nothing is logged for it. The apps show the notice they have for a picture they cannot draw.
Its words changed with that, because an update or a reload does not bring back a picture that is switched off: "This picture cannot be shown right now.
Updating the app may help." on the phone, "Loading the page again may help." on the website. They replace "Update the app to see this picture" above.
