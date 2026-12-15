# 0084 Attached files open inside the app, under the screenshot block

- Status: accepted
- Date: 2026-12-15
- Work item: review of 15 Dec (owner's decision: screenshots are blocked everywhere, also on files)

## Context

- A file a teacher or admin attaches (PDF, PNG or JPEG, at most 20 MB, private bucket, signed read
  link of 5 minutes from `attachment-url`) was opened with `expo-web-browser`: Chrome Custom Tabs
  on Android, Safari View Controller on iOS.
- Android: Custom Tabs is Chrome's own activity in Chrome's own process. The app's
  `FLAG_SECURE` (expo-screen-capture sets it on our activity's window only) does not reach it, so
  a kid could screenshot or record every attached file.
- iOS: expo-screen-capture 58 hides the app by moving the key window's layer into the canvas of a
  secure text field (`SecureWindowCanvas.swift`); recording gets a black view added to the key
  window's first subview. The Safari sheet is presented by expo-web-browser in our key window
  (`overFullScreen`), but its content is a remote view rendered by another process. Whether the
  secure canvas hides that remote content could not be proven by reading the code, and the
  recording cover sits under a presented sheet. Treated as not covered.
- Links (`kind = link`, any https site) cannot be protected: the site is not ours. They keep
  opening in the person's browser after the shared https check.

## Options weighed

1. **System browser sheet** (before): no protection on Android, unproven on iOS. Refused.
2. **Images in the app's image view, PDFs in WKWebView's own PDF rendering**: iOS only; Android's
   WebView cannot show PDFs, and WKWebView's PDF view offers text selection and a share menu.
3. **A native PDF module** (Android `PdfRenderer`, iOS PDFKit, or a library around them): needs a
   new app build for both stores (the fingerprint changes, docs/APP_UPDATES.md), native code that
   cannot be built or tested in this workspace, and a new native dependency.
4. **pdf.js in a bundled WebView page** (chosen): one renderer for both platforms, pure
   JavaScript, so it ships as an over-the-air update to the builds already out; nothing native
   changes.

Refusing to open PDFs on Android was rejected: the worksheet is what the kid needs, and a refusal
would only send families to ask the teacher for the file by other means, unprotected.

## Decision

- **Files never go to the system browser.** Opening a file shows the app's own viewer, a full
  screen React Native `Modal`. On Android React Native copies the activity's `FLAG_SECURE` to the
  modal's window (`ReactModalHostView.kt`); on iOS the modal is presented in the protected key
  window. The video player's full screen already relies on the same.
- The viewer asks `attachment-url` for a fresh signed link on every open, downloads the bytes
  once (`fetchFileBytes`, 2 minute limit), checks size and first bytes against the stated type
  (`checkFileBytes`, the same rule as uploads) and keeps them **in memory only**: a TanStack query
  with `gcTime: 0`, dropped as soon as the viewer closes. **No temporary file is written**, so
  there is nothing to delete, share or export.
- Adding a file is the one place a copy lands on disk: the system picker copies the teacher's
  file into the app's cache so it can be read. The copy is deleted with `expo-file-system` (now a
  direct dependency; it was already linked as a dependency of `expo`) once the file was sent,
  when another file is picked in its place, and when the screen closes; after a failed send it
  stays, so Add can try again. Only paths inside the app's cache directory are ever deleted.
- **Images** are shown from a `data:` URI in `RemoteImage`, so they do not go through the image
  disk caches that a network URL would use. Pinch to zoom on iOS.
- **PDFs** are drawn by `pdfjs-dist` 6.5.438 (legacy build) inside one bundled page in the locked
  WebView (`model/pdfPage.ts`):
  - the page is built in the app from `pdfViewer.generated.ts` (written by
    `apps/mobile/scripts/pdf-viewer.mjs` from the installed package; CI's `checks` job runs the
    script's `--check`, which builds again from `node_modules` and fails when any generated value
    differs, so a hand edit fails even when it updates the hashes too) and carries the file as
    base64 in a data block that never runs; nothing but base64 characters is accepted there;
  - its Content-Security-Policy allows exactly three scripts by sha256 (pdf.js's worker code, the
    library, the viewer script) and no network of any kind (`default-src 'none'`, no
    `connect-src`, no `unsafe-eval`; `isEvalSupported: false`);
  - pdf.js runs its worker code on the page's main thread (its "fake worker"), so no worker,
    wasm, font or CMap file is fetched; non-embedded fonts fall back to system fonts;
  - pages are canvases drawn as they come near the screen and cleared when far away; there is no
    text or annotation layer, so nothing can be selected, copied or followed;
  - the WebView refuses every navigation, window, file access, link preview and cache, and reads
    only the page's checked `shown` and `failed` messages (CLAUDE.md, "WebViews load bundled
    content only with messages checked").
- `pdfjs-dist` is a **devDependency** read at build time only; its optional Node canvas
  (`@napi-rs/canvas`) is never installed (`ignoredOptionalDependencies`). The bundle grows by
  about 1.9 MB of JavaScript (the labs already carry 1.7 MB the same way).
- The regenerate command is not a `package.json` script on purpose: `@expo/fingerprint` hashes the
  scripts, and a new one would ask for a new build for no native reason. The fingerprint was
  computed with and without this change's `package.json` and is the same.

## Consequences

- No new app build is needed: the change reaches phones with the next "App update".
- To check on real phones (nothing here was tried on one): a screenshot and a screen recording
  of an open PDF and an open image are black or refused on Android and iOS; a 20 MB, 30 page PDF
  opens, scrolls and zooms without the WebView being killed on a low-end Android phone; a scanned
  worksheet (JPEG images inside the PDF) draws; JPEG 2000 images inside a PDF do not draw
  (no wasm), which is rare in worksheets.
- Large files pass through the JavaScript bridge as one base64 string (up to 27 MB); a phone short
  of memory may fail to open the largest files and shows the retry state.
- A PDF of more than 10,000 pages is answered `failed` by the page itself. The page sends
  `progress` once the file is read and every 25 pages; a page that sends nothing for 60 seconds
  counts as failed, and the viewer shows the error and its retry instead of the skeleton. Each
  retry waits 60 seconds longer than the one before, so a file that is only slow opens in the end.
  Over the whole wait the limit is 10 minutes (20 after one retry, and so on), progress or not,
  so a page that sends progress just under once a minute cannot keep the skeleton up for ever.
  The bytes are already on the phone by then, so the connection plays no part; 10 minutes is many
  times what reading and laying out a 20 MB file takes on a slow phone.
- The download asks the HTTP stack not to store the file: `cache: 'no-store'` for a browser, and
  on the phone a `Cache-Control: no-store` request header, which OkHttp's cache on Android obeys
  (the phone's fetch ignores the cache mode). Whether iOS's URL cache obeys a request header is
  not proven on a device; Storage's signed links expire after 5 minutes.
- Updating pdf.js: bump `pdfjs-dist`, run `node scripts/pdf-viewer.mjs` in `apps/mobile`, commit
  the generated file; `node scripts/pdf-viewer.mjs --check` (run in CI, with its node test)
  compares it with the package.
