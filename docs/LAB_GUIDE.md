# How to make a lesson lab

The whole method, so that any agent makes the same lab with the same quality. The owner approved this style on
30 December 2026 ([ADR 0156](adr/0156-plain-labs.md)); the labs of Level 8 chapters 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15 and 16 and of
Level 9 chapters 1 to 15 were made with it, and since January 2027 Level 7, chapter by chapter (chapters 1 to 3 so far). The short rules are in [`LESSON_RULES.md`](LESSON_RULES.md#lab); when this page and the code disagree, the code
wins, and you correct this page in the same pull request.

What the owner asked for, in short: like the recap labs, elegant and clear, no stories. Real questions on the lesson's
topic, all the corner cases and difficult cases, and a kid who knows at once what to do.

**A recap has one lab over all the lessons it covers** (owner's rule, 1 January 2027). Read the captions of its video and the
`covers` list of its `pack.json`: each topic the video teaches gets one step (3 or 4 steps), and the ten practice questions mix
them. Use other numbers than the labs of these lessons and the video. Examples: the recap labs `5-6`, `6-3`, `7-9` and `9-3`
(each `-part-2`) of Level 8; their touch test is `recaps.lesson-labs.spec.ts`.

**Nothing in the books is missing, the questions are ours** (owner's rule, 1 January 2027, [ADR 0190](adr/0190-nothing-in-the-books-is-missing.md)): a lab teaches what the
section of the learner's book teaches, all of it. More is fine. The tasks are written from our own topic list.

## 1. Before you start

1. `CLAUDE.md`, the [Lab rules](LESSON_RULES.md#lab), this page. Then play three finished labs and read their source:
   - `15-2-0a-area-of-a-parallelogram`: the approved model of the look (its own code, older than the kit)
   - `12-2-0a-sharing-in-a-ratio`: the model of how to write one today
   - `16-4-0b-pie-charts-find-the-total`: a step built round a drawing
2. **The goals of the section** in the learner's book of the level ("In this section you will", "I can"): they say what the lab must
   teach at least. The owner attaches the books to the chat; keep them outside the repository. Then close the book and work
   from our own topic list, notes, video script and quiz.
   Read the **title and summary in `pack.json`** before you write, not the folder's name: some lessons were renamed.
3. **What to do next**: `node tooling/labs/make/progress.mjs` shows the chapters, `progress.mjs 2` the lessons of one. The
   order is the owner's (`docs/WORK_ITEMS.md`, W438). One chapter is one branch and one pull request.
4. Level 9 is in the folders `101-` to `115-`. The [workbook map](labs/WORKBOOK_MAP.md) says which pages belong to which lesson of Levels 8 and 9.

## 2. Write the sheet from the topic

Write the sheet in your own folder, before the draft. Ask what a kid must be able to do after this lesson, and break that into
skills. Check the list against the goals of the section: nothing may be missing. One line for each:

| Column | What goes in |
| --- | --- |
| Skill | "Share an amount in a ratio of three parts" |
| The idea or the trap | "add the parts first; order of the names" |
| Lesson | which lesson of the chapter teaches it; each skill belongs to exactly one |
| Our question | **our own task, numbers, names, words and drawing** |

Every line of the sheet ends up in a lab: as a step, a task or a practice question. Choose the order yourself, by what a kid
needs first. Then add the cases kids get wrong: a zero, a minus, mixed units, an answer that is not whole, a shape upside down,
a length that is not needed, working backwards, a student's mistake to find.

**Never follow a published book or paper** for the questions: not its text, numbers, names or drawings, and also not its choice of
questions or their order. When the draft is finished, the originality review ([`LESSON_PACK.md`](LESSON_PACK.md#original-work))
compares it with both books: a goal that is missing, and a question that is too close.

## 3. The shape of every lab

| Part | Rule |
| --- | --- |
| Step 1 | Something to move, tap, build or turn. 2 or 3 tasks. The kid **finds** the idea; the rule is said afterwards |
| Step 2, sometimes 3 | 2 or 3 worked questions with the gaps in the line of working, one idea each |
| Practice | 10 questions: easy, then every kind on the sheet, then the special cases |
| How | One title and 3 short lines for each step, and for the practice |
| Words | 5 pairs: a key word or rule, and a few words |

A question has one short line that says what to do. It has a **hint** (the next move, never the answer), an **ok** line (why
it is right, in one line) and, for the 2 to 4 usual mistakes, **why** (what the kid did, and what to do). Write the usual mistakes
by doing each question wrong on purpose: forgot the half, took it twice, added, stopped too early, wrong order, wrong unit.

Language: a 12-year-old whose first language is not English. Short sentences, one idea in each, plain words, the lesson's
key words. No exclamation marks, no praise words, no story. "A student writes" for a mistake to find. Names are the kids' first
names of the app. No Arabic words in English letters. Each practice question stands alone, because a kid can jump to it: never "the
same spinner" without saying which.

## 4. Write the labs of a chapter in one draft

Write one draft file outside the repository, with a block for each lesson, then let the tool make the pages:

```sh
node tooling/labs/make/write-labs.mjs ../draft.js content/year-8/12-ratio-and-proportion "Level 8, Chapter 12" ratios
npx prettier --write content/year-8/12-*/*/lab.src.html
node tooling/labs/kit.mjs
```

```js
//// 12-2-0a-sharing-in-a-ratio
var DATA = Kit.data({
  title: 'Every block holds the same',
  intro: 'To share in a ratio, find out how much one part is.',
  deal: [ { q: 'Share 24 sweets in the ratio 3 : 1 : 2.', r: [3, 1, 2], names: ['Ali', 'Mona', 'Karim'], total: 24, ok: '...' } ],
  work: [ /* questions */ ],
  practice: [ /* questions */ ],
  end: 'You can share any amount in a ratio.',
  how: ['For every question', '...', '...', '...'],
  words: [['Parts', 'Add all the numbers in the ratio']],
});
run([
  Ratios.dealStep({ id: 'deal', tab: 'Deal', how: ['What to look for', '...', '...', '...'] }, DATA.deal),
  { id: 'work', tab: 'Work out', how: ['Three steps', '...', '...', '...'], rounds: DATA.work },
]);
```

`Kit.data({...})` holds **plain data only**: no function, no sum, no variable. The tests read it. After the first run, change
`lab.src.html` itself. Never edit `lab.html`.

### The kinds of question

| Kind | Fields |
| --- | --- |
| Type the answer | `parts`: texts and numbers in the order they are read. A number is a gap and its right answer: `['1.25 t = ', 1250, ' kg\nRatio: ', 5, ' : ', 2]`. `\n` starts a new line. `{ v: 3, up: 1 }` is a gap for a power; a number and then `{ v: 8, low: 1 }` are the top and the bottom of one fraction (the simplest form; an equal fraction gets its own message) |
| Choose one | `options`, and `a` the place of the right one, from 0. `why` is a list as long as `options`, with `''` at the right one |
| Choose several | `options`, and `a` a list of the right texts. `why` is an object: the wrong text and its reason |

**Order of the answers** (owner's rule, 30 December 2026): when nothing on the screen says which value goes in which box, every order is
right: write `any: true`. When the order matters, say it on the screen: give each box its name (`'Gina: ', 24, ' dollars\nHany: ', 48`).
`checkLab` fails on boxes without names that lack `any`. Boxes in a sequence that shows some of its terms (`'25, '`, box, `', '`, box) have their place already. The same holds for a list in a quiz: say the order in the question, or accept every
order.

**Place of the right option**: not always the first one, and not always the same one. Spread it over the places in a lab. The test refuses a lab with three or more such questions whose right options all stand at the same place.

With gaps, `why` is `[[[values], 'reason'], ...]` and `no` is what any other wrong answer gets. Also: `any: true` (any order),
`also` (other right answers), `neg: true` (a minus key; that pad has no decimal point), `eq` (a sum shown big), `pic` (a picture:
`['table', rows, title, cells to mark]`, or one of the kit part).

Text signs: `^{2}` a power, `[[3/4]]` a fraction, `{{3|−2}}` a column vector, `*x*` an italic letter, a digit and then U+0307 a recurring digit with its dot. Use `×`, `÷`, `−` and `°`, never `x`, `/`, `-`. From 10 000 up
write a space: `24 000`.

### Which step for which maths

| Kit part | Steps and pictures |
| --- | --- |
| `Lab` (always there) | `numberLine`, `dots`, `venn`, `pyramid`, `table`; `ui.board` tiles, `ui.mover` buttons, `ui.scene` a drawing, `ui.metrics` live numbers |
| `with charts`, `Charts` | bars, lines, pies, stem-and-leaf, scatter, tables; `sortStep`, `drawStep`, `scanStep`, `stemStep`, `outlierStep`, `totalStep`, `copyStep`, `chooseStep`, `axisStep`, `levelStep`, `orderStep` |
| `with shapes`, `Shapes` | flat shapes, trapezia, prisms, pyramids, nets; `groupStep`, `joinStep`, `halfStep`, `varyStep`, `partsStep` |
| `with ratios`, `Ratios` | bars of equal blocks; `simplifyStep`, `unitStep`, `dealStep`, `fairStep`, `groupStep`, `mixStep` |
| `with chances`, `Chances` | tables and trees; `barStep`, `gridStep`, `treeStep`, `trialStep` |
| `with circles`, `Circles` | circles, parts of circles and compound shapes (`draw`: a white piece is a hole); `sliceStep`, `growStep`, `edgeStep`, `signStep`, `tryStep` |
| `with units`, `Units` | a ladder of units, T to n; `ladderStep` |
| `with charts pairs`, `Pairs` | frequency polygons (`poly`), scatter graphs with a line (`dots`), back-to-back stem-and-leaf (`back`); `pointStep`, `fitStep`, `backStep`, `placeStep`. It builds on `charts`, so write both names |
| `with algebra`, `Algebra` | shapes with words (`figure`), a bracket in boxes (`boxes`); `chainStep`, `valueStep`, `billStep`, `moveStep`, `boxStep`, `collectStep`, `balanceStep`, `roundStep` |
| `with intervals`, `Intervals` | open and closed circles on a number line (`line`); `rayStep`, `fitStep` |
| `with decimals`, `Decimals` | decimals in columns, a line with tenths (`scale`), a point that moves, a bar in pieces; `orderStep`, `pointStep`, `piecesStep`, `sizeStep`, `pairStep`. For shapes too, write `algebra decimals` |
| `with sequences`, `Sequences` | a function machine (`machine`), square patterns of dots (`dots`); `jumpStep` (first and second differences), `runStep` (a rule, also backwards), `fitStep` (an *n*th term), `mapStep` (all inputs of an output). For `Algebra.chainStep` too, write `algebra sequences` |
| `with chances events`, `Events` | balls (`balls`), a tree with probabilities (`branches`), spinners (`spinners`), relative frequency (`graph`); `eitherStep` (A or B), `givenStep` (does it change the chance), `branchStep`, `settleStep` (many trials). The throws come from `chances`, so write both names |
| `with bearings`, `Bearings` | a map with north arrows, in centimetres (`map`); `drawStep` (turn and draw to scale), `crossStep` (two bearings), `homeStep` (the way back), `aimStep` (turn from north until the line points to the other place, there or back) |
| `with plane`, `Plane` | a coordinate grid with shapes, points, rays and a mirror line (`grid`); `alongStep` (a part of a line), `moveStep` (one transformation after another), `matchStep` (describe a transformation or an enlargement), `sizeStep` (perimeter and area), `cornerStep` (enlarge corner by corner); the diagonal lines are `['flip', 'd', 1]` for *y* = *x* and `['flip', 'd', -1]` for *y* = −*x* |
| `with shapes solids`, `Solids` | a prism with any end, half of a cylinder too, with slices and cutting planes (`block`), a cylinder (`tin`) and its net (`tinNet`), a pyramid on any polygon (`spire`), all pictures of `Shapes`; `sliceStep` (area of the end, then slices), `tinStep` (change radius or height), `askStep` (a solid or net with one question after another), `planeStep` (is it a plane of symmetry?) |
| `with graphs`, `Graphs` | axes with any scale, lines and graphs with several parts (`graph`), three small graphs without numbers (`minis`), a jar (`jar`); `plotStep` (a line point by point), `pickStep` (which points fit), `climbStep` (across and up: gradient or speed), `lineStep` (turn and lift a line), `rideStep` (a point that runs along the graph), `pourStep` (fill a jar) |
| `with equations`, `Equations` | `scaleStep` (two bars of the same length, the letter in both), `shareStep` (a letter below the line: into how many pieces?), `flipStep` (the same to both numbers: does the sign turn?); the pictures of `algebra` and `intervals` when they come before it |
| `with places`, `Places` | `moveStep` (× or ÷ 0.1 and 0.01: what is it the same as, then the digits move in a place table), `roundStep` (significant figures, digit by digit); numbers are text, because their zeros matter |
| `with powers`, `Powers` | `placeStep` (which kind of number? any groups), `squeezeStep` (a square or cube root between two integers, then the nearer one), `formStep` (standard form: move the point and count), `downStep` (powers down past 1), `cancelStep` (factors on top and below), `signStep` (powers of a negative number) |
| `with algebra products`, `Products` | `factorStep` (a product of powers as rows of factors), `gridStep` (two brackets in a grid: four products, then the like terms), `barStep` (two algebraic fractions cut into the same parts), `undoStep` (a formula as a machine, undone from its last step). `Powers.cancelStep` takes a letter too: write `algebra powers products` |
| `with changes`, `Changes` | `changeStep` (percentage changes one after the other, with the multiplier of each), `yearStep` (the same change every year until it passes a line), `boundStep` (the bounds of a rounded number on a number line). `Places.powerStep` moves the digits for any power of 10 |
| `with angles`, `Angles` | drawings with real angles and lengths (`fig`); `chaseStep` (one angle after another, with its reason), `cutStep` and `turnStep` (interior and exterior angles of a polygon), `roundStep` (regular polygons round a point), `buildStep` (ruler and compasses, step by step), `squareStep` (the three squares of Pythagoras). Test the drawings with `tooling/labs/angle-check.mjs`: every number in a drawing must be its real size |
| `with charts surveys` | `kit/surveys.js`: `Surveys` | measure more and more people (`gatherStep`), choose a sample from a crowd (`crowdStep`), share a sample between groups (`quotaStep`), find the words that push (`mendStep`), open a graph that shows only a part (`windowStep`), a picture that grows both ways (`iconStep`); pictures `run`, `icons` |
| `with fractions`, `Fractions` | `primeStep` (does the decimal end? cancel, then the primes of the denominator), `divideStep` (a division digit by digit with its remainders), `blockStep` (a recurring decimal from a block you know), `orderStep` (what comes first in a calculation), `crossStep` (two fractions that cancel, also a division: `turn`), `partStep` (a decimal as a part of a bar), `wayStep` (one calculation in two ways); picture `bar`. The tests use `fraction-check.mjs`: exact fractions |
| `with graphs curves`, `Curves` | `pairStep` (all pairs that fit an equation with two letters), `axesStep` (a line from where it crosses the axes), `curveStep` (a curve with a square, point by point), `turnStep` (an equation turned to *y* = line by line), `phaseStep` (what happens in the red part of a graph); picture `curve`. `Graphs.rideStep` with two lines finds a crossing |
| `with proportions`, `Proportions` | `blockStep` (which parts of a ratio is the given amount? then one part), `sameStep` (two amounts, both × or ÷ by the same number), `areaStep` (two amounts whose product stays, as a rectangle) |
| `with angles builds`, `Builds` | `swingStep` (a line turns through one line or two parallel ones), `outerStep` (an exterior angle and its two far angles), `equalStep` (points equally far from two points or two arms), `armsStep` (compass arcs that meet, also with a right angle). For ruler and compasses in words use `Angles.buildStep` |
| `with charts samples` | `kit/samples.js`: `Samples` | tap the data that each question needs (`planStep`), look between two values for the kind of data (`betweenStep`), put results into the rows of a tally chart (`tallyStep`), draw numbers by chance (`drawStep`), take every *k*th name (`jumpStep`), compare one sample after another (`againStep`); picture `tally` |
| `with fractions mixed` | `kit/mixed.js`: `Mixed` | put the dots on a recurring decimal (`dotStep`), put fractions in order on a line (`rankStep`), open a whole to subtract (`openStep`), split an area for a mixed number (`areaStep`), fill a fraction into wholes (`fitStep`), cut two bars alike (`cutStep`), pair numbers that make a whole (`wholeStep`) |
| `with figures` (also `angles circles figures`) | `kit/figures.js`: `Figures` | fold a shape along a line (`foldStep`), turn it once round (`spinStep`), change a parallelogram until it has the name (`bendStep`), walk down the family of quadrilaterals (`treeStep`), a drawing with one question after another (`askStep`), roll a wheel once round (`rollStep`), change a circle for a circumference in terms of π (`sizeStep`), bend a wire into a circle (`wireStep`), change the base of a prism or pyramid and count (`growStep`), draw a view of a building of cubes (`viewStep`), draw a view to scale (`scaleStep`); pictures `shape`, `tree`, `ring`, `tower`, `cubes`, `views`, `box`, and those of `angles` and `circles` when they come before it |
| `with powers algebra sequences patterns` | `Patterns.nextStep`, `.buildStep`, `.seekStep`, `.matchStep` | the next terms one by one, patterns of matches and dots that grow, "is this number a term?" on a line, a function that fits a table of pairs; picture `grow`; it keeps the pictures of the sequences part |
| `with powers changes percents` | `Percents.pieceStep`, `.riseStep`, `.shiftStep` | a percentage built from easy pieces, an increase or a decrease on a bar, a change until it is the percentage asked for |
| `with powers plane moves` | `Moves.putStep`, `.halfStep` | the image of a shape, corner by corner, for every transformation of the grid part (the reason for a wrong place comes by itself); the middle of a line, or its other end |
| `with powers integers` | `Integers.walkStep`, `.downStep`, `.meetStep`, `.pairStep`, `.commonStep`, `.testStep`, `.sideStep` | a walk on the number line for + and −, products that go down past zero, two lists of multiples that meet, factor pairs in order, the factors two numbers share, divisibility tests, a square or a cube that grows; pictures `square`, `cube` |

The comment above each step in `tooling/labs/kit/<part>.js` says what its data is. **A chapter with its own kind of drawing gets a
new part**, not code copied into its labs: `kit/<name>.js` and `.css`, the name in `EXTRAS` of `kit.mjs` and in `NAMES` of
`make/write-labs.mjs`, a row in this table. `ratios.js` is the one to copy. A step is `{ start(), draw(ui, s), tap, drag }`: `start` gives
its state, `draw` draws it all again after every tap, `Lab.finish` ends a task. Give every button a spoken name.

A drawing is made from its real numbers, never by eye. What moves is what the kid must notice.

## 5. The number test

`lab.test.mjs` beside each lab. `checkLab` reads the lab's data, puts each answer back into its question, and fails when an answer
is not proved. See what it cannot read, and work that out in `hand`:

```sh
node tooling/labs/make/list-questions.mjs content/year-8/12-ratio-and-proportion 12-2-0a
```

- In `hand`, **work the answer out from the question's numbers**, by another way than the lab's text when there is one (an area
  from the corners of the drawing, a probability by listing all the outcomes). Never copy the answer in, except for a choice in words, which
  you decide by reading it again.
- **Algebra proves itself**: `tooling/labs/algebra-check.mjs` reads the text signs as maths. `proved` works out every "Expand", "Factorise",
  "Solve" and "Find ... when ..."; `same` compares two expressions, `onlyOne` and `onlyTrue` test all the options of a question,
  `sameRange` two inequalities. Use it for every question with a letter
- **Sequences prove themselves**: `tooling/labs/sequence-check.mjs` runs a rule in words (`ruled`, `run`), reads an *n*th term (`fits`,
  `termsOf`), names the kind of a sequence (`kind`) and runs the machine of a picture (`outputs`, `machine`).
- **Maps and grids**: `tooling/labs/plane-check.mjs` reads the points of a question (`points`) and does bearings, reflections, turns
  and enlargements on its own.
- **Solids**: `tooling/labs/solid-check.mjs` works out volumes and surface areas, reflects every corner in a plane (`mirrors`) and
  counts the planes of symmetry (`planes`).
- **Graphs**: `tooling/labs/graph-check.mjs` reads a function from the words of a question (`rule`), and works out points, gradients,
  crossings, graphs with several parts and jars on its own.
- Test the step's tasks too: the goal can be reached, exactly once; the numbers in its `ok` text are right.
- Test that the thing can exist: a pyramid that stands, a net that folds, a sloping side as long as it says, a hidden length that
  the drawing really has.
- **Change the numbers of the lab, one at a time: the test must fail each time**: `node tooling/labs/make/mutate.mjs <chapter folder>`. It puts every
  lab back. A number that it names as missed is not read by the test: read it from the question.

`node --test content/year-8/<chapter>/*/lab.test.mjs tooling/labs/*.test.mjs`

## 6. The touch test

One spec for a chapter, `apps/web/e2e/<name>.lesson-labs.spec.ts`; copy `ratio-proportion.lesson-labs.spec.ts`. The questions
play themselves from the lab's data (`playQuestions`, `playPractice`): the hint, every usual mistake with its reason, the right answer. You
write only the moving steps, with a wrong move first. It takes the place of the old story specs of these lessons: find them with `grep -l`
for the lab slugs, and remove a spec only when it names no other lab. Raise the number in `labs.spec.ts` when a lab is new.

```sh
node tooling/labs/labs.mjs                                  # packs the labs into both apps; commit, never print
bash tooling/lessons/walk-lab.sh ratio-proportion           # 360 points and tablet size
```

When you change `plain.js` or `plain.css`, walk the specs of **all** plain chapters.

## 7. Look at every view

```sh
node tooling/labs/make/look.mjs content/year-8/<chapter>/<lesson>/lab.html <folder outside the repository>
node tooling/labs/make/look.mjs <same lab.html> <folder> "0:0:Longer*6" "0:2:Move right*3"
```

It also opens every tab with the phone's text at twice its size and says so when a view is then too wide.

The first makes sheets of every tab, task and question; the second shows a step after some taps. **Open the pictures and look at each
view**: the tests passed while all of these were wrong.

- A label on a line, on another label, or cut off; a label nearer to the wrong side
- A drawing that does not show what the text says, or a shape that looks impossible
- A unit or a comma alone on a new line: use `\n` in `parts`; a ratio or a sum broken in two
- `*V*` or another sign shown as typed
- `3 : 1 : 2 = 6 parts`: an equals sign between things that are not equal
- An English sentence that nobody would say; read all of them once more, slowly
- The answer already on the screen, in the drawing or in the question before

### Whole chapters only

Owner's rule, 31 December 2026: when you work on a chapter, make the labs of **all** its lessons in one go, also the lessons that have no lab
yet. Never one or two lessons of a chapter, not even to replace an old lab.

### What went wrong before

Each line is a mistake that reached a finished lab or a phone. Read them before you write, and again before you release.

- **One order only.** The kid typed 8, 6 and 10, and the lab wanted 8, 10 and 6. Rule: section 4, "Order of the answers"
- **A right answer that cannot be typed.** The number pad takes 8 signs: 1 000 000 000 does not fit. `checkLab` refuses it, in answers and in mistakes
- **The lab says "done" too early.** A line of best fit was accepted with 8 points above and 2 below, while the text beside it said "as many above as below".
  What the lab accepts must agree with what it teaches. Test every place where the step can end
- **A task without an action.** "Halfway between 3 and 3.2 is not 3.2" is a remark. Write what to do: "Where does the point of the dark bar stand?", and mark
  the thing it speaks about in the drawing
- **A question that leans on another one** or on a story: "Tea fell on one leaf". Say what is known and what to find
- **A unit that needs a second sum**, such as a price axis in tens of dollars, when the question is about something else
- **Signs in a drawing.** `*r*` and `^{2}` work in texts, not in a drawing: there write `r`
- **Equal on both sides, said twice**: "6π + 12 = 6π + 12 cm"
- **An expression broken over two lines**: `7*w* −` and `4` below. The kit keeps a bracket, `*x* = 4` and `*w* − 4` together; a tile for several
  answers needs `cols: 2` when its text is long
- **"1 tens"**: read each message with 0, 1 and 2 in it

Kept on one line by the kit: a number and its unit, 1 000 000, a ratio, 120 ≤ m < 130, (5, 13). Add a new kind in `text()` of `plain.js` and in `shown()`
of `plain-lab.ts`, together.

**When the owner reports a mistake in one lab**: look for the same mistake in every lab, the recap labs and the quizzes; fix them all in one pull request; make a
check that refuses it from now on (`plain-check.mjs`); write it in this list the same day; tell the owner what else had it.

## 8. Quality bar

Say yes to each before the pull request. This is what makes two labs by two agents the same.

- [ ] A kid of 12 knows within three seconds what to do on every view
- [ ] Step 1 is something to move, and the kid finds the idea there
- [ ] Every line of the sheet is in a lab; at least 3 special cases in each practice; one mistake to find
- [ ] Every question has a hint, an ok line and reasons for its usual mistakes
- [ ] Every goal of the section in the learner's book is taught; the originality review found no task, number, name, sentence, drawing or order of questions taken from a published book
- [ ] Every answer proved or worked out again; one changed number made the test fail
- [ ] Played by touch at both sizes; every view looked at
- [ ] Boxes without names pass in any order; the end of each step agrees with its text; the list above read once more
- [ ] The lesson's README has its Lab line: title, steps, "Our own numbers and words"

## 9. Release

1. `bash tooling/lessons/precheck.sh`: all lines `ok`.
2. Rebase on `origin/main`, push, and **check that the branch on GitHub is your commit** (`git ls-remote origin <branch>`): a quiet push can
   fail. Open the pull request with `gh api` (`CLAUDE.md`, "How to work").
3. `bash tooling/lessons/gate.sh <head sha> <commit production must contain> 20`. Merge only on `GO`, squash, with the head's sha.
4. The rest goes by itself: test server, app update for test, then "Publish lessons to production" and "App update: update production".
   Follow both to the end. When another pull request merged after yours, its release carries your labs: check that its commit contains yours.
5. A check that fails on main in a file you did not touch: read the log first. A time limit that passed on your branch may be run once more
   (`gh run rerun <id> --failed`). Never change a limit or a test to get green.
6. Tell the owner in a few lines: what is live, what was not tried (a real phone), and which of the lessons kids do not see yet. A kid sees a
   lesson only when it has a video, notes, a quiz and a lab ([ADR 0137](adr/0137-complete-lessons-only.md)).
   When you work in a chat with the owner, a private page with the chapter's labs to play is a good way to show them.

## 10. Never

- Never plan or write from a published book or an exam paper, and never commit or paste anything from one
- Never change a recap lab that is there, except for a mistake the owner asks to have fixed (a recap without one gets one lab over all its lessons, see the top of this page); never delete an old lab from history: a new one replaces the file
- Never edit `lab.html` or a `*.generated.ts` file, and never print one
- Never bring back a story, a character, a timer, points or confetti
- Never say a lab is finished when its views were not looked at
