# 0061. Lesson video timing follows each spoken line, not an even stretch of the scene

Status: accepted (W56)

## Context

The owner watched Year 8 lesson 1.1 on an iPhone: the picture ran ahead of the voice. The four
videos were rendered from one provided recording per lesson. The recording gave each scene its
real start and end (from the long pauses), but inside a scene two things were only estimated:

- the burnt-in captions were spread over the scene's speech by the length of each line, while the
  voice reads some lines slower than others and pauses after every sentence;
- every step in `scenes.js` (written in the script's seconds) was stretched evenly by
  `k = scene length / script duration`.

Measured on local renders made exactly as the pipeline makes them, with word timings from a forced
alignment of the same recordings (pocketsphinx, used only to measure):

- captions started up to 1.5 s before their sentence was spoken (1.1 scene 5: mean 0.9 s); the
  error grew through a scene and fell back to zero at the next scene start;
- the larger part: the step times in `scenes.js` (the script's "On screen" seconds) were written
  well ahead of the script's own narration (1.1 scene 2 shows "Multiple" at 7 s while the
  script's reading reaches "A multiple" at 9.9 s, and every division row of 1.1 scene 4 comes on
  a fixed 3-second beat). Measured against the voice, steps that go with words appeared on
  average 2 to 9 s before the words in most scenes, up to 12 s.

Frame rate, length and the audio's start were right (30 fps, audio and picture within 0.02 s, the
audio's pauses at the same times as in the WAV).

## Decision

1. **Find every caption line in the recording.** After the scenes are found, the short pauses of
   the recording (`silencedetect` at -38 dB, 0.08 s; `audio.pauses`) place each caption line of a
   scene (`tooling/content-publish/src/line-split.mjs`): sentences are matched to pauses by a
   small search that weighs each sentence's share of the scene by characters against the pauses
   (a sentence end is a clear pause); a sentence split over two lines is divided inside its span,
   at a comma's pause when there is one. `timings.json` then carries `lines` for every scene. The
   API narration path does the same on its joined audio.
2. **Captions show exactly while their line is spoken.** `plan()` uses those spans as the cues.
3. **Steps follow the line they were drawn with.** The script's own timing of each line (where its
   caption shows in a video made from the script's durations, the preview the scenes were drawn
   against) is mapped to the line's real span; the map is piecewise linear through those anchors
   (`timeMap` in `tooling/lesson-video/src/timing.mjs`, inlined into the capture page so the
   browser and Node share one rule). A step half-way through a line in the script appears half-way
   through the spoken line. Animation lengths are not stretched.
4. **A step that goes with words is timed by them.** `s.said(phrase)` in a scene file answers the
   script second at which the narration says those words (`saidAt`, from the same lines), so
   through the map the step appears when the voice says them, whatever the speed of the reading.
   The four Year 8 videos time their steps this way; a phrase that is not in the narration stops
   the render, and a unit test runs every scene file without a browser to check each phrase.
5. **The quality bar measures sync and refuses a video that drifts.** `judge` measures on the
   finished file how far each sentence's caption starts from the end of a pause in its sound
   (`caption_sync_s`), and how far a step's place is from its line's caption (`step_sync_s`); either
   over 0.3 s, or not measured for a voiced video, fails it and nothing is uploaded.
6. **The timing code is part of the video hash.** `scene-split.mjs` and `line-split.mjs` are hashed
   with the renderer, so a change to how a recording is timed renders every video again.

## Consequences

- With the four recordings, captions start within 0.05 s of their sentence for nearly every line
  (2 lines of 315 are 0.36 s and 0.83 s off the forced alignment; the second is the alignment's
  error on a word missing from its dictionary), and steps timed by words land on average within
  0.15 s of them (at most 0.83 s, the same word).
- A scene with long stretches of narration and no step keeps what is on screen; the scene files
  were not redesigned, only their steps tied to the words they show.
- No new dependency: forced alignment was used only to measure, never in the pipeline.
- A recording whose sentence breaks cannot be found well enough fails the bar instead of
  publishing a video that runs ahead of its voice.
