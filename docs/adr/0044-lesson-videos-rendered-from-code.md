# 0044 Lesson videos rendered from code, frame by frame

- Status: accepted
- Date: 2026-12-13
- Work item: W42

## Context

Every lesson has a video script (`video/script.md`) with numbered scenes, narration, timed on-screen directions and a duration. The videos must follow the script closely, look like the app (`docs/DESIGN.md`), set the maths exactly as the notes do (KaTeX), and be easy to change when a script changes or when the narration is recorded and its timings differ from the script. The workspace that renders them has 2 CPU cores and no GPU.

## Decision

Each scene is code: `video/scenes.js` holds one function per scene, drawing with a small kit in `tooling/lesson-video/src` (text and KaTeX maths, number lines, tiles, blocks, arrows, rings, the brass arc). The kit runs in a Chromium page with every asset inlined and the network refused. The page has a deterministic clock (`window.__setTime(t)`); Playwright steps it frame by frame and captures JPEG frames, which ffmpeg encodes to H.264 one scene at a time; the scene files are joined without re-encoding. Frames where nothing changed are not captured again.

Cue times are the script's seconds. With recorded narration, `timings.json` gives each scene's real start and end; cue starts are stretched to the new scene length while each animation keeps its speed, and the audio is muxed in. Captions are drawn under a 90% stage and also written as `video/captions.vtt`.

## Options considered

- Recording a page in real time (screen capture): frames drop or stutter on a slow machine and a render is never the same twice.
- An animation library such as Manim or Motion Canvas: a second maths typesetter and a second look to keep in step with the app, and a heavy toolchain.
- Video editing by hand: every script change becomes manual work.

## Consequences

A script change is a code change that can be reviewed, and a re-render takes about half a minute per minute of video on 2 cores. The kit is plain JavaScript in a tool package that no app imports. The rendered MP4s are not committed; they go to Mux through the admin upload. Revisit if lessons need effects the DOM and SVG cannot draw.
