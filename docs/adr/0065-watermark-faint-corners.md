# 0065 The username over the video is a faint grey mark in the corners

- Status: accepted
- Date: 2026-12-14
- Work item: W62

## Context

The opposite-colour name of [0062](0062-watermark-opposite-colour.md) read on a real iPhone as a heavy, doubled black name (the difference blend plus the ink ring), too large and in the middle of the lesson. The owner asked for a small, thin, grey name that does not affect the video and moves between the corners. Video platforms that mark viewers (VdoCipher, Gumlet, SproutVideo, POLYV) do the same: small, semi-transparent text that moves every few seconds and keeps clear of subtitles.

## Decision

- One plain line of text: Inter Regular, 11 points (the label style before was Inter Medium 13), following the device text size up to 130% (14.3 points), never below 11. No chip, outline, shadow or blend. A name still wider than the picture at 11 points (only a long run of m and w, in the smallest mini player) is held to the picture's width and cut in the middle, so its start and end stay readable and it never runs past the edge (review of 15 December, night).
- Colour `watermark`: neutral grey `#808080` at 70%. It is about 2.3:1 over the lesson paper, 2.4:1 over white, 2.6:1 over ink, 2.8:1 over the dark frame and 3.0:1 over black, and almost vanishes over sky (1.2:1) and brass (1.4:1). This is a deterrent mark, not text to read, so WCAG text contrast is deliberately not the target. It is faint but present on both the light lessons and the dark frame.
- Corners only: every 10 seconds the name moves to a different corner of the fitted 16:9 picture, chosen at random (`nextWatermarkCorner` in packages/shared, used by the app and the panel). It is placed 12 points in; the bottom corners sit above the burnt-in caption band (the bottom tenth) and the native controls bar (44 points). On the full-screen stage, a corner that would sit under the close button is skipped. That happens only where the picture reaches the button: windows close to 16:9.
- The video surface is back to Android's default SurfaceView: TextureView was there only for the blend.

## Consequences

- Plain text and a JavaScript-only change: it reaches installed builds by update.
- Over mid-tone areas the name nearly disappears, but the lessons are mostly paper.
- The native controls of the inline player can still pass over a top corner while they are shown. They hide again after a few seconds.
