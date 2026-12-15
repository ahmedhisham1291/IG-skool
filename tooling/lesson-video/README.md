# Lesson video renderer

Renders the animated lesson videos from code. A tool only: no app imports it, and it is not part
of any app build.

Each lesson keeps its video sources next to the script:

```
content/year-<n>/<unit>/<lesson>/video/
  script.md      numbered scenes with Narration, On screen and Duration (written first)
  scenes.js      one function per scene that draws the On screen directions
  captions.vtt   the narration as captions, written by the renderer
  timings.json   optional: real narration timings, once the audio is recorded
  audio.mp3      optional: the recorded narration (not committed)
```

## How it works

- `src/runtime.js` runs in a Chromium page. It gives each scene a small set of drawing parts in
  the look of `docs/DESIGN.md`: text and KaTeX maths, number lines, tiles, blocks, arrows,
  brackets, braces, rings, crosses and the brass arc. Motion is eases, strokes that draw on,
  fades and counting numbers.
- Every frame is a function of time: the renderer calls `window.__setTime(t)` for each frame and
  captures it. Nothing is recorded in real time, so a render is the same every time and does not
  depend on the speed of the machine. Frames where nothing changed are not captured again.
- KaTeX, its fonts and Jost and Inter (from `@fontsource-variable`) are inlined into the page, and
  every network request from the page is refused.
- Each scene is encoded to its own file (H.264, 1920 × 1080, 30 fps, yuv420p, `-preset veryfast
-crf 20`), and the scene files are joined without re-encoding into one MP4 with `faststart`.
- The drawing area is the script's 1920 × 1080 canvas, scaled to 90% so that the captions sit
  below it and never cover the maths.

## Render

Needs Node 22, `ffmpeg` and `ffprobe` on the path, and a Chromium for Playwright
(`pnpm exec playwright install chromium`, or set `CHROMIUM_PATH` to a Chromium binary).

```sh
pnpm install
cd tooling/lesson-video
node render.mjs ../../content/year-8/01-integers/1-3-square-cube-roots
```

The video goes to `tooling/lesson-video/out/<lesson>.mp4` (ignored by git), and
`video/captions.vtt` is rewritten. Options:

- `--out <dir>`: where to write the video and stills.
- `--stills 12,80.5`: write PNG stills at these times (seconds of the whole video) and stop.
  Use this to check a scene before a full render.
- `--scenes 2,5`: render only these scenes again and reuse the other scene files from the last
  run (in `<out>/.work/<lesson>/`).
- `--no-captions`: leave the captions out of the picture (the VTT file is still written).

Before it draws a frame, the renderer checks the layout of every step of every scene and stops on
a finding. To see the findings, and a still of every step, without rendering:

```sh
node check-layout.mjs ../../content/year-8/01-integers/1-3-square-cube-roots --stills out/stills --allowed --mid-tone
```

It reports text over text or partly over a shape, text (or a box's label) under a filled shape
painted above it (the `under` SVG layer, then texts and boxes in the order made, then the default
`over` SVG layer), a line through text, anything past the frame or
under the caption band, text under 26 px, steps timed in plain seconds, and (`--mid-tone`, a
warning) frames with a large mid-grey area. An overlap that is meant is made with
`{ allow: 'the reason' }` on the item (docs/LESSON_PACK.md, "Rules for lesson videos").

On a 2-core machine a render takes about half a minute per minute of video.

## Add the narration

1. Record the narration as one `audio.mp3` per lesson.
2. Write `video/timings.json` with the start and end of each scene's narration, in seconds from
   the start of the audio:

   ```json
   {
     "scenes": [
       { "scene": 1, "start": 0.4, "end": 28.1 },
       { "scene": 2, "start": 29.0, "end": 63.5 }
     ]
   }
   ```

   A scene may also give `lines`: the spoken `start` and `end` of each of its caption lines (the
   lines of `splitCaptions`), as the publishing tool writes them from the recording's pauses.

3. Render with both:

   ```sh
   node render.mjs <lesson-dir> --audio audio.mp3 --timings timings.json
   ```

   Relative paths are read from the lesson's `video/` folder. Each scene then lasts from the middle
   of the pause before its narration to the middle of the pause after it (the last scene runs to
   the end of the audio). With `lines`, each caption shows while its line is spoken, and cue times
   in `scenes.js` follow the line they sit in: a step drawn where the script shows a line appears
   when the voice says it (docs/adr/0061). Without `lines` the cue times are stretched evenly to
   the new length and the captions are spread over the narration. Each animation keeps its own
   speed, `captions.vtt` is rewritten, and the audio is muxed in as AAC.

## Write a scene file

```js
/* global lessonVideo */
lessonVideo([
  // Scene 1: Hook
  (s) => {
    const eq = s.math(['5^2', '=', '25'], { x: 960, y: 400, size: 80 }).write(2, 0.5);
    s.boxAround(eq.part(2)).draw(5, 0.6);
  },
]);
```

- Positions are the script's canvas pixels, and an item's `x, y` is its centre unless `anchor`
  is `left` or `right`. Times are the script's seconds within the scene.
- A step that goes with words takes its time from them: `.show(s.said('two goes in'))` (or
  `s.said('five.', 2)` for a later time the words come). The words must be in the scene's
  narration (whole words, any case), or the render stops. With a recording the step then appears
  as the voice says them; a time written in seconds only follows the voice as far as the script's
  own reading of its lines does (docs/adr/0061).
- Colours are the design tokens: `ink`, `muted`, `line`, `brass`, `brassDeep`, `sky`, `skyDeep`,
  `success`, `danger` and their `Soft` fills, `paper`, `surface`. In KaTeX use `\danger{...}`,
  `\success{...}`, `\skyDeep{...}` and so on.
- Items: `text`, `math`, `live`, `count`, `box`, `block`, `line`, `path`, `circle`, `rect`, `dot`,
  `arrow`, `dashed`, `brace`, `bracket`, `numberLine`, `tiles`, `compassArc`, `group`, plus
  `boxAround`, `ringAround`, `underline` and `cross` around an item.
- Motion: `show`, `hide`, `fade`, `enter`, `pop`, `pulse`, `move`, `rotate`, `color`, `draw`,
  `wipe`, and `write` for the terms of a line one after another.
- Each scene starts on a clear page: the renderer fades the page in at the start of a scene and
  out at its end.
