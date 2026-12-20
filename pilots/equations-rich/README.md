# Pilot video: Solving equations, rich 2D look (not a lesson)

The Solving equations lesson as one silent video (6 min 59 s, 1920 × 1080, 30 fps, captions drawn
in the picture), in the rich look the owner approved for the Perimeter pilot
(`pilots/perimeter-rich/`, branch `w185-perimeter-rich`). No teacher character: the captions are
the narrator's words. It lives outside `content/`, so the publishing workflow never sees it.

- One idea: an equation is a balance; to solve a two-step equation such as 3x + 4 = 19, do the same
  to both sides, undoing one step at a time (the last step first), then check by substituting.
  Scope: Year 8, section "Constructing and solving equations" (solving with inverse operations,
  simplifying each line, checking by substituting). Unknown on one side, whole-number answers only;
  constructing from words and the unknown on both sides are left to other lessons.
- Every number comes from `lib/data.js`, which solves each equation and stops the page if any answer
  or pan load changes (5, 15, 19; 14, 7, 9; 24, 6, 32 and the wrong 8 and 40; 35, 7, 38).
- The balance tilts from the real weights on its pans (`lib/balance.js`): every bag weighs the
  lesson's answer, so the beam can only level when the equation is true.
- Cast: Omar (shared cast rig, blue shirt number 7, no photo used) and the market cat
  (`lib/critters.js`).

| Scene | Setting | What it teaches |
| --- | --- | --- |
| 1 | Old market street, the date seller's balance | 3 bags of dates + 4 kg balance 19 kg. How heavy is one bag? |
| 2 | The balance, close | 3x + 4 = 19; 4 kg off one side tips it (3x ≠ 19); off both sides keeps it level |
| 3 | The balance | − 4 both sides: 3x = 15; ÷ 3 both sides (three coloured groups): x = 5; check 15 + 4 = 19 |
| 4 | Juice shop chalkboard | Number machine x → × 2 → − 5 → 9, run backwards: + 5 (14), ÷ 2 (7); check 14 − 5 = 9 |
| 5 | The balance | Omar takes 8 off the left only: 4x = 32, x = 8, check 40 ✗; put right: 4x = 24, x = 6, check 32 ✓ |
| 6 | The balance | Your turn, 5-second pause: 5x + 3 = 38, 5x = 35, x = 7, check 38; the cat jumps on a pan |
| 7 | The market, lanterns lit | Five rules; next time: x on both sides |

## Files

- `index.html` loads `lib/core.js` (easing, scene list, caption clock: a picture is timed to its
  words with `S.said('phrase')`), `lib/data.js`, the cast rig, `lib/w3d.js` (perspective camera in
  SVG), `lib/scenery.js`, `lib/hud.js` (pills, cards, bubbles, pause card), `lib/critters.js`,
  `lib/market.js` (the market street, crates, the table), `lib/balance.js` (the scale and its
  load), `lib/work.js` (the working card: equals signs in one column, the move under each side in
  colour, tick or cross on the check), `lib/shot.js` (the shared stall shot), the seven scenes and
  `lib/frame.js`. `core.js`, `w3d.js`, `scenery.js`, `hud.js`, `frame.js`, `base.css`, `cast/` and
  `capture.mjs` are copies of the perimeter pilot's.
- `captions.mjs` writes `captions.vtt` and `script.md` from the scenes.

## Render

Needs Node 22, ffmpeg and Chrome (`npm install` here first; outside the pnpm workspace).

```sh
node capture.mjs out/lesson.mp4 --stills 2:12,5:40 --stills-dir out   # stills (scene:seconds)
flock /tmp/ig-render.lock node capture.mjs out/lesson.mp4             # full render
node captions.mjs --print                                             # captions, script, timings
```

Sources and licences: all script, drawings and animation are our own work; fonts Jost and Inter
(SIL Open Font License 1.1) from npm. Voice: one ElevenLabs take (see Voice).

## Voice

The voiced version (5 min 17 s) uses one take of the whole narration in the owner's "IG Skoool"
voice (ElevenLabs eleven_v4, generation `T3ZdCcTARMS3guhbmy5a`), made through the ElevenLabs
connector; "x" was sent as `/ɛks/` so it is read as the letter. The recording is not in the
repository. The voice is used as recorded: no change of speed, pitch or spacing. Each scene's
speech is one continuous slice of the take; silence is added only at the start and end of a scene
and for the 5-second pause after "Pause the video". `lib/voice.js` holds the timings the page uses:
when it is loaded, every caption line and every `S.said('phrase')` takes its time from the
recording (a word's start), not from the 130-words-a-minute estimate.

`voice/build.py` makes `lib/voice.js` and the narration track from the take, using the word
timings the connector returned (`voice/words.json`) to find each sentence and the measured
silences for exact times. Run it in a work folder that has `take44.raw` (the take as 44.1 kHz mono
float), `sil07.txt` (ffmpeg silencedetect at -40 dB, 0.07 s) and `lines.json`
(`node voice/lines.mjs > lines.json`, the silent timings); it checks that every slice of the
written `timeline.raw` equals the take sample for sample. Then encode it to AAC, render the
picture and add the sound with `-c:v copy`. Delete `lib/voice.js` to go back to the silent timing.
