# 0073 An in-app mini player, not system picture-in-picture

- Status: accepted
- Date: 2026-12-14
- Work item: W90

## Context

The owner wanted the lesson video to keep playing while the kid reads the notes or does the quiz of the same lesson. System picture-in-picture (a window over other apps) was offered and declined: the kid's username (docs/adr/0065) cannot follow the video into the system window, and without DRM a video outside the app is easier to record. The owner's words: "the video shrinks to a small window while the kid reads the notes or does the quiz for the same lesson. The name stays, recording stays blocked, over-the-air update. It doesn't allow WhatsApp or the browser."

The lesson page had the video pinned under the header and its parts (Notes, Quiz, Exam, Files, Lab) in one segmented control on the page; the quiz and the exam open as their own screens.

## Decision

- With the switch `feature.mini_player` on (default on, no migration: a missing key takes its default), the video and its toolbar float over the top of the page and follow its scroll on the native thread (`Animated.event`, the animation the app already uses). Once two thirds of them have scrolled out of view while the video plays or is paused mid-way, the same container shrinks into a 16:9 window in the bottom right corner (about half the screen's width, 160 to 280 points, inside the safe area; the lesson screen has no tab bar). It is back in the page once no more than half is out of view, or when the window is tapped (the page scrolls back to the top).
- One player and one view. Only the container's style changes, so the `VideoView` is never remounted and the video does not restart or buffer again; expo-video does not support two views on one player on Android. The heartbeat, the token renewal, captions, the screenshot and recording block and the one-device rule run as before, because nothing about the player changes. Watched time counts the same: the kid is still in the lesson.
- The window: a hairline, radius 14, the one elevation for floating layers (docs/DESIGN.md), play or pause at the bottom left, close at the top right (44-point targets around small ink discs with a white ring, as the full-screen close button), and the username in the other corners, still moving. The native controls and the toolbar (speed, captions, full screen) are hidden in the window: full screen opens from the page only. Close pauses, saves the progress and keeps the window away until the video was in view again. The page gets room under its content as tall as the window, so nothing has to stay under it.
- Exams and end-of-unit tests never have it: they open as their own screens, and the lesson losing focus pauses the video and closes the window. So does any other way out of the lesson (another lesson, back to the tabs, sign-out) and the app going to the background.
- The quiz is allowed by the owner but opens as its own screen too, so for now it gets the same rule: the video pauses when the quiz opens. Carrying the window into the quiz screen would need a second `VideoView` mounted over the router (in the kid layout) for that player while the lesson's own view is unmounted, a route check that tells the quiz of this lesson from any other screen, and care with native screen presentation. That is a separate item.
- System picture-in-picture stays off: `allowsPictureInPicture={false}` on every view and `supportsPictureInPicture: false` in the config plugin, and a test holds both.
- The row of the lesson's parts stays pinned at the top of the content (a sticky header of the scroll, paper with a hairline under it) while the notes scroll; the mini window sits at the bottom and never covers it.

## Options considered

- System picture-in-picture: declined by the owner, for the reasons above.
- A second `VideoView` in the corner: two views on one player do not work on Android, and swapping views flickers on every scroll.
- Moving the view to another parent: React remounts it.

## Consequences

JavaScript only: no new native module, dependency or config change, so it ships as an app update (docs/adr/0064). With the switch on, the video scrolls with the page instead of staying pinned; with it off, the page is as before. Nothing of this is tried on a real phone yet.
