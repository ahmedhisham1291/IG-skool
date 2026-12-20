# Pilot video: Factors (L8-1.1a), rich 2D look, Year 8 tone (not a lesson)

One complete lesson as one voiced video (5 minutes 57 seconds; 1920 × 1080, 30 fps, captions drawn
in the picture), built the same way as the approved Multiplying decimals pilot
(`w186-multiplying-rich`), with the shared cast (`pilots/cast`, branch `w189-cast`). It follows
`IG Skoool Year 8 tone standard.md` (the owner's note of 20 Dec: the videos must suit a 12 year
old in Year 8). It lives outside `content/`, so the publishing workflow never sees it.

- One idea: find every factor of a number, in pairs (lesson map L8-1.1a, the first lesson of
  Learner 8 Chapter 1 "Integers", section 1.1). Multiples, primes, prime factors, HCF and LCM are
  not touched. The method (test 1, 2, 3, ... in order, write each partner, stop when the left side
  meets the right side) and the vocabulary (factor, divides exactly, remainder) are the books'.
- Kids: `Cast.choose(72, 3)` = Hana, Mohamed, Nadeen (L8-1.1a is lesson 72 of the course map,
  counting from 0, after the 72 Learner 7 lessons). No teacher; the captions are the narrator's
  words. Mistake: Nadeen (the shortcut); the kid who finds it: Mohamed.
- Every number comes from `lib/data.js`, which builds each pair ladder by testing every whole
  number, checks it against a brute-force list of divisors and against the approved answers, and
  stops the page if anything differs.

| Scene | Setting | What it teaches |
| --- | --- | --- |
| 1 | School five-a-side pitch | 24 players, equal teams, nobody sits out; teams of 5: 24 ÷ 5 = 4 r 4, four on the bench |
| 2 | Pitch, team sheet | A factor divides exactly; 2 × 12, 3 × 8, 4 × 6, 1 × 24; factor pairs; 1, 2, 3, 4, 6, 8, 12, 24 with pair arcs |
| 3 | Classroom | Exam level: factors of 120 by the pair ladder (7, 9, 11 fail); read down, then up: 16 factors |
| 4 | Classroom | With me: 100 photos in a rectangle; 1 × 100 ... 10 × 10 (written once); 9 factors; 10 × 10 photo grid |
| 5 | Classroom | Mistake: halving 48 gives 48, 24, 12, 6, 3 and misses 1, 2, 4, 8, 16; never forget 1 and the number |
| 6 | Classroom, exam sheet | Your turn (5 s pause): "Write down all the factors of 90. [2]"; 12 factors |
| 7 | Pitch at sunset | Summary; 24 players in 4 teams of 6 |

Shared code changed against the Multiplying copy: `lib/core.js` eases in without overshoot (calmer);
new `lib/work.js` (exam-style sheet, pair ladder, factor strip with brass arcs, team tokens),
`lib/kids.js` (any cast kid in the 3-D world, phone, clipboard and marker props),
`lib/places.js` (pitch and classroom with backpacks, bottles, a ball, a phone face down). The cat,
the shop and the place-value board are gone. The Node timing tools stub the drawing modules.

## Voice

One ElevenLabs take through the connector (voice "IG Skoool", model eleven_v4, one generation,
no style tags): generation `W8WYtJtFeLNcsw6W2q8t` on flow `JE3aGZkVJBrZUYa5ebWM`, from
`voice/take-text.txt` (the script lines; "Year 8" sent as "Year eight"). The recording is not in
the repository (kept at `/home/claude/voice-factors/` in the agents' workspace). The take is used
untouched: silence is added only at scene boundaries and as the 5 s hold after "Pause the video";
one overall gain of +0.4 dB (true peak about -1 dBFS, about -20.3 LUFS).

```sh
node voice/lines.mjs . > voice/lines.json && node voice/holds.mjs . > voice/holds.json
python3 -I voice/align.py take.mp3 voice/lines.json voice/take-sentences.json
ffmpeg -i take.mp3 -c:a pcm_s16le take.wav
python3 -I voice/plan.py voice/take-sentences.json voice/lines.json take.wav lib/voice.js voice.wav voice/holds.json voice/sentence-times.json
python3 -I voice/verify.py voice.wav take.wav voice/sentence-times.json
ffmpeg -i voice.wav -af "volume=0.4dB:precision=double" -c:a pcm_s16le voice-norm.wav
flock /tmp/ig-render.lock node capture.mjs /abs/path/picture.mp4
ffmpeg -i picture.mp4 -i voice-norm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4
node captions.mjs --print   # captions.vtt and script.md from the scenes
```

Stills: `node capture.mjs /abs/out.mp4 --stills 3:60,5:44 --stills-dir /abs/dir` (scene:seconds).
Needs Node 22, ffmpeg, Chrome and the packages in `package.json` (outside the pnpm workspace).

Sources: script, drawings and animation are our own; fonts Jost and Inter (SIL OFL 1.1) from npm.
The books were used for scope, method and vocabulary only; no text or example was copied.
