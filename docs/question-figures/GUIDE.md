# Figures in questions: a guide for chapter builders

How to give a quiz, exam or unit test question a picture ([ADR 0135](../adr/0135-question-figures-as-data.md)). You write
the picture as data in the pack; one drawing function draws it on the phone and on the website. You never draw, and you never make an image file.

**Not yet.** While the switch `feature.question_figures` is off, a pack with a figure is refused when it is published or
imported. Do not add a figure to a lesson until the coordinator says that the switch is on. Until then, describe the figure in the stem.

Beside this guide: [`KINDS.md`](KINDS.md) lists the 24 kinds, [`examples.json`](examples.json) has three whole questions for each. **Start from the
nearest example** and change its numbers.

## 1. Does the question need a figure?

The owner's rule on which questions must carry a picture is in [`CLAUDE.md`](../../CLAUDE.md), "Product rules".

Give it one when the kid must read, compare or work out something from it, or when the words alone would be harder than the maths. Do not add one as
decoration. The stem and the figure must agree and must not repeat each other: say "Work out the area of the trapezium", and let the figure hold the lengths.

The fields go on the question, beside `stem_md`:

| Field | What it is |
| --- | --- |
| `figure` | The picture shown with the question. Needs `figure_check` |
| `solution_figure` | The picture shown with the worked solution, only after the answer. It may hold the answer |
| `figure_check` | What to work out from the figure. CI compares it with the answer key |
| `figure_reads_answer` | `true` when the answer stands in the figure because reading it is the task. Otherwise leave it out |

A length may be typed in another unit than the figure's (`45 mm` on a figure in cm) when the question is about mixed units; the check converts it.

A figure is at most 8 KB. Its texts are plain text: `x`, `6 cm`, `3/4`, never `$...$`.

## 2. Which kind

| The question is about | Kind |
| --- | --- |
| Coordinates, straight lines, curves, transformations, distance-time and other real-life graphs | `grid` |
| Counted data, one or more series; a misleading chart | `bars` |
| Measured data in classes; frequency polygons | `frequency` |
| Change over time | `line` |
| Shares of a whole | `pie` |
| Two quantities per person or thing; line of best fit | `scatter` |
| Every value kept: median, mode, range | `stem` |
| Two-way tables, frequency tables, sample spaces, tables of values | `table` |
| A scale to read; an inequality | `number_line` |
| Area, perimeter, angles in a flat shape, compound shapes | `shape` |
| Parallel lines, crossing lines, angles on a line or around a point | `lines` |
| Bearings and journeys | `bearings` |
| Volume, surface area, cross-sections, cubes on dotty paper | `solid` |
| Folding, surface area from a net | `net` |
| Plan, front and side | `views` |
| Factor trees, tree diagrams | `tree` |
| Function machines, mapping diagrams | `machine` |
| Chance with a spinner | `spinner` |
| Number pyramids | `bricks` |
| Ratio, a fraction or a percentage of a bar | `strips` |
| Growing patterns of tiles or matchsticks | `pattern` |
| All outcomes of two dice, spinners or coins | `outcomes` |
| What is a special case of what; a flow chart | `family` |
| Types of number, one inside the other | `venn` |

"Which graph shows...?" is one figure with 2 to 4 `panels`. Label them A, B, C, D and write the same letters as the options. Options cannot hold figures.

## 3. `figure_check`: the machine works it out again

Say what the question asks, in the words of the check: `{ "measure": "area" }`, `{ "measure": "median" }`, `{ "measure": "angle", "of": "x" }`. CI works it
out from the figure's own numbers and fails when the answer key differs. For a multiple-choice question it compares with the right option.

- Every kind's checks are in its examples. The whole list is `packages/shared/src/figures/check/schema.ts`.
- `{ "by_eye": "<why>" }` is for what no machine can judge, such as "which sentence is true?". Give the working as the reason:
  `"by_eye": "3000*90/360 > 1000*180/360"`. Never use it because a check failed: then the figure or the key is wrong.
- The check does not read the stem. Read stem, figure and key together once more yourself.

## 4. To scale, or a sketch

A figure is drawn **to scale** unless you write `"scale": "sketch"`. A sketch says "Not drawn to scale" and really is out of scale.

| The kid must | Write |
| --- | --- |
| Work out an angle, a length or a bearing in the figure | `"scale": "sketch"`, and mark it with a letter: `"text": "x"` |
| Work out an area, a volume or a total from measures that are written | To scale, and show the measures the kid needs |
| Read a chart, a grid, a table or a number line | To scale; there is no sketch of these |
| Name an angle (which one is corresponding to b?) | To scale is fine: letters that only name angles hide nothing |

A pack is refused when a letter hides a measure on a figure that is not a sketch. Four kinds that give measures by geometry have the setting (`shape`, `lines`,
`bearings`, `solid`), and so do `net` and `pie`. How far a sketch is off is chosen by chance when it is stored, so the picture may differ between the
test server and production. Never write "the angle looks bigger" about a sketch.

**Give a sketch options that are close together.** An unknown angle is drawn 10° to 30° off, a length at least 15% off. If the answer is 110° and the
options are 20°, 45°, 110° and 170°, the kid who only looks still picks 110°. Use 100°, 110°, 120° and 130°, each one a real mistake where you can. A typed answer
avoids the problem.

## 5. `figure_reads_answer`: only when reading is the task

A pack is refused when the answer stands in the figure as a number. If the task is to read it (a bearing that is written, an inequality on a number line, how many
numbers are in a ring), write `"figure_reads_answer": true`. If it is not the task, take the number out: leave a table cell or a brick empty (`null`), or use a letter.

It switches off both guards, for the number **and** for the letter on a figure to scale. So never add it just to make a pack pass.

## 6. What the checks do not catch

A phone gets the figure as numbers, and a curious kid with a computer can read them. These three are yours to watch.

1. **Pies, spinners and strips drawn to scale hold the exact share.** For "What percentage is Red?" on a pie with no labels, the data holds 126°, which is
   exactly 35%, while the eye can only guess. It is also a poor question, because nobody can read 35% off a pie. Do one of these:
   - write the angles (`"show": "angle"`) or the other sectors' values, so that the kid calculates;
   - ask for an unknown angle: give that sector a letter and make the pie a sketch;
   - if judging by eye is the task ("about what fraction?"), say so in the stem and let the share be a simple one, such as a quarter.

   A spinner and strips have no sketch. Use equal sectors, or say the shares in the stem ("the white sector is half of the spinner"); write each part of a strip on it.
2. **The name of a solid or a net is in the data, and a screen reader says it**: "A cylinder", "The net of a square-based pyramid". So do not ask "What is the name of
   this solid?" or "Which solid does this net make?" with a figure. Ask for its faces, edges, volume or surface area, or describe the solid in words and ask for the
   name. Flat shapes are safe: a screen reader says "a four-sided shape".
3. **A title, a label or a series name that tells the answer**, such as the title "Positive correlation". No check reads the meaning of words.

## 7. Changing a question that has a figure

**To change the answer, change the figure in the pack too**, and its `solution_figure` and `solution_md`. CI fails when the key and the figure differ. The web panel
shows the figure but cannot change it: it refuses another answer, or another text for the right option, with the message LS-105. Change the pack and publish it again.

## 8. Before the pull request

Run the key check (section 11 of [`CONTENT_AGENT_BRIEF.md`](../CONTENT_AGENT_BRIEF.md)). It also draws each figure at the width of a phone and of a tablet,
at normal and large text, and fails when texts overlap.

| It says | Do |
| --- | --- |
| "... lies on ..." or "... runs to the edge" | Shorten names, drop a label the kid does not need, or use fewer categories |
| "A letter marks a measure the kid works out" | Add `"scale": "sketch"` |
| "The answer ... stands in the figure" | Section 5 |
| "figure_check: ..." | The key and the figure disagree: work it out by hand, then correct the wrong one |

Then look at it yourself:

- [ ] The figure has every number the kid needs, and none that gives the answer away.
- [ ] The stem says what the figure is ("The bar chart shows..."), and works for a kid who hears it described.
- [ ] Series and parts differ by a label or a key, and the stem never says "the blue one".
- [ ] It is our own: invented data and names, never redrawn from a book.
- [ ] Alternatives of a slot are equally hard: do not give one of them the figure and another only words.

## Example

```json
{
  "ref": "party-drinks",
  "type": "numeric",
  "stem_md": "The pie chart shows the drinks chosen at a party.\n\nWork out the angle marked $x$.",
  "answer_key": { "value": 110, "units": ["°"] },
  "solution_md": "The angles at the centre add up to $360^\\circ$. So $x = 360 - 160 - 90 = 110$.",
  "marks": 1,
  "calculator": false,
  "figure": {
    "kind": "pie",
    "title": "Drinks at a party",
    "scale": "sketch",
    "sectors": [
      { "name": "Water", "value": 160, "show": "angle" },
      { "name": "Juice", "value": 110, "text": "x" },
      { "name": "Milk", "value": 90, "show": "angle" }
    ]
  },
  "figure_check": { "measure": "sector_angle", "of": "Juice" }
}
```

`value` is the true size, which stays on the server. The phone gets the letter `x` and a sector that is drawn out of scale.
