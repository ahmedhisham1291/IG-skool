# Pilot video: Area of a circle, rich 2D look (not a lesson)

The Area of a circle lesson as one silent video (about 7 minutes, 1920 × 1080, 30 fps, captions
drawn in the picture), built the same way as the approved Perimeter pilot (`pilots/perimeter-rich/`,
branch `w185-perimeter-rich`), whose shared code was copied here. There is no teacher character:
the captions are the narrator's words. It lives outside `content/`, so the publishing workflow
never sees it and it can never reach the app.

- One idea: the area of a circle is π × radius × radius (A = πr²), and why. Scope: the Year 9
  learner's book, section 7.1 (area part); facts and method checked against the existing lesson
  `content/year-8/08-shapes-and-symmetry/8-3-area-of-a-circle`. The script is new.
- Method as in the book: write A = πr², put in r, square it, multiply by π; halve a diameter first;
  give the answer in terms of π, or with the π button rounded to one decimal place, with square
  units.
- `script.md` lists the narration by scene and `captions.vtt` has the timed captions (both
  generated from `scenes/*.js` by `captions.mjs`).
- Every number comes from `lib/data.js`, which works each one out and stops the page if any
  differs from the approved answers (9π = 28.3 m², 225π = 706.9 cm², 900π, 30, 36π = 113.1 m², 37.7).
- Cast: Omar (the invented kid of the shared cast rig, blue shirt number 7; no photo was used) and
  a ginger cat (`lib/places.js`). Teta is only spoken about.

| Scene | Setting | What it teaches |
| --- | --- | --- |
| 1 | Club garden, round fountain | The fountain is drained for new tiles: how many m²? The space inside: the area |
| 2 | The fountain from above | Reminder: radius r, diameter d = 2r, C = πd = 2πr, π ≈ 3.14 |
| 3 | Teta's kitchen table | A = πr²; 16 slices, crusts gold and blue, laid in a row: r tall, πr wide, area πr × r = πr²; thinner slices get closer |
| 4 | The fountain | r = 3 m: π × 3² = π × 9 = 9π m² = 28.274… ≈ 28.3 m²; 1 m² shown; the tiles go in |
| 5 | Kitchen table | d = 30 cm: r = 30 ÷ 2 = 15 cm; π × 15² = 225π cm² = 706.858… ≈ 706.9 cm² |
| 6 | Kitchen table | Diameter as radius (900π, 4 × too big); 15 × 2 in place of 15 × 15; cm in place of cm² |
| 7 | Park lawn, sprinkler and cat | Pause (5 s); r = 6 m: 36π m² ≈ 113.1 m²; 6 × 2 gives 37.7 (wrong) |
| 8 | Kitchen table | Six rules on a card; Omar gets his slice |

## Files

- `index.html` loads, in order: `lib/core.js` (easing, scene list, caption clock: a picture is
  timed to its words with `S.said('phrase')`), `lib/data.js`, the cast rig, `lib/w3d.js` (a
  perspective camera that draws in SVG), `lib/scenery.js`, `lib/hud.js` (labels, the working card,
  bubbles, the pause card), `lib/critters.js`, `lib/round.js` (discs, cylinders, the fountain, the
  feteer and its slices), `lib/places.js` (club garden, kitchen, park, the cat), the eight scenes
  and `lib/frame.js`.
- `capture.mjs` renders frame by frame in headless Chrome: one encoded file per scene, joined with
  `-c copy`. Only local files are served to the page.

## Render

Needs Node 22, ffmpeg and Chrome (`npm install` here first; outside the pnpm workspace).

```sh
node capture.mjs out/lesson.mp4 --stills 3:47,5:58 --stills-dir out   # stills (scene:seconds)
flock /tmp/ig-render.lock node capture.mjs out/lesson.mp4              # full render
node captions.mjs --print                                              # captions.vtt, script.md, timings
```

The voiced version: `voice/README.md` (align the take, build `lib/voice.js` and the voice track,
render, add the sound with `-c:v copy`).

Sources and licences: all script, drawings and animation are our own work; fonts Jost and Inter
(SIL Open Font License 1.1) from npm. The voice is one ElevenLabs take with the owner's voice "IG Skoool"
(see `voice/README.md`); with `lib/voice.js` the pictures and captions follow it, without it the
silent timings return.
