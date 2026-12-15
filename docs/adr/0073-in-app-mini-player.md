# 0073 An in-app mini player, not system picture-in-picture

- Status: accepted
- Date: 2026-12-14
- Work item: W90; moving and resizing added by W130 (2026-12-15)

## Context

The owner wanted the lesson video to keep playing while the kid reads the notes or does the quiz of the same lesson. System picture-in-picture (a window over other apps) was offered and declined: the kid's username (docs/adr/0065) cannot follow the video into the system window, and without DRM a video outside the app is easier to record. The owner's words: "the video shrinks to a small window while the kid reads the notes or does the quiz for the same lesson. The name stays, recording stays blocked, over-the-air update. It doesn't allow WhatsApp or the browser."

The lesson page had the video pinned under the header and its parts (Notes, Quiz, Exam, Files, Lab) in one segmented control on the page; the quiz and the exam open as their own screens.

## Decision

- With the switch `feature.mini_player` on (default on, no migration: a missing key takes its default), the video and its toolbar float over the top of the page and follow its scroll on the native thread (`Animated.event`, the animation the app already uses). Once two thirds of them have scrolled out of view while the video plays or is paused mid-way, the same container shrinks into a 16:9 window in the bottom right corner (about half the screen's width, 240 to 280 points, inside the safe area; the lesson screen has no tab bar). It is back in the page once no more than half is out of view, or when the window is tapped (the page scrolls back to the top).
- One player and one view. Only the container's style changes, so the `VideoView` is never remounted and the video does not restart or buffer again; expo-video does not support two views on one player on Android. The heartbeat, the token renewal, captions, the screenshot and recording block and the one-device rule run as before, because nothing about the player changes. Watched time counts the same: the kid is still in the lesson.
- The window: a hairline, radius 14, the one elevation for floating layers (docs/DESIGN.md), play or pause at the bottom left, close at the top right (44-point targets around small ink discs with a white ring, as the full-screen close button), and the username in the other corners, still moving. The native controls and the toolbar (speed, captions, full screen) are hidden in the window: full screen opens from the page only. Close pauses, saves the progress and keeps the window away until the video was in view again. The page gets room under its content as tall as the window, so nothing has to stay under it.
- Exams and end-of-unit tests never have it: they open as their own screens, and the lesson losing focus pauses the video and closes the window. So does any other way out of the lesson (another lesson, back to the tabs, sign-out) and the app going to the background.
- The quiz is allowed by the owner but opens as its own screen too, so for now it gets the same rule: the video pauses when the quiz opens. Carrying the window into the quiz screen would need a second `VideoView` mounted over the router (in the kid layout) for that player while the lesson's own view is unmounted, a route check that tells the quiz of this lesson from any other screen, and care with native screen presentation. That is a separate item.
- System picture-in-picture stays off: `allowsPictureInPicture={false}` on every view and `supportsPictureInPicture: false` in the config plugin, and a test holds both.
- The row of the lesson's parts stays pinned at the top of the content (a sticky header of the scroll, paper with a hairline under it) while the notes scroll; the mini window sits at the bottom and never covers it.

## Moving and resizing (W130)

The owner asked: "The picture in picture need to be updated as the kid can change the size and also move it in any part of the screen".

- Move: a finger on the picture drags the window anywhere. It follows the finger freely and, when let go, settles fully inside the allowed area with a 180 ms ease (at once with Reduce Motion): the content area under the header, a 16-point margin from the safe area and below the pinned row of lesson parts. A finger that moved no more than 8 points is a tap and brings the video back into the page, as before; nothing after a drag, a pinch or a resize is a tap.
- Resize: a pinch with two fingers around the window's centre, and a handle in the top left corner for one finger (a quiet corner bracket inside the window's rounded corner, an ink band with a white line, on a 44-point target), which grows the window from its bottom right corner, so the default window grows into the screen. The size runs from 240 points (raised from 160 in the review of 15 December: the username's bottom row then sits between the close and play controls and holds 30 characters at the 11-point floor, which the name never shrinks below) to the area's width less the margins, always 16:9; a window that no longer fits where it is moves back inside.
- No double tap. Telling a double tap from a tap means waiting about 300 ms before every single tap, and the first tap already scrolls the page back to the video, so the second would land on the page. The handle, the pinch and the screen reader's size actions cover it.
- Screen reader: the picture is a button ("Back to the video") with actions to move the window to each corner; the handle is adjustable ("Size of the small video", 0 to 100), one step a quarter of the range.
- The place is kept for the session in a small Zustand store (`hooks/miniPlacementStore.ts`), never on the server, as a width and shares of the free room across and down, so a window in a corner stays in that corner when the screen turns or an iPad window changes size; it is re-clamped to the new area on every layout. A new app start begins at the default, bottom right and about half the width.
- The touches use the plain responder props of React Native, not PanResponder or react-native-gesture-handler (not a dependency of the app; adding it would change the native fingerprint). The picture is the touch surface; play, pause and close are pressables drawn above it, and the surface never asks to take a touch away from them, so tapping them never starts a drag. While a finger is down the window's place and width are animated values set directly (`hooks/useMiniWindow.ts`, rules in `model/miniPlace.ts` and `model/miniGesture.ts`): no React render per move. The width is a layout property, which the native driver cannot animate, so the window's place, width and its fade in all run on the JavaScript driver (one style, one driver).
- The username stays over the picture and keeps clear of the controls and the handle at whatever size the window is, from its own measured size; it ignores touches. Everything else above holds: one player and one view, never remounted; the screenshot and recording block; captions; progress; closing for exams, unit tests, the quiz, leaving and the background; system picture-in-picture off; `feature.mini_player`.
- Known limit: the window may be placed just below the pinned row's place at the top of the content. In the short stretch of scroll before the row has reached the top, a window put at the very top can overlap it until the page scrolls on.

## The window never showed on iOS (W132, 2026-12-15)

The owner reported from an iPhone (TestFlight build 6, New Architecture) that the window never worked. Cause, found in React Native 0.88's own sources: the container followed the scroll with a transform on the native driver, and in mini mode the same view was given a transform on the JavaScript driver. On iOS with the New Architecture, once the native driver has set a view's `transform`, the view remembers that the key is managed by Animated (`RCTViewComponentView`, `_propKeysManagedByAnimated_DO_NOT_USE_THIS_IS_BROKEN`) and ignores every later `transform` from React until the view is recycled; `restoreDefaultValues` does nothing under Fabric. So the window kept the last scroll transform, at least two thirds of the top's height above the area, where `overflow: hidden` clipped it out of sight, and a drag could not move it. The tests run in Jest, which has no native driver, so they could not see it.

- Two views, one driver each. The outer view covers the content area (`pointerEvents="box-none"`, so the page still takes touches) and carries the only native transform, `translateY = scrollY × factor`; it never loses it. The factor is -1 while the top sits in the page and 0 while the window shows (`followFactor` in `model/miniPlayer.ts`), set as a native value, so the native driver itself puts the outer view back at the area's origin. The inner view is the top in the page and the window: its place, width and fade stay on the JavaScript driver, and the native driver never touches it.
- `collapsable={false}` on the views around the video, so the New Architecture never flattens one of them away when the style changes and the `VideoView` is never moved to another native parent.
- A test holds the rule: the view that becomes the window carries no scroll transform, and the follower keeps its one transform in both modes.

## Options considered

- System picture-in-picture: declined by the owner, for the reasons above.
- A second `VideoView` in the corner: two views on one player do not work on Android, and swapping views flickers on every scroll.
- Moving the view to another parent: React remounts it.

## Consequences

JavaScript only: no new native module, dependency or config change, so it ships as an app update (docs/adr/0064); W130 keeps to the same. With the switch on, the video scrolls with the page instead of staying pinned; with it off, the page is as before. Nothing of this is tried on a real phone yet.
