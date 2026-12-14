# 0063. Lesson videos are checked for layout at every step before they are rendered

Status: accepted (W60)

## Context

A still of lesson 1.1 showed the microbus drawing over the first letter of its label. Nothing
checked the layout of a video: a defect was found only by watching it.

## Decision

- `tooling/lesson-video/src/layout.js` runs in the capture page. At every step of every scene,
  once nothing is moving, it measures what is on screen: text (its visible parts, the glyph band
  of its line), filled shapes, and strokes sampled along their drawn length. It reports text over
  text, text partly over a filled shape, a stroke through text, anything past the frame or under
  the caption band, text under 26 px on the 1920 × 1080 canvas, and steps after the first 3 s of a
  scene that are not near an `s.said` time.
- Overlaps that are the point carry a reason: `{ allow: 'why' }` on an item (inherited by a
  group's children). `boxAround`, `ringAround`, `underline` and `cross` set one. Allowed overlaps
  are listed, not hidden (`check-layout.mjs --allowed`).
- The renderer runs the check before drawing a frame and stops on a finding, so the publishing
  workflow never uploads such a video; CI runs it on every lesson and on a fixture lesson that
  breaks each rule once (`test/layout.test.mjs`).
- Frames with a large mid-tone area (grey 80 to 176 of 255) are reported as a warning: the
  username over the video takes the opposite colour of the picture (docs/adr/0062), which is
  close to the picture itself near mid-grey; its ink ring keeps it readable, so a mid-tone area is
  worth a look, not a refused video.

## Consequences

- Some judgements stay with a person looking at the stills: whether an answer shows before it is
  said, and whether a layout reads well. `check-layout.mjs --stills` writes one still per step.
- Shapes are compared by their boxes, so a text inside a filled shape is fine but a text across its
  edge is not; strokes are compared by points along them, so a ring round a word is fine and a
  line through it is not.
