# Look samples: Perimeter opening (experiment)

Two short silent samples of the same moment (a runner goes once round a 50 m by 30 m pitch; the
total counts up to 160 m; a small joke at the end), to compare looks. Not a lesson: nothing here is
published, and `content/` is not touched.

- `a-rich-2d/`: SVG drawn in the browser. A real perspective camera projects the pitch, stands,
  goals and trail every frame. Ahmed the teacher (`teacher.js`) presents from the lower right;
  Youssef runs. Both come from the shared cast rig in `tooling/lesson-video/src/cast/`.
- `cast-sheet/`, `kid-sheet/`, `cast-test/`: Ahmed's character sheet, Youssef's mini sheet and a
  16-second character test loop, all drawn by the same cast rig.
- `b-3d/`: three.js rendered in headless Chrome with SwiftShader (software WebGL, no GPU): lights,
  soft shadows, a stacked 3D bar of the four sides, and the CC0 robot from `NOTICE` with its own
  clips mixed by time.
- `shared/`: the timeline (every number shown comes from it and is checked: 50 + 30 + 50 + 30 =
  2 × (50 + 30) = 160), the distance card and the caption style.

Render (needs Chrome; `npm install` here first, outside the pnpm workspace):

```sh
node capture.mjs a-rich-2d out/A.mp4 --stills 6,22 --stills-dir out   # stills only
node capture.mjs a-rich-2d out/A.mp4                                  # full render
node capture.mjs b-3d out/B.mp4
node capture.mjs cast-sheet out/x --stills 0 --stills-dir out --size 3600x2700   # the sheet
```

`capture.mjs` follows the lesson renderer: each frame is a pure function of time, one encoded file
per scene, joined with `-c copy`, 30 fps, 1920 × 1080; only local files are served to the page.
