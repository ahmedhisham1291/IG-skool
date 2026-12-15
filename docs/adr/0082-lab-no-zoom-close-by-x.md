# 0082 A lab does not zoom and closes from its X only

- Status: accepted
- Date: 2026-12-15
- Work item: W131

## Context

The owner tried a lab on a real iPhone with a kid. While the kid changed numbers, the page often
zoomed (pinch, double tap, or the zoom iOS makes when an input under 16 px gets focus) or the
screen closed because a sideways swipe went back to the lesson. From iOS 26 the stack's back
swipe works from anywhere in the content, not only from the edge, so every sideways drag in a
lab could close it. The kid lost the work on the page each time.

## Decision

No zoom, as app policy in one place (`apps/mobile/src/features/labs/model/page.ts`,
`withLabPolicy`), over the bundled lab pages as written; `lab.html` files stay as they are:

- the app's viewport (`width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1,
  user-scalable=no, viewport-fit=cover`) replaces every viewport tag the page declares, and comes
  first in the head;
- after the page's own styles, with `!important`: `touch-action: pan-x pan-y` on `html` and
  `body` (scrolling stays; pinch and double tap do not zoom; a lab's own `touch-action: none` on
  a drag area or slider still applies, because the effective value is the intersection) and
  `text-size-adjust: 100%`;
- first in the head, so the page's own sizes win: text inputs, selects and text areas that the
  page left at the browser default get 16 px. Inputs the page sizes itself keep their size (the
  answer boxes are 18 px); on iOS the viewport's `maximum-scale=1` is what stops the focus zoom
  for any input, as WKWebView keeps viewport limits by default;
- WebView: Android's built-in zoom and zoom buttons off, no overscroll; iOS no bounce. Every
  earlier hardening (bundled page only, checked messages, no navigation) is unchanged.

Close by X only. The route sets `gestureEnabled: false` and `fullScreenGestureEnabled: false`
(card presentation, so there is no swipe down either), for the lab route only. The X in the lab
header stays outside the WebView, so it cannot scroll away or be covered. Android back (button
or gesture) does not close the lab and is not a dead button either: it opens a "Leave the lab?"
sheet with "Keep working" as the primary action and "Leave the lab"; back again closes the sheet.
The X closes at once, as the owner asked.

The lesson's lab panel (`LabPanel`) has no WebView; it opens this screen. The web panel has its
own copy of the page policy (`apps/web`) and is not changed; the phone's web export used for the
gallery reads the same helper, where a viewport in a frame has no effect.

## Consequences

- Zoom is a help for low vision, and it is gone inside labs. The owner chose this because kids
  lost their work by accident. Text size follows the device as much as before: nothing changed
  there (Android `textZoom` is not set; iOS pages never followed Dynamic Type).
- JavaScript only: no native module, no dependency, no app config change; it ships by App update.
- Not tried on a real phone. The least certain of the three is the focus zoom on an iPhone for an
  input under 16 px, which rests on WebKit honouring `maximum-scale=1` in WKWebView.
