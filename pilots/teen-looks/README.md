# Pilot: three look samples for 12 to 14 year olds (not a lesson)

The owner said the videos are animated as if for 8 year olds. These three silent clips (1920 × 1080,
30 fps, 34 s each, captions in the picture) teach the same moment of the Factors lesson (L8-1.1a,
scene 3, shortened): all the factors of 120 in pairs, tested in order, 7, 9 and 11 failing, stop at
12 because 12 is already on the right, 16 factors. Each is a different visual language, so the owner
can choose by looking. Nothing here is used by a lesson; it lives outside `content/`.

- `lib/core.js`: the numbers (computed by testing every whole number and checked against a
  brute-force list of divisors: the page stops if anything differs), the timeline and the caption
  lines (the Factors script's own words).
- `looks/a.js`, motion graphics, no characters: 120 dots regroup into d rows for each test (a full
  rectangle for a factor, red dots left over for a remainder); the pair ladder builds beside them;
  the two columns meet; the 16 factors line up with brass arcs joining each pair.
- `looks/b.js`, broadcast analysis, no characters: a dark studio package with a score bug, a live
  test card, a pairs board that fills like a line-up, a search meter from 1 to 12, a replay bar for
  each miss, wipes, and a stats screen at the end.
- `looks/c.js`, illustrated teens shot like a documentary: mostly a large board written in marker,
  with hard cuts to Mohamed (13), Nadeen (14) and Hana (12) from the shared cast, drawn at teen
  proportions (head about 1/6.4 of the height) by `lib/teen-figure.js` and `lib/teen-head.js`, which
  read the kids' data from `pilots/cast/characters` and the shared hair and scarf styles; the
  cartoon rig itself is not loaded or changed, so no approved video changes.

```sh
node capture.mjs a /abs/out.mp4                                # a, b or c
node capture.mjs c /abs/x.mp4 --stills 2,18.4 --stills-dir /abs/dir
```

Needs Node 22, ffmpeg, Chrome and the packages in `package.json` (outside the pnpm workspace).
Sources: drawings, animation and layout are our own; fonts Jost and Inter (SIL OFL 1.1) from npm.
