# Workbook map for the lesson labs

Which pages of the owner's two workbooks a lab is made from. The method is in
[`docs/LAB_GUIDE.md`](../LAB_GUIDE.md); this page only says where to look.

- **The books are not in this public repository and never may be**: no page, no picture, no sentence, no
  list of the book's numbers. The owner attaches the two PDFs to the chat. If you do not have them, stop
  and ask. Never write a lab from memory or from this page alone.
- **Pages are pages of the PDF**, the printed number plus 1. The last page can be the first page of the next exercise.
  `bash tooling/labs/make/workbook.sh <PDF> 12.2 <folder outside the repository>` gives the text and the pictures.
- **All folders are under `content/year-8/`.** Learner 9 is in the folders `101-` to `115-`: Learner 9 chapter 7 is
  `107-shapes-and-measurements`, and its lesson folders start with `7-`. Their lab slugs start with `y8-` too.
- **The last two columns are a start, not the sheet.** Where a chapter is done, the lab itself is the record. For the
  others they are ideas from the topic; the workbook decides, and every kind of question in it must be covered.
- What is done today: `node tooling/labs/make/progress.mjs`.

## Learner 8

| Exercise | PDF pages | Lessons | A first step to start from | Special cases to look for |
| --- | --- | --- | --- | --- |
| 1.1 | 8 to 10 | `1-1-0a-factors`<br>`1-1-0b-multiples`<br>`1-1-0c-prime-numbers`<br>`1-1-0d-prime-factors`<br>`1-1-0e-highest-common-factor`<br>`1-1-0f-lowest-common-multiple` | done: play it | done: `list-questions.mjs` |
| 1.2 | 10 to 12 | `1-2-0a-multiplying-integers`<br>`1-2-0b-dividing-integers`<br>`1-2-0c-order-of-operations-with-integers` | done: play it | done: `list-questions.mjs` |
| 1.3 | 12 to 13 | `1-3-0a-squares-and-square-roots`<br>`1-3-0b-cubes-and-cube-roots`<br>`1-3-0c-types-of-number` | done: play it | done: `list-questions.mjs` |
| 1.4 | 13 to 15 | `1-4-0a-powers-and-the-zero-index`<br>`1-4-0b-multiplying-powers`<br>`1-4-0c-dividing-powers` | done: play it | done: `list-questions.mjs` |
| 2.1 | 15 to 19 | `2-1-0a-writing-expressions`<br>`2-1-0b-order-of-operations-in-expressions` | tiles for *x* and 1 build the expression | order words (3 less than *x*), brackets first, two letters |
| 2.2 | 19 to 23 | `2-2-0a-substituting-into-formulae`<br>`2-2-0b-writing-a-formula`<br>`2-2-0c-changing-the-subject` | put a number into the formula and watch each part | negative numbers, squares, subject of the formula |
| 2.3 | 23 to 27 | `2-3-0a-expanding-a-bracket`<br>`2-3-0b-expanding-and-simplifying` | a rectangle split into parts | minus outside the bracket, a letter outside, collect like terms after |
| 2.4 | 27 to 30 | `2-4-0a-factorising` | the same rectangle, backwards | highest factor first, a letter as the factor, checking by expanding |
| 2.5 | 30 to 36 | `2-5-0a-solving-equations`<br>`2-5-0b-equations-with-brackets`<br>`2-5-0c-writing-equations` | a balance or a chain of steps undone | letter on both sides, brackets, negative and fraction answers, a word problem |
| 2.6 | 36 to 41 | `2-6-0a-inequalities-on-a-number-line`<br>`2-6-0b-two-sided-inequalities`<br>`2-6-0c-joining-inequalities` | the point and arrow on a number line | open or closed point, letter on the right side, whole numbers that fit, multiplying by a minus |
| 3.1 | 41 to 44 | `3-1-0a-multiplying-by-0-1-and-0-01`<br>`3-1-0b-dividing-by-0-1-and-0-01` | digits that move in a place table | × 0.1 makes smaller, ÷ 0.1 makes bigger, which operation was it |
| 3.2 | 44 to 48 | `3-2-0a-significant-figures` | a number between two marks on a line | a 9 that rounds up, zeros that count, one significant figure below 1 |
| 4.1 | 48 to 51 | `4-1-0a-ordering-decimals` | decimals on a line that zooms | different numbers of places, negative decimals, mixed units |
| 4.2 | 51 to 55 | `4-2-0a-multiplying-decimals`<br>`4-2-0b-using-a-known-product` | estimate, whole numbers, then the point | zeros at the end, two decimals, a minus |
| 4.3 | 55 to 59 | `4-3-0a-dividing-by-a-decimal`<br>`4-3-0b-bigger-or-smaller-after-dividing` | multiply both by 10 until the divisor is whole | a remainder that goes on, dividing by less than 1 gives more |
| 4.4 | 59 to 63 | `4-4-0a-making-decimal-calculations-easier` | split or swap to an easier sum | which way is easy, factors, brackets |
| 5.1 | 63 to 66 | `5-1-0a-vertically-opposite-angles`<br>`5-1-0b-angles-and-parallel-lines` | turn a line and see equal angles stay equal | not parallel, several angles, reasons in words |
| 5.2 | 66 to 68 | `5-2-0a-the-exterior-angle-of-a-triangle` | move a corner, the exterior angle follows | isosceles triangle, algebra, two triangles |
| 5.3 | 68 to 70 | `5-3-0a-the-perpendicular-bisector`<br>`5-3-0b-the-angle-bisector`<br>`5-3-0c-triangles-from-three-sides`<br>`5-3-0d-triangles-from-sides-and-angles`<br>`5-3-0e-right-angled-triangles` | compass arcs one after another | arcs too small, 60° and 30°, a perpendicular from a point |
| 6.1 | 70 to 72 | `6-1-0a-planning-an-investigation`<br>`6-1-0b-types-of-data`<br>`6-1-0c-collecting-the-data`<br>`6-1-0d-grouping-data` | sort questions into kinds of data | continuous or discrete, class widths, a bad question |
| 6.2 | 72 to 75 | `6-2-0a-population-and-sample`<br>`6-2-0b-random-samples`<br>`6-2-0c-systematic-samples`<br>`6-2-0d-comparing-sampling-methods`<br>`6-2-0e-does-the-sample-support-the-conjecture` | take a sample and compare it | biased samples, too small, time and cost |
| 7.1 | 75 to 78 | `7-1-0a-fractions-to-decimals`<br>`7-1-0b-recurring-decimals` | long division that repeats | terminating or recurring, dot notation, order with decimals |
| 7.2 | 78 to 81 | `7-2-0a-ordering-fractions` | bars cut into the same number of parts | equal fractions, more than 1, negative fractions |
| 7.3 | 81 to 85 | `7-3-0a-subtracting-mixed-numbers` | take whole parts, then exchange one whole | the second fraction is bigger, different denominators, estimates |
| 7.4 | 85 to 89 | `7-4-0a-multiplying-by-a-mixed-number` | copies of a mixed number | improper form or in two parts, simplify first |
| 7.5 | 89 to 93 | `7-5-0a-dividing-by-a-fraction` | how many parts fit | answers bigger than the start, answers that are not whole, a mixed divisor |
| 7.6 | 93 to 97 | `7-6-0a-adding-and-subtracting-fractions`<br>`7-6-0b-reordering-to-make-wholes`<br>`7-6-0c-the-distributive-law-with-fractions` | cancel before you multiply | split, factors, doubling and halving |
| 8.1 | 97 to 103 | `8-1-0a-symmetry-of-regular-polygons`<br>`8-1-0b-properties-of-quadrilaterals`<br>`8-1-0c-the-family-of-quadrilaterals` | answer yes or no until one shape is left | hierarchy (a square is a rectangle), lines and orders of symmetry |
| 8.2 | 103 to 106 | `8-2-0a-parts-of-a-circle-and-pi`<br>`8-2-0b-the-circumference-formula`<br>`8-2-0c-diameter-from-circumference`<br>`8-2-0d-perimeter-of-part-of-a-circle` | roll a circle along a line | radius or diameter given, backwards, half circles with their straight side |
| 8.3 | 106 to 113 | `8-3-0a-faces-edges-and-vertices`<br>`8-3-0b-plans-and-elevations`<br>`8-3-0c-views-to-scale` | look at the solid from three sides | hidden cubes, Euler, scale |
| 9.1 | 113 to 117 | `9-1-0a-term-to-term-rules`<br>`9-1-0b-two-step-rules` | a machine that uses the last term | negative and fraction rules, two steps, working backwards |
| 9.2 | 117 to 121 | `9-2-0a-sequences-from-patterns` | patterns that grow, first position then term | rules with a minus, patterns with a fixed part |
| 9.3 | 121 to 124 | `9-3-0a-using-the-nth-term`<br>`9-3-0b-finding-the-nth-term`<br>`9-3-0c-is-it-a-term` | type the position, read the term | is this number in the sequence, decreasing sequences |
| 9.4 | 124 to 131 | `9-4-0a-function-machines`<br>`9-4-0b-inverse-functions`<br>`9-4-0c-finding-the-function` | a function machine and its map | inverse, two steps, fractions |
| 10.1 | 131 to 133 | `10-1-0a-percentage-increase-and-decrease`<br>`10-1-0b-a-change-as-a-percentage` | a bar of 100% that grows or shrinks | more than 100%, finding the change in %, compare two changes |
| 10.2 | 133 to 136 | `10-2-0a-using-a-multiplier` | one multiplier instead of two steps | decrease multipliers, backwards to the start, two changes after each other |
| 11.1 | 136 to 138 | `11-1-0a-writing-a-function`<br>`11-1-0b-using-a-function` | cost as a fixed part and a part for each | which one is the fixed part, units |
| 11.2 | 138 to 141 | `11-2-0a-plotting-a-straight-line-graph`<br>`11-2-0b-horizontal-and-vertical-lines`<br>`11-2-0c-graphs-from-real-life` | put points on the grid until they line up | negative *x*, *x* + *y* = c, a wrong point to find |
| 11.3 | 141 to 144 | `11-3-0a-gradient`<br>`11-3-0b-y-mx-c` | turn and lift a line | negative and fraction gradient, *y* = c, equations not solved for *y* |
| 11.4 | 144 to 148 | `11-4-0a-graphs-with-several-parts`<br>`11-4-0b-speed-from-a-distance-time-graph`<br>`11-4-0c-a-fixed-charge-and-a-rate`<br>`11-4-0d-the-shape-of-a-graph` | a point that travels along the graph | flat parts, two lines that cross, steepness is speed |
| 12.1 | 148 to 152 | `12-1-0a-simplifying-ratios`<br>`12-1-0b-ratios-with-different-units`<br>`12-1-0c-ratios-with-decimal-numbers` | done: play it | done: `list-questions.mjs` |
| 12.2 | 152 to 155 | `12-2-0a-sharing-in-a-ratio`<br>`12-2-0b-sharing-in-the-same-ratio` | done: play it | done: `list-questions.mjs` |
| 12.3 | 155 to 160 | `12-3-0a-ratio-and-direct-proportion`<br>`12-3-0b-comparing-proportions` | done: play it | done: `list-questions.mjs` |
| 13.1 | 160 to 163 | `13-1-0a-complementary-events`<br>`13-1-0b-equally-likely-outcomes`<br>`13-1-0c-lists-and-tree-diagrams` | done: play it | done: `list-questions.mjs` |
| 13.2 | 163 to 166 | `13-2-0a-experimental-probability` | done: play it | done: `list-questions.mjs` |
| 14.1 | 166 to 172 | `14-1-0a-three-figure-bearings`<br>`14-1-0b-back-bearings` | turn from north | three figures, bearings back, angles outside the drawing |
| 14.2 | 172 to 175 | `14-2-0a-the-midpoint-of-a-line-segment` | drag the end, the middle follows | negative numbers, backwards to the other end |
| 14.3 | 175 to 179 | `14-3-0a-translating-shapes` | slide with a vector | order of the numbers, back again, two after each other |
| 14.4 | 179 to 185 | `14-4-0a-reflecting-shapes`<br>`14-4-0b-reflecting-in-y-equals-x` | fold over the line | sloping mirror lines, shapes that cross the line, *y* = *x* |
| 14.5 | 185 to 189 | `14-5-0a-rotating-shapes`<br>`14-5-0b-describing-rotations` | turn round the centre | centre outside the shape, clockwise or not, find the centre |
| 14.6 | 189 to 194 | `14-6-0a-enlarging-from-a-centre` | rays from the centre | centre inside, find the centre and the factor, areas |
| 15.1 | 194 to 198 | `15-1-0a-miles-and-kilometres` | done: play it | done: `list-questions.mjs` |
| 15.2 | 198 to 203 | `15-2-0a-area-of-a-parallelogram`<br>`15-2-0b-area-of-a-trapezium`<br>`15-2-0c-trapezium-easy-order-estimates-and-units` | done: play it | done: `list-questions.mjs` |
| 15.3 | 203 to 207 | `15-3-0a-volume-of-a-triangular-prism`<br>`15-3-0b-a-missing-length-from-a-volume`<br>`15-3-0c-compound-prisms-and-equal-volumes` | done: play it | done: `list-questions.mjs` |
| 15.4 | 207 to 211 | `15-4-0a-surface-area-of-a-triangular-prism`<br>`15-4-0b-surface-area-of-a-pyramid` | done: play it | done: `list-questions.mjs` |
| 16.1 | 211 to 215 | `16-1-0a-frequency-diagrams`<br>`16-1-0b-frequency-diagrams-measured-data` | done: play it | done: `list-questions.mjs` |
| 16.2 | 215 to 220 | `16-2-0a-time-series-graphs`<br>`16-2-0b-time-series-graphs-compare-and-estimate` | done: play it | done: `list-questions.mjs` |
| 16.3 | 220 to 223 | `16-3-0a-stem-and-leaf-diagrams`<br>`16-3-0b-stem-and-leaf-diagrams-the-best-average` | done: play it | done: `list-questions.mjs` |
| 16.4 | 223 to 228 | `16-4-0a-comparing-pie-charts`<br>`16-4-0b-pie-charts-find-the-total` | done: play it | done: `list-questions.mjs` |
| 16.5 | 228 to 232 | `16-5-0a-choosing-a-chart`<br>`16-5-0b-misleading-graphs`<br>`16-5-0c-choosing-a-chart-change-links-and-groups` | done: play it | done: `list-questions.mjs` |
| 16.6 | 232 to 238 | `16-6-0a-comparing-with-averages-and-range`<br>`16-6-0b-using-statistics-choose-the-average` | done: play it | done: `list-questions.mjs` |

## Learner 9

| Exercise | PDF pages | Lessons | A first step to start from | Special cases to look for |
| --- | --- | --- | --- | --- |
| 1.1 | 8 to 10 | `1-1-0a-rational-and-irrational-numbers`<br>`1-1-0b-estimating-roots` | squares of whole numbers beside a root | roots that are whole, cube roots, sum of two irrational numbers |
| 1.2 | 10 to 12 | `1-2-0a-standard-form-for-large-numbers`<br>`1-2-0b-standard-form-for-small-numbers` | move the point and count | a first number of 10 or more, small numbers, compare and order |
| 1.3 | 12 to 14 | `1-3-0a-negative-indices`<br>`1-3-0b-index-laws` | a table of powers downwards | zero and negative indices, dividing by a negative power, brackets |
| 2.1 | 14 to 18 | `2-1-0a-substituting-into-expressions` | put numbers in, step by step | negative squared, cubes, counter-examples |
| 2.2 | 18 to 24 | `2-2-0a-expressions-with-powers-and-several` | perimeter and area from the sides | fractions of an expression, two ways that are equal |
| 2.3 | 24 to 27 | `2-3-0a-index-laws-in-algebra` | write the factors out | different letters, numbers in front, power of a power |
| 2.4 | 27 to 30 | `2-4-0a-expanding-two-brackets` | a rectangle in four parts | two minus signs, squares, difference of two squares |
| 2.5 | 30 to 34 | `2-5-0a-algebraic-fractions` | bars with a letter | the same denominator first, cancel only factors |
| 2.6 | 34 to 38 | `2-6-0a-deriving-formulae`<br>`2-6-0b-rearranging-formulae` | a chain of steps undone | squares and roots, letter in two places in words |
| 3.1 | 38 to 42 | `3-1-0a-powers-of-10` | digits that move | negative powers, multiply to get smaller |
| 3.2 | 42 to 46 | `3-2-0a-estimating-with-decimals`<br>`3-2-0b-decimals-and-negative-numbers` | whole numbers, then the point | estimate, dividing by less than 1 |
| 3.3 | 46 to 51 | `3-3-0a-compound-percentages` | a multiplier again and again | up then down is not the start, more than two years |
| 3.4 | 51 to 56 | `3-4-0a-upper-and-lower-bounds` | the part of the line that rounds to the number | upper bound is not in it, bounds of a sum and of an area |
| 4.1 | 56 to 60 | `4-1-0a-the-unknown-on-both-sides`<br>`4-1-0b-equations-with-fractions` | a balance with the letter on both sides | brackets, fractions, a letter below the line |
| 4.2 | 60 to 64 | `4-2-0a-simultaneous-equations` | two bars, or two lines that cross | add or subtract, multiply one first, negative answers |
| 4.3 | 64 to 67 | `4-3-0a-solving-inequalities`<br>`4-3-0b-multiplying-by-a-negative`<br>`4-3-0c-solving-two-sided-inequalities` | two signs on one number line | multiply by a minus, letter on both sides, whole numbers that fit |
| 5.1 | 67 to 69 | `5-1-0a-calculating-angles` | follow the angles through a drawing | reasons in words, algebra, parallel lines with triangles |
| 5.2 | 69 to 72 | `5-2-0a-interior-angles-of-polygons` | cut a polygon into triangles | find the number of sides, one angle missing, not regular |
| 5.3 | 72 to 73 | `5-3-0a-exterior-angles-of-polygons` | walk round the polygon: 360° | angles that no regular polygon has, tiling |
| 5.4 | 73 to 75 | `5-4-0a-constructing-60-and-30`<br>`5-4-0b-constructing-45`<br>`5-4-0c-regular-polygons-in-a-circle` | compass arcs in order | inside a circle, 45° and 30° |
| 5.5 | 75 to 78 | `5-5-0a-finding-the-hypotenuse`<br>`5-5-0b-finding-a-shorter-side` | squares on the three sides | the longest side or a short one, is it right-angled, isosceles, ladder problems |
| 6.1 | 78 to 79 | `6-1-0a-testing-predictions` | take a sample and compare | which sample is fair, why a prediction fails |
| 6.2 | 79 to 82 | `6-2-0a-biased-samples`<br>`6-2-0b-biased-questions`<br>`6-2-0c-a-sample-in-proportion`<br>`6-2-0d-misleading-conclusions` | change the question or the sample | leading questions, when and where people are asked |
| 7.1 | 82 to 87 | `7-1-0a-the-area-of-a-circle`<br>`7-1-0b-exact-answers-and-working-backwards`<br>`7-1-0c-area-of-part-of-a-circle` | a circle cut into slices | diameter given, exact answers with π, backwards, part of a circle |
| 7.2 | 87 to 93 | `7-2-0a-areas-of-compound-shapes`<br>`7-2-0b-shaded-areas-in-terms-of-pi` | put parts on or take them away | overlap, shaded part, answers with π |
| 7.3 | 93 to 98 | `7-3-0a-large-and-small-units`<br>`7-3-0b-converting-large-and-small-units` | steps of 1000 on a ladder | tonnes, light and data units, standard form |
| 8.1 | 98 to 101 | `8-1-0a-terminating-or-recurring`<br>`8-1-0b-recurring-decimals-to-fractions` | prime factors of the denominator | which end and which repeat |
| 8.2 | 101 to 105 | `8-2-0a-fractions-and-the-order-of-operations` | do the brackets first, then see | powers of fractions, mixed numbers |
| 8.3 | 105 to 108 | `8-3-0a-cancelling-before-multiplying` | a rectangle cut both ways | cancel first, mixed numbers, smaller than both |
| 8.4 | 108 to 112 | `8-4-0a-cancelling-before-dividing` | how many fit | turn the second one only, answers bigger than the start |
| 8.5 | 112 to 115 | `8-5-0a-decimals-as-fractions`<br>`8-5-0b-decimal-or-fraction` | find the easy way | cancel, split, decimals to fractions |
| 9.1 | 115 to 119 | `9-1-0a-linear-and-non-linear-sequences`<br>`9-1-0b-sequences-with-squares` | a machine with the last term | fractions and negatives, not linear, backwards |
| 9.2 | 119 to 123 | `9-2-0a-sequences-that-go-down`<br>`9-2-0b-second-differences`<br>`9-2-0c-other-nth-terms` | the difference beside a square pattern | *n*², *n*³, falling sequences, is this term in it |
| 9.3 | 123 to 128 | `9-3-0a-functions-with-indices`<br>`9-3-0b-a-function-as-an-equation` | a map, a machine, an equation | squares, two inputs with one output, inverse |
| 10.1 | 128 to 130 | `10-1-0a-functions-with-two-unknowns` | two fixed parts compared | which offer is cheaper from when on |
| 10.2 | 130 to 132 | `10-2-0a-lines-from-two-intercepts`<br>`10-2-0b-plotting-curves` | points that make a line or a curve | a squared negative number, curve not straight pieces |
| 10.3 | 132 to 134 | `10-3-0a-rearranging-to-y-mx-c` | turn and lift a line | equation not solved for *y*, parallel lines, gradient of a falling line |
| 10.4 | 134 to 138 | `10-4-0a-where-two-lines-cross`<br>`10-4-0b-speed-time-graphs` | two lines that cross | units on the axes, fixed cost, read between points |
| 11.1 | 138 to 142 | `11-1-0a-using-ratios` | blocks (`Ratios`) | one share known, the difference known, three parts |
| 11.2 | 142 to 147 | `11-2-0a-direct-proportion`<br>`11-2-0b-inverse-proportion` | two rows that grow together or against each other | which kind is it, neither, more workers less time |
| 12.1 | 147 to 149 | `12-1-0a-mutually-exclusive-events` | a table of all the parts that makes 1 | two events that can happen together |
| 12.2 | 149 to 151 | `12-2-0a-independent-events` | two spinners side by side | does the first change the second |
| 12.3 | 151 to 154 | `12-3-0a-tree-diagrams` | a tree with probabilities (`Chances`) | at least one, and against or, not the same on each branch |
| 12.4 | 154 to 157 | `12-4-0a-chance-experiments` | throws that settle (`Chances`) | how many throws are enough, compare two people |
| 13.1 | 157 to 161 | `13-1-0a-bearings-on-a-scale-drawing`<br>`13-1-0b-finding-a-position-from-two-bearings`<br>`13-1-0c-the-return-journey` | turn from north, measure to scale | back bearings, two legs, scale with units |
| 13.2 | 161 to 165 | `13-2-0a-points-on-a-line-segment` | a point that divides the line | a third and not a half, backwards, negative numbers |
| 13.3 | 165 to 169 | `13-3-0a-combining-transformations`<br>`13-3-0b-describing-transformations` | two moves after each other | order matters, describe the single move, *y* = −*x* |
| 13.4 | 169 to 175 | `13-4-0a-describing-an-enlargement`<br>`13-4-0b-perimeter-and-area-after-enlarging`<br>`13-4-0c-enlarging-from-a-centre-inside-a-shape` | rays from the centre | negative places, area and volume factors, find the centre |
| 14.1 | 175 to 179 | `14-1-0a-volume-of-any-prism`<br>`14-1-0b-volume-of-a-cylinder` | the end all the way (`Shapes`) | density, a missing length, not a prism |
| 14.2 | 179 to 182 | `14-2-0a-surface-area-of-a-cylinder`<br>`14-2-0b-surface-area-of-a-triangular-prism`<br>`14-2-0c-surface-area-of-a-pyramid` | a net (`Shapes`); a cylinder opens to a rectangle | open tins, exact with π, height of a face with Pythagoras |
| 14.3 | 182 to 185 | `14-3-0a-planes-of-symmetry` | a plane that cuts the solid | diagonal planes, how many, prisms with regular ends |
| 15.1 | 185 to 190 | `15-1-0a-frequency-polygons` | points in the middle of each bar (`Charts`) | two polygons compared, unequal totals |
| 15.2 | 190 to 195 | `15-2-0a-scatter-graphs` | a line of best fit you turn (`Charts`) | no link, outlier, read outside the data |
| 15.3 | 195 to 200 | `15-3-0a-back-to-back-stem-and-leaf-diagrams` | leaves on both sides (`Charts`) | left side read outwards, compare median and range |
| 15.4 | 200 to 206 | `15-4-0a-statistics-for-grouped-data` | the middle of each class stands for it | estimated mean, modal class, class of the median, range as an estimate |
