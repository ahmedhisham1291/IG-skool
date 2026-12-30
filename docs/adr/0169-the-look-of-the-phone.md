# 0169 The look of the phone as a third choice

- Status: accepted
- Date: 2026-12-31
- Work item: W471

## Context

The owner asked for "System" beside Light and Dark (0166): the app then looks like the phone. The native app was fixed to light, so it could not read the phone's setting.

## Decision

- `userInterfaceStyle` is `automatic`, and the choice kept on the phone may be `system`. Light stays the default, so nobody's app changes by itself.
- The theme is still chosen once, at the start. With System, a phone that changes its look (at sunset, say) makes the app start again, but only on a tab screen: an exam, a video and a form are never interrupted.
- A choice that does not change the theme does not start the app again.
- The native override of the look (`Appearance.setColorScheme`) is not used: it would hide the phone's own setting from the app. System dialogs therefore follow the phone, whatever is chosen.

## Consequences

- The native side changes, so a new build is needed, and builds made before it get no more updates over the air.
- An older phone without a dark setting is light with System.
