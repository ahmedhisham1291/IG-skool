# 0069 Full screen close button: ink disc with a white ring, and how a fix reaches the phone

- Status: accepted
- Date: 2026-12-14
- Work item: W72

## Context

W69 moved the full-screen close button out from under the status bar onto an ink disc
(`controlOnVideo`, ink at 64%). The owner then reported "still the same, X is not working" and
described a plain white X. Expo Observe showed why: the W69 update (made 17:12 UTC) first ran on
his build at 17:42 UTC, and his test was at 17:29 UTC, on the code before W69. An update is
downloaded on one start and used from the next cold start (docs/APP_UPDATES.md). On W69's code
the button works on his iPhone (18:07 UTC).

The other thing his report showed: over a dark frame the 64% ink disc is almost the colour of the
picture (below 1.5:1), so the button reads as a bare white X.

## Decision

- The disc keeps its ink fill (it is the edge over light frames, 3:1 or more) and gets a 2-point
  white ring (`onInk`), which is the edge over dark frames (3:1 or more against black, ink and
  deep ink). Non-text controls need 3:1 (WCAG 1.4.11).
- No worded "Exit full screen" pill: the native player draws its own controls in the top corners
  of the picture, and a wide pill there would fight them. The button keeps its label for the
  screen reader.
- The native controls stay on. The turned stage, the `Modal` and hit testing are unchanged: on
  paper nothing clips the touch (React Native counts the turned stage in `overflowInset`, UIKit
  converts touches through the transform, `measure()` includes transforms), and the phone agrees.

## Consequences

When a fix is tested on the phone, open the app, close it fully, and open it again before
testing. The diagnosis of a phone report starts from Expo Observe's list of updates seen by that
build.
