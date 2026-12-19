# Pilot video: Perimeter (not a lesson)

A second silent pilot of the proposed "slow and detailed" style (W183), asked for by the owner on
19 December 2026. It is a video only: no notes, questions or lab. It lives outside `content/`, so
the publishing workflow never sees it and it can never reach the app.

- One idea: the perimeter is the distance all the way round a shape.
- 8 scenes, 430 seconds planned at 125 words a minute (4 533 characters of narration).
- Every shape is drawn to scale (pixels per metre noted in `video/scenes.js`); a walker travels
  each edge while a running total counts up.

Render it silently on a computer (needs Node 22, ffmpeg and Chromium):

```sh
cd tooling/lesson-video
node render.mjs ../../pilots/perimeter
```

Sources and licences: all script, drawings and animation are our own work; fonts Jost and Inter
(SIL Open Font License 1.1); KaTeX (MIT). No voice was recorded.
