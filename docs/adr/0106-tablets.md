# 0106. Tablets: one column, a capped video, no tablet-only layouts (W175)

Date: 16 December 2026. Status: accepted.

## Context

The owner wants the app on iPads and Android tablets. With `ios.supportsTablet` Expo declares all four iPad orientations (Apple's iPad multitasking rule; Expo's own note says that from iOS 27 a resizable window ignores supported orientations), and Android 16 ignores `screenOrientation`, `resizeableActivity` and aspect-ratio limits on screens of 600 dp and wider for apps that target API 36, with no opt-out from API 37 (https://android-developers.googleblog.com/2025/01/orientation-and-resizability-changes-in-android-16.html). So on tablets the app runs upright, turned and in split windows, whatever `orientation: 'portrait'` says.

## Decision

- Keep `supportsTablet: true` and `orientation: 'portrait'` (phones stay upright).
- Every screen already keeps its content in one centred column of `layout.maxContentWidth` (560) plus padding, through the kit's `Screen`, `Sheet`, `Toast`, `Hero` and the lesson layout. No screen gets its own tablet layout.
- The lesson video was the one part that grew with the window. The kit's `mediaMaxWidth()` (`src/ui/hooks/useMediaMaxWidth.ts`) caps a 16:9 picture at the window width, `layout.maxMediaWidth` (960) and half the window's height; `VideoFrame` uses it and centres the picture on the ink band. On a phone held upright nothing changes.
- Labs keep the full width: the lab pages have their own responsive layouts and maximum widths (checked in renders). PDFs keep the full width.
- Store pictures: the iPad 13-inch set and Google Play phone, 7-inch and 10-inch sets come from the same gallery (`screenshots --store`); `screenshots --tablet` renders the main screens at tablet sizes for review.

## Consequences

Wide screens show more paper around the column; that is the design's "a lot of space". A two-column tablet layout can come later without changing screens, through the kit. Real-tablet checks are listed in docs/SETUP.md, "Tablets".
