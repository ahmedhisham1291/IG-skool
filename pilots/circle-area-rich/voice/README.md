# Voice for the Area of a circle pilot

One take, recorded through the ElevenLabs connector on 20 Dec 2026: voice "IG Skoool"
(`i9hX4qIXkXNEjyajxf8K`), model `eleven_v4`, default voice settings, flow `EhftGgwsnZ4Ao8Wq3F0N`,
generation `E0zA71cahqHg9JJhCYdk`, 2,080 credits. The recording (5 MB MP3, 308.8 s) is not in the
repository; it is kept outside it (`deliverables/recordings/` on the workspace).

- `prompt.mjs` writes `prompt.txt`, the text sent: the scene lines as approved, one paragraph per
  scene, `[long pause]` between scenes and a `[slowly]` tag at the start of each (sent before the
  owner asked for no style tags; the take is kept, not generated again). Voice-only spellings,
  captions unchanged: Teta as /ˈtɛtɑ/, feteer as /fəˈtiːr/, and "A equals" as /eɪ/ equals.
  π, r², m² and cm² are already words in the script.
- The voice is used as recorded (owner, 20 Dec: "use the voice as it is"): no tempo, pitch or
  spacing change. Each scene's speech is one continuous piece of the take. Silence is added only
  at scene joins (0.8 s lead, the last line's picture hold and 1.5 s at each scene end) and after
  "Pause the video", brought to 5 s. One overall gain sets the loudness (no limiter).
- `align.mjs <pilot dir> take.mp3 align.json`: the 7 longest pauses are the scene breaks; inside
  each scene the lines are found at the sentence pauses with the content pipeline's
  `tooling/content-publish/src/line-split.mjs`.
- `build.mjs align.json take.mp3 track.wav`: lays the scenes out, writes `lib/voice.js` (where each
  line is spoken; `lib/core.js` times the pictures and captions from it, a caption ends when the
  next line starts; delete it for the silent timings) and the voice track.
- `check.mjs <pilot dir> track.wav`: the worst gap between a caption's start and the voice.
  `verify.mjs take.mp3 track.wav align.json lib/voice.js`: every spoken line in the track is the
  take's samples times one gain.
- Render: `flock /tmp/ig-render.lock node capture.mjs "$PWD/out/voiced.mp4"`, then
  `ffmpeg -i out/voiced.mp4 -i track.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest out.mp4`.
