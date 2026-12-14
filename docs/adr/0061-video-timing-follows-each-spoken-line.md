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
alignment of the same recordings: captions started up to 1.5 s before their sentence was spoken
(1.1 scene 5: mean 0.9 s), and steps landed up to 1.6 s early; the error grew through a scene and
fell back to zero at the next scene start. Frame rate, length and the audio's start were right
(30 fps, audio and picture within 0.02 s, the audio's pauses at the same times as in the WAV).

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
   through the spoken line. Animation lengths are not stretched. Scene files do not change.
4. **The quality bar measures sync and refuses a video that drifts.** `judge` measures on the
   finished file how far each sentence's caption starts from the end of a pause in its sound
   (`caption_sync_s`), and how far a step's place is from its line's caption (`step_sync_s`); either
   over 0.3 s, or not measured for a voiced video, fails it and nothing is uploaded.
5. **The timing code is part of the video hash.** `scene-split.mjs` and `line-split.mjs` are hashed
   with the renderer, so a change to how a recording is timed renders every video again.

## Consequences

- With the four recordings the measured drift falls to at most 0.1 s for nearly every line and
  step (two lines in 315 are 0.36 s and 0.83 s off the forced alignment; the second is the forced
  alignment's error on a word missing from its dictionary).
- No new dependency: forced alignment was used only to measure, never in the pipeline.
- A recording whose sentence breaks cannot be found well enough fails the bar instead of
  publishing a video that runs ahead of its voice.
