# Pilot video: Perimeter, rich 2D look (not a lesson)

The complete Perimeter lesson as one voiced video (5 min 46 s, 1920 × 1080, 30 fps, captions
drawn in the picture), in the look of "look sample A" that the owner chose on 19 December 2026.
There is no teacher character: the captions are the narrator's words. It lives outside
`content/`, so the publishing workflow never sees it and it can never reach the app.

- Script, numbers and scene order are the approved ones of `pilots/perimeter/` (branch
  `w184-perimeter-pilot`), with wording tightened; `script.md` lists the narration by scene and
  `captions.vtt` has the timed captions (both generated from `scenes/*.js` by `captions.mjs`).
- Every number comes from `lib/data.js`, which works each one out and stops the page if any
  differs from the approved answers (160, 12, 14, 36, 28, 20, 24 cm², 19, 38).
- Cast: Omar (the invented runner of sample A, drawn by the shared cast rig in `cast/`; no photo
  was used), the ant and the goat (`lib/critters.js`).

| Scene | Setting                         | What it teaches                                                          |
| ----- | ------------------------------- | ------------------------------------------------------------------------ |
| 1     | Football pitch, stands, crowd   | Omar runs round a 50 m × 30 m pitch. How far? "Perimeter"                |
| 2     | School garden, 3-4-5 flower bed | The ant walks round: 3 + 4 = 7, 7 + 5 = 12 m; always a unit              |
| 3     | Squared paper on a desk         | Count unit edges round an L-shape, 1 to 14: 14 cm; edges, not squares    |
| 4     | The pitch from above            | Running total 50, 80, 130, 160; colour pairs; 2 × (50 + 30) = 160 m      |
| 5     | Nour's L-shaped garden          | Missing sides 10 − 6 = 4, 8 − 4 = 4 (red, then green); walk round: 36 m  |
| 6     | Garden, then a split desk view  | 10 + 8 + 6 + 4 = 28 m is wrong; fence 20 cm against tiles 24 cm²         |
| 7     | Grandmother's garden and goat   | Pause (5 s); 12 + 7 = 19, 2 × 19 = 38 m; two sides only: the goat leaves |
| 8     | Pitch at sunset                 | Five rules; fence and carpet; next time: area                            |

## Files

- `index.html` loads, in order: `lib/core.js` (easing, scene list, caption clock: a picture is
  timed to its words with `S.said('phrase')`), `lib/data.js`, the cast rig, `lib/w3d.js` (a
  perspective camera that draws in SVG), `lib/scenery.js`, `lib/hud.js` (labels, the running-total
  card, bubbles, the pause card), `lib/critters.js`, `lib/pitch.js`, the eight scenes and
  `lib/frame.js`.
- `capture.mjs` renders frame by frame in headless Chrome: one encoded file per scene, joined with
  `-c copy`. Only local files are served to the page.

## Render

Needs Node 22, ffmpeg and Chrome (`npm install` here first; outside the pnpm workspace).

```sh
node capture.mjs out/lesson.mp4 --stills 2:12,5:40 --stills-dir out   # stills (scene:seconds)
node capture.mjs out/lesson.mp4                                       # full render
node capture.mjs out/a.mp4 --scenes 1,3,5,7                           # part of the scenes
node captions.mjs --print                                             # captions.vtt and timings
```

Sources and licences: all script, drawings and animation are our own work; fonts Jost and Inter
(SIL Open Font License 1.1) from npm. The narration is one ElevenLabs take (see Voice).

## Voice

One take of the whole narration (voice "IG Skoool", model eleven_v4, made through the ElevenLabs
connector on 20 Dec 2026; flow `JEk4BWtfdgUp7zH6LLcL`, generation `IlcR0qKeLixHitpy5pm5`). The
recording itself is not in git (5 MB); keep it as `take.mp3` outside the repository.

- `voice/sil.txt`: the pauses in the take (`ffmpeg -i take.mp3 -af silencedetect=noise=-38dB:d=0.08`),
  `voice/lines.json`: the caption lines by scene. `python3 align.py` (in `voice/`) matches the
  lines to the stretches of speech between pauses (dynamic programming on expected length) and
  writes `align.json`; `python3 mkvoice.py ../lib/voice.js` writes each line's span, word onsets
  and spoken chunks.
- `lib/core.js` times every scene from `lib/voice.js`: each line starts where the voice says it,
  so a scene's speech is the take as recorded, with its own rhythm. Silence is added only between
  scenes and for the 5 s pause after "Pause the video" (`pause` on that line); runs, walks and the
  counting are shortened to fit the voice's own gaps. The voice is never sped up, slowed,
  stretched or re-spaced.
- `node voice/mix.mjs <take.mp3> <voice.m4a>` copies each scene's piece of the take sample for sample
  (it checks this and prints the count of differing samples, 0), then applies one overall gain; then join: `ffmpeg -i out/lesson.mp4 -i voice.m4a -map 0:v -map 1:a -c:v copy -c:a copy -shortest <final.mp4>`.
