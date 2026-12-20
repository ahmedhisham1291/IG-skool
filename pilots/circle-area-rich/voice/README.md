# Voice for the Area of a circle pilot

One take, recorded through the ElevenLabs connector on 20 Dec 2026: voice "IG Skoool"
(`i9hX4qIXkXNEjyajxf8K`), model `eleven_v4`, flow `EhftGgwsnZ4Ao8Wq3F0N`, generation
`E0zA71cahqHg9JJhCYdk`, 2,080 credits. The recording (5 MB MP3) is not in the repository; it is kept
outside it (`deliverables/recordings/` on the workspace).

- `prompt.mjs` writes `prompt.txt`, the text sent: the scene lines as approved, one paragraph per
  scene, `[long pause]` between scenes and `[slowly]` at the start of each (eleven_v4 has no speed
  setting). Voice-only spellings, captions unchanged: Teta as /ˈtɛtɑ/, feteer as /fəˈtiːr/, and
  "A equals" as /eɪ/ equals (so the letter A is not read as the word "a"). π, r², m² and cm² are
  already words in the script ("pi", "r squared", "square metres", "square centimetres").
- The take was slowed to 0.82 of its speed with ffmpeg's rubberband filter (pitch and formants
  kept), for a calm pace and the silent version's length:
  `ffmpeg -i take.mp3 -af "rubberband=tempo=0.82:pitchq=quality:formant=preserved" -ar 48000 take-slow.wav`
- `align.mjs <pilot dir> take-slow.wav align.json`: the 7 longest pauses are the scene breaks;
  inside each scene the lines are placed at the sentence pauses with the content pipeline's
  `tooling/content-publish/src/line-split.mjs`.
- `build.mjs align.json take-slow.wav track.wav`: cuts every line out of the take and lays it on
  the timeline (0.8 s lead, at least 0.6 s after each line, 1.0 s after a question, the line's
  picture hold + 0.15 s when longer, so 5 s after "Pause the video", 1.5 s scene-end hold), writes
  `lib/voice.js` (the line times `lib/core.js` uses; delete it for the silent timings) and the
  voice track normalised to -16 LUFS (two-pass loudnorm).
- `check.mjs <pilot dir> track.wav`: the worst gap between a caption's start and the voice.
- Render: `flock /tmp/ig-render.lock node capture.mjs "$PWD/out/voiced.mp4"`, then
  `ffmpeg -i out/voiced.mp4 -i track.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest out.mp4`.
