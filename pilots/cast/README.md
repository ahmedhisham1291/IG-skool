# IG Skool cast (shared by every lesson video)

Seventeen invented school friends (nine boys, eight girls), about 11 to 14, drawn by one rig. No character is drawn from a
photo of a person. There is no teacher character: the narrator speaks over the scenes.

This folder is the one copy of the cast. Every lesson video loads these files; a lesson never
keeps its own copy. The pilots `multiplying-decimals-rich` and `perimeter-rich` already load it
(their `capture.mjs` serves `/cast/` from `pilots/cast/`). The pilots on other branches
(`w187-circle-area-rich`, `w188-equations-rich`) still hold an older copy of the same files and
move here when they are next touched: delete their `cast/` folder, add `hair.js` and `props.js` to
the script list, and point `'cast/'` at `'../cast/'` in `capture.mjs`. Omar draws pixel for pixel
as before (checked against stills of the approved Multiplying decimals video).

Where it should live: here (`pilots/cast/`) while the rich videos are pilots. When the rich look
becomes the production video pipeline, move the folder unchanged to `tooling/lesson-video/cast/`
next to the renderer, so the publishing workflow and every lesson read the same files.

## The rules

No kid wears glasses (the owner's decision): a new kid is never given them, and `roster.js`
stops the page if any character has `glasses` set.

A character never changes between videos: same face, hair, skin, height, clothes and colour.
Changing a character means changing its file here, and every video that is rendered again
changes with it. New outfits or looks for one video are not allowed; props (a card, a ball, a
book) are.

## The kids

| Kid     | Age | Look                                                                       | Colour          | Personality (reactions and humour)                                    |
| ------- | --- | -------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------- |
| Omar    | 12  | Dark curly hair, sky-blue football shirt 7, navy shorts (unchanged)        | sky blue        | The keen one: tries first, makes the odd slip and learns from it      |
| Yassin  | 13  | Tall, short straight hair with a side parting, green football shirt 10     | football green  | Loves football: turns every problem into a match or a score           |
| Youssef | 11  | The smallest, wavy brown hair with a fringe, orange T-shirt                | orange          | The youngest, who asks "why?" about everything                        |
| Eslam   | 13  | Deep brown skin, buzz cut, red hoodie, grey joggers                        | red             | The joker: a pun for every number, but he checks his working          |
| Mahmoud | 14  | Tallest and broadest, neat short hair, white school polo, navy trousers    | white and navy  | The calm, careful one: estimates first, checks units last             |
| Ahmed   | 12  | Fair skin, spiky hair, yellow T-shirt with a navy stripe, khaki shorts     | yellow          | The fast guesser: first with an answer, then has to show why          |
| Yassir  | 12  | Straight black hair with a fringe, purple T-shirt, jeans                   | purple          | The drawer: sketches a picture or a diagram for every problem         |
| Mohamed | 13  | A tall top of tight curls, teal hoodie, grey shorts, teal trainers         | teal            | The organiser: makes a table, keeps the list, times the race          |
| Hussein | 12  | A tall quiff with a side parting, charcoal long-sleeved top, brass band    | charcoal, brass | The pattern spotter: quiet, then sees the rule nobody else saw        |
| Layla   | 12  | Long straight hair with a light fringe, pink dress, navy leggings          | pink            | The leader: reads the question twice and plans before anyone starts   |
| Hadeer  | 13  | Lavender hijab, white long-sleeved tunic, navy trousers                    | lavender        | The careful checker: finds the slip in everyone's working, her own too |
| Noha    | 12  | High ponytail, coral T-shirt, denim skirt over dark leggings               | coral           | The racer: fastest runner in the yard, loves timing and speed         |
| Hana    | 11  | Soft mint hijab, mint dress with a white collar and long sleeves           | mint            | The dreamer: imagines the story behind the numbers                    |
| Rehab   | 13  | Burgundy hijab, cream long-sleeved top, long navy skirt                    | burgundy        | The bold one: volunteers first, says "let me try" out loud            |
| Aya     | 13  | Olive hijab with a cream under-band, one end over the shoulder; sand tunic | olive           | The explainer: puts any idea into simple words for the others         |
| Talia   | 12  | Big shoulder-length curls with a lime headband, lime T-shirt, jeans        | lime            | The builder: wants to measure it, cut it and make it for real         |
| Nadeen  | 14  | Tallest girl, high bun, royal-blue hoodie, grey pleated skirt              | royal blue      | The quick calculator: loves mental maths and its shortcuts            |

Four girls wear a hijab (Hadeer, Rehab, Hana, Aya) and four do not (Layla, Noha, Talia, Nadeen); the owner chose this.

Nobody is "the one who gets it wrong": the slip in a video goes to whoever is next in turn, and
the kid who finds it is different from the kid who made it.

## Choosing who appears

Two or three kids per video. `Cast.choose(index, n)` gives the kids of lesson number `index`
(its place in the course, from 0): `n` kids in a row of a fixed rotation (`roster.js`), moving on
`n` places per lesson. Neighbouring lessons never share a kid, every kid appears as often as the
others, and every group of three has at least one girl (with nine boys and eight girls a pair can be two boys; use three when a girl is wanted). A script may name its kids instead when
the story needs one (Yassin for a football problem); it then notes why in its README.

## Files and load order

```html
<script src="/cast/rig.js"></script>       <!-- skeleton, limbs, torso and clothes -->
<script src="/cast/hair.js"></script>      <!-- hair styles and the hijab -->
<script src="/cast/hair-extra.js"></script> <!-- bun, long curls, headband, scarf under-band and drape -->
<script src="/cast/face.js"></script>      <!-- each kid's own face shape, eyes, brows, nose, mouth -->
<script src="/cast/head.js"></script>      <!-- the head drawn through those features -->
<script src="/cast/props.js"></script>     <!-- answer card, ball, book, box, chair, desk -->
<script src="/cast/library.js"></script>   <!-- expressions, poses, classic cycles, talk, blink, idle -->
<script src="/cast/cast.js"></script>      <!-- Cast.draw and friends -->
<script src="/cast/motion.js"></script>    <!-- natural motion (leave it out only with classic.js) -->
<script src="/cast/characters/omar.js"></script> <!-- one file per kid used, or all 17 -->
<script src="/cast/roster.js"></script>    <!-- only with all 17 loaded: Cast.choose, Cast.roster -->
```

A kid is only data: `characters/<id>.js` calls `Cast.define({...})` with height, build, skin,
head, eyes, hair (or hijab), glasses and outfit. Without explicit body lengths a kid gets Omar's
proportions scaled to its height and build.

## The API

- `Cast.draw(id, pose)`: an SVG string with the feet at (0, 0). Draw kid `id` at
  `omarHeight * Cast.scale(id)` world units to keep the heights.
- `Cast.pose(name, overrides)`: a named pose. Old poses (unchanged): `stand`, `point`,
  `pointUp`, `pointer`, `count`, `shrug`, `thumbsUp`, `write`, `armsFolded`, `present`,
  `celebrate`, `wave`, `think`, `outOfBreath`, `holdPen`. New: `cheer`, `jump`, `puzzled`
  (scratching the head), `oops` (hand behind the head), `handsOnHips`, `holdCard` (both hands,
  `card: '3.5'`), `holdUp` (an answer card raised, `props: { card: '42' }`), `holdItem`
  (`props: { item: 'ball' | 'book' | 'apple' | 'ruler' }` or your own `props.svg`), `sit`
  (front), `sitSide`, `sitDesk`, `sitWrite` (front, behind a desk).
- Each kid's own face is data in `face` (see the top of `face.js`): face shape (`jaw`, `chin`,
  `chinLine`), eyes (`eyeShape` round, almond, droopy or upturned, `eyeSpread`, `eyeY`, `lashes`,
  size in `eyes`), brows (`browArch`, `browLen`, `browY`, thickness in `brows.w`), `nose`
  (`style` hook, long, button, round or small, `w`, `shade`), mouth (`mouthW`, `mouthY`, `lip`),
  `ear`, `blush`, `freckles`, `dimple`. Every expression is drawn through these features. Omar
  has no `face` settings: he is the reference and draws exactly as in the approved videos. Girls
  have lashes and a soft lower lip; boys have heavier brows and larger noses.
- Faces: `happy`, `explaining`, `thinking`, `surprised`, `confused`, `oops`, `proud`,
  `laughing`, `tired`, `deadpan`, `listening`, and new `puzzled`, `excited`, `worried`,
  `determined`, `smug`, `cheer`.
- Motion: `Cast.walk(phase)`, `Cast.run(phase)` (side view; `turn: -90` faces left),
  `Cast.talk(t, seed)` (mouth shapes), `Cast.blink(t, every, offset)`, `Cast.idle(t, seed)`
  (breath and sway; give each kid a different seed). `hairSwing` in a pose moves ponytails,
  long hair and braids.
- Pose fields: `turn` (0 front, 35 three-quarter, 90 side, 180 back), `face`, `mouth`, `blink`,
  `bob`, `lean`, `crouch`, `headTilt`, `squash`, `sit`, `desk`, `card`, `props`, `armsBehind`.
- Furniture: `Cast.chair(id, turn)` under a sitting kid (draw it first), the desk comes with
  `sitDesk` and `sitWrite`.

## Motion: natural (default) and classic

New videos get the natural motion. `Cast.run(phase)` and `Cast.walk(phase)` return a stride that
`Cast.draw` solves for each kid: feet planted during each step, knee lift, hips that bounce, a
forward lean, arms that swing with bent elbows, a skirt hem and hair that swing. Move a kid
`Cast.stride(id, 'walk' | 'run') * scale` screen units per cycle (2 pi of phase), or the feet
slide. Limbs are solved in 3-D and projected, so the same stride works from the side,
three-quarter, toward the camera (`turn` near 0) and away from it (near 180): a run that changes
direction only changes `turn` with the direction of travel.

- `Cast.track(id, t, { kind, t0, x0, x1, speed, scale, end })`: walk or run from one place to
  another with a small crouch and lean back before the start, speed that ramps up and down, and
  a forward lean that settles after the stop.
- `Cast.mix(id, p, q, k)`: blend two poses (strides included).
- `squat` (0..1): bend the knees with the feet planted. `reach: { L, R: [fwd, y, side] }`: put a
  hand on a point (feet at 0, up is negative y). `hold: { item, fwd, up, size }`: hold an object
  in both hands with the elbows in. `card`: both hands on the card's lower corners.
- Front sitting (`sit`) draws the knees toward the viewer.

`classic.js` (`Cast.mode('classic')`) keeps the stiff cycles of the first pilots; the pilots load
it, so they still draw as before (`Cast.classic.run` and `.walk` are there for comparisons). The
approved videos are finished files and are not rendered again.

## Preview

`preview/` holds the owner's cast sheet (`sheet.html`), the school-yard test clip (`yard.html`,
with `yard2.js` for the motion part), a face review page (`faces.html`: every kid in seven
expressions) and a motion review page (`moves.html`: cycles frame by frame, holding, sitting), rendered by `node preview/render.mjs <page> <out.png|out.mp4>` (needs
`playwright-core` and the two font packages in `preview/node_modules`, as the pilots do).
