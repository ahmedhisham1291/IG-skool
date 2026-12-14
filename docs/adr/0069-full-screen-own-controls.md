# 0069 Full screen: one video view, our own controls, a worded way out

- Status: accepted
- Date: 2026-12-14
- Work item: W72

## Context

The owner could not leave the lesson video's full screen on his iPhone ("X is not working").
W69 moved the close button out from under the status bar. What we found afterwards:

- Expo Observe shows the W69 update (made 17:12 UTC) running on the owner's build 6 from 17:42
  UTC, and the owner reported after that: the X moved into the safe area still did nothing,
  while the video played on and the native player's controls all worked. So the status bar was
  not the whole cause. (Its ink disc is faint over a dark frame, so it looked like a plain X.)
- Hit testing of the turned stage is sound on paper: no ancestor clips (React Native's
  `overflowInset` counts the turned stage, and the watermark line is 4000 points wide), UIKit
  converts touches through the transform, and `measure()`, which Pressable uses to keep a press,
  includes transforms.
- Before and after W69, the native player's controls were on in full screen. The native player,
  turned by our transform, owned every touch on the picture, and the only way out was one 44-point
  button in a corner. If that one button failed for any reason, nothing else worked. The other
  React Native modals of the app (sheets) take touches on the phone; this one alone had the
  native player in it. That the native player took the button's touches is the leading
  explanation, from reading the code only: no phone or simulator was used.

## Decision

Keep the React Native `Modal` (it lies above the navigation header and gives Android's back
button), with one `VideoView`: the inline one is unmounted while full screen is open. In full
screen:

- the native controls are off, so nothing native lies above our layer and takes touches;
- a transparent tap layer covers the whole picture: a tap shows or hides play, pause, 10-second
  skips and the time; while playing they hide after 4 seconds, paused they stay;
- the way out is a worded "Exit full screen" pill (at least 184 by 44 points, hit slop 12),
  always shown, inside the safe area, above everything;
- the end of the video leaves full screen; Android's back button and the screen reader's escape
  gesture still close.

The username stays over the picture (0065); screen protection, captions (drawn by the player),
the token flow and the inline player are unchanged. JavaScript only: it ships over the air.

## Rejected

- Turning the screen with `expo-screen-orientation`: a new native module, so a new build, and a
  new dependency, for a fault this design removes without one.
- A full-screen layout inside the lesson screen without a `Modal`: it would have to escape the
  scroll view and the header through a portal, more moving parts than the modal it replaces.
- The native full screen (`enterFullscreen()`): it covers our username.

## Consequences

Full screen has no scrub bar; the skips and the inline player's native scrubber cover seeking.
If the native-controls hypothesis is wrong and touches still do not arrive, the owner's answer
to "does the pill dim when pressed?" says whether touches reach JavaScript.
