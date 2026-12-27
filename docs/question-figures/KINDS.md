# Figure kinds the exercises need

From the rendered exercise pages of the two live books (W251, docs/adr/0135). Page numbers are the PDF's pages, examples
only. They say which kinds of figure exist; the figures themselves are never copied. Three questions of our own per
kind are in [`examples.json`](examples.json); how to use them is in [`GUIDE.md`](GUIDE.md).

I looked at about 170 pages that the books' text pointed to as holding figures, at reduced size. I did not look at every page, so a rare figure may be missing.

| Kind | What it draws | Learner 8 pages | Learner 9 pages |
| --- | --- | --- | --- |
| `grid` | Coordinate grid with points, segments, lines, curves, shapes, images and mirror lines; squared paper; journeys and other real-life graphs | 245, 252 to 255, 298, 303, 306 to 330 | 213, 218, 221, 227 to 231, 278, 286 to 297 |
| `bars` | Bar chart up or across: single, dual, compound | 356, 357, 376 | 135, 136, 318 |
| `frequency` | Frequency diagram with class boundaries, and frequency polygons | 356, 360 | 320, 322, 323 |
| `line` | Time series, one or more series | 362, 363 | |
| `pie` | Pie chart with a key and angles; an unknown angle | 371, 372, 374 | 318 |
| `scatter` | Crosses, and lines of best fit | 377 | 325, 328, 329 |
| `stem` | Stem-and-leaf with its key, single and back-to-back | 366, 369 | 331, 333, 347 |
| `table` | Frequency, two-way, sample space, table of values, raw data; empty cells | 188, 219, 278, 288, 344, 357, 375 | 109, 205, 304, 320, 346 |
| `number_line` | Scale to read; ranges with open, closed and endless ends | 58, 59 | 97, 98 |
| `shape` | Triangles, quadrilaterals, polygons, circles and their parts, compound and shaded shapes, with lengths, heights, angles, equal and parallel marks, extended sides | 105, 110 to 122, 152, 175, 185, 186, 331, 337 to 340 | 97, 105 to 113, 117, 120 to 123, 144, 148 to 152, 301 |
| `lines` | Parallel lines and a line across them, at any tilt; crossing lines; angles on a line and around a point | 105, 107 to 109, 113 | 105 |
| `bearings` | Places joined by a bearing and a distance, north lines | 293 to 296 | 275, 276 |
| `solid` | Cuboid, prisms, cylinder, cone, sphere, pyramids, cubes on dotty paper; one plane of symmetry | 172, 190, 191, 193 to 196, 331, 344 to 349 | 301, 304, 306, 308 to 314 |
| `net` | Nets of the solids, and joined squares | 348 | 308 |
| `views` | Plan, front and side of a shape made from cubes | 193 | |
| `tree` | Factor tree; outcomes and probabilities | 11, 281 | 261, 262 |
| `machine` | Function machine, its inverse, mapping diagram | 216, 218, 219, 221, 222 | 204, 205 |
| `spinner` | Equal and unequal sectors | 280, 284 | 261, 339 |
| `bricks` | Number pyramid | 153 | |
| `strips` | Bars cut into equal or unequal parts, to one scale: ratio shares, a fraction of a bar, 100% beside 120% | 152; section 10.2 (from the review, page not seen) | |
| `pattern` | Pattern 1, 2, 3 made of tiles in two colours, or of matchsticks | 198, 205, 208, 209 | 191 |
| `outcomes` | All outcomes of two dice, spinners or coins, as crosses or totals, with loops | 278 | |
| `family` | Names in rows joined to the ones below: the hierarchy of quadrilaterals, a flow chart | 179, 180 | |
| `venn` | Sets, each inside the one before: natural numbers, integers, rational numbers | 23 | |

## Checked against the book reviews

The three reviews of 26 December name the figures each chapter lacks. All are covered:

| The review asks for | Kind |
| --- | --- |
| Angle diagrams, parallel lines, polygons | `lines`, `shape` |
| Number lines with open and closed circles, and with endless ends | `number_line` |
| Real-life graphs, straight lines, curves, two crossing lines, scale-free matching | `grid`, and panels |
| Misleading charts | `bars` and `line`: an axis that does not start at 0, with the zigzag (honest) or without it (misleading) |
| Transformations and enlargements to describe from a grid | `grid` |
| Bearings and scale drawings | `bearings` |
| Nets; shapes on dotty paper; plan and elevations | `net`, `solid`, `views` |
| Bars cut into parts, 100% beside 120% | `strips` |
| Two-colour patterns, matchsticks | `pattern` |
| The grid of crosses with a loop, the table of totals | `outcomes` |
| Function machine, its inverse, mapping diagram | `machine` |
| The hierarchy and the flow chart of quadrilaterals | `family` |
| Types of number in nested rings | `venn` |
| Compound shapes with semicircles and quarter circles | `shape` |

## Left out

Teaching layouts belong to the notes, videos and labs, not to a question: the curved arrows of ratio and proportion,
the arrows under a sequence, compass arcs. Drawing on paper cannot be marked by the app. Infographics (Learner 8, 377)
and ring charts (Learner 9, 318) are on one page each. A kind can be added later on its own.
