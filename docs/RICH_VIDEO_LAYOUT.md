# Rich lesson videos: layout and picture rules (from 21 December 2026)

The owner watched the first chapter 16 video in the app and asked for two things in every new
rich video (docs/adr/0116). The approved videos already published stay exactly as they are.

## The board fills the frame

- The teaching board covers the whole width (at least about 90%) and the full height above the
  caption band: the board of `lib/layout.js` is x 40 to 1880, y 24 to 944 on the 1920 x 1080 page
  (the caption band is the bottom 124 px).
- Every graph, table, diagram, label and line of working is drawn large on the board and must be
  readable on a phone 360 px wide: main numbers about 64 px or more on the page, labels 32 px or
  more, nothing under 26 px.
- No idle group of characters. A kid is on screen only while doing something (speaking, pointing
  at the exact thing on the board, writing, reacting), as one small figure at an edge or corner of
  the board (`Board.kid`, about 230 px tall, at most 12 to 15% of the frame width), over empty
  board space, never covering content, and fades out when done.
- A wider shot with the kids in their setting is allowed only when the story needs it: the
  opening hook, at most about 5 seconds.
- The drawing style, cast, colours, tone and the voice take are unchanged: scene timings stay tied
  to the take (`lib/voice.js`), and nothing under the rich renderer hash changes (render.mjs,
  chromium.json, src/, cast/).

## Words match the picture

Before the stills check, read the script line by line against the picture: every object, place,
sport, label and number that the voice names is drawn as named (a padel story shows a padel
racket, ball and glass-walled court, never a football or a football pitch), and nothing on screen
contradicts the narration.

## How to use the helper

Copy `lib/layout.js` from
`content/year-8/16-interpreting-and-discussing-results/16-3-0a-stem-and-leaf-diagrams/video-rich/`
into the lesson's `video-rich/lib/`, load it after `lib/kids.js`, and in each scene draw
`Board.board(t, { label })` first, then the teaching inside `Board.B`, then at most one
`Board.kid(t, id, pose, { x, a, out })` at a time.

Check stills at the busiest moments of every scene, scaled down to 360 px wide, before a render.
