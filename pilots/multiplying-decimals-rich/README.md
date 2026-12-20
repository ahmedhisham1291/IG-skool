# Pilot video: Multiplying decimals, rich 2D look (not a lesson)

One complete lesson as one video, silent and voiced (7 minutes 0 seconds silent, 6 minutes 59 seconds voiced; 1920 × 1080, 30 fps, captions drawn
in the picture), built the same way as the approved Perimeter pilot (`pilots/perimeter-rich/`,
branch `w185-perimeter-rich`), whose shared code was copied here. There is no teacher character:
the captions are the narrator's words. It lives outside `content/`, so the publishing workflow
never sees it and it can never reach the app.

- One idea: to multiply by a decimal, multiply as whole numbers, then place the decimal point by
  counting the decimal places in the question, and check with an estimate (Year 8 learner's book,
  section 4.2 "Multiplying decimals", pages 87 and 88; the method and the one-significant-figure
  estimate are the book's). Dividing is not touched.
- `script.md` lists the narration by scene and `captions.vtt` has the timed captions (both
  generated from `scenes/*.js` by `captions.mjs`).
- Every number comes from `lib/data.js`, which works each product out with whole numbers and a
  count of decimal places (no floating point), rounds the estimates to one significant figure,
  cross-checks against floating point, and stops the page if any result differs from the
  approved answers (12, 1.2, 0.12; 85; 42.55, with 425.5 and 4.255 as the wrong ones; 21.42).
- Cast: Omar (the invented kid of the shared cast rig in `cast/`, blue shirt 7; no photo was
  used) and Mishmish the shop cat (`lib/cat.js`).

| Scene | Setting | What it teaches |
| --- | --- | --- |
| 1 | Fabric shop in Cairo | Blue cloth, 34 pounds a metre, 2.5 m on the counter ruler: 34 × 2.5 = ? |
| 2 | Place-value board on the counter | 4 × 3 = 12, 0.4 × 3 = 1.2, 0.4 × 0.3 = 0.12: the tiles slide, only the point moves; 1 + 1 = 2 decimal places |
| 3 | The counter and a number line on the floor | Estimate 30 × 3 = 90; 34 × 25 = 680 + 170 = 850; one place: 85.0 = 85 pounds; close to 90 |
| 4 | Juice stand on a Cairo street | With me: 18.5 × 2.3; estimate 20 × 2 = 40; 185 × 23 = 3700 + 555 = 4255; two places: 42.55 |
| 5 | Number line along the pavement, 0 to 450 | Omar's 425.5 and the other mistake 4.255 against the estimate 40; only 42.55 is close |
| 6 | The shop, gold ribbon | Your turn (5 s pause): 6.3 × 3.4; 6 × 3 = 18; 63 × 34 = 1890 + 252 = 2142; 21.42 pounds |
| 7 | The street at sunset | The five steps on one card; Omar holds up the banner |

## Files

- `index.html` loads, in order: `lib/core.js` (easing, scene list, caption clock), `lib/data.js`,
  the cast rig, `lib/w3d.js` (perspective camera drawing in SVG), `lib/scenery.js`, `lib/hud.js`
  (labels, working card, bubbles, banner, pause card), `lib/critters.js` (Omar's placement),
  `lib/cat.js`, `lib/places.js` (the shop, the street and juice stand, the price tags, the floor
  number line and its flags), `lib/board.js` (the place-value board and digit tiles), the seven
  scenes and `lib/frame.js`.
- Changes to the shared code against the Perimeter copy: the answer ring of the card has more
  padding so it never clips its text, and the card's large number takes an optional size.
- `capture.mjs` renders frame by frame in headless Chrome: one encoded file per scene, joined with
  `-c copy`. Only local files are served to the page.

## Voice (voiced version)

The narration was recorded once with ElevenLabs (voice "IG Skoool", model eleven_v4, one take,
generation `guPfo1LcPp9SsIPnSLFS` on flow `lOMBOABiG83f4FBOsLQH`), from the text in
`voice/take-text.txt`: the script's lines, unchanged, with one `[calmly] [slowly]` direction at the
start (eleven_v4 has no speed setting). The recording itself is not in the repository (kept at
`/home/claude/voice/w186/take.mp3` in the agents' workspace).

- `voice/align.py` finds each sentence in the take: it picks, in order, one silence per sentence
  boundary so that every sentence's span fits its length (no speech recognition was available).
  Every silence it left unused sits at a comma. Result: `voice/take-sentences.json`.
- `voice/plan.py` slows the take to 0.9 of its speed (ffmpeg rubberband, pitch kept), cuts it into
  sentences and lays them on the scenes with pauses: at least 0.6 s after a sentence, 1 s after a
  question, the silent version's hold plus 0.3 s after a caption line, plus an even 0.54 s so the
  lesson keeps its length, 5.3 s after "Pause the video". It writes `lib/voice.js` (when each line
  and sentence is spoken) and the voice track. `voice/sentence-times.json` lists every sentence's
  place in the video and in the take.
- `lib/core.js` takes the line and sentence times from `lib/voice.js` when it is loaded, so each
  caption starts with its words and `S.said()` times a drawing step by its sentence; without the
  file the scenes fall back to the 130 words a minute timing.

```sh
python3 -I voice/align.py take.mp3 voice/lines.json voice/take-sentences.json
ffmpeg -i take.mp3 -af "rubberband=tempo=0.9:pitchq=quality:formant=preserved" -ar 48000 -ac 1 slow.wav
python3 -I voice/plan.py voice/take-sentences.json voice/lines.json slow.wav lib/voice.js voice.wav 420 voice/holds.json voice/sentence-times.json
# loudness: two-pass ffmpeg loudnorm to -16 LUFS, true peak -1.5 dB; then
flock /tmp/ig-render.lock node capture.mjs /abs/path/picture.mp4
ffmpeg -i picture.mp4 -i voice-norm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest out.mp4
```

## Render

Needs Node 22, ffmpeg and Chrome (`npm install` here first; outside the pnpm workspace).

```sh
node capture.mjs out/lesson.mp4 --stills 2:12,5:40 --stills-dir out   # stills (scene:seconds)
flock /tmp/ig-render.lock node capture.mjs out/lesson.mp4             # full render
node captions.mjs --print                                             # captions, script, timings
```

Sources and licences: all script, drawings and animation are our own work; fonts Jost and Inter
(SIL Open Font License 1.1) from npm. The voice is ElevenLabs "IG Skoool" (the owner's designed voice), recorded on the owner's account. The books were used for scope and
method only; no text or example was copied.
