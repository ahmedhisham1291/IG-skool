# 0034 Lesson labs: bundled pages, a locked WebView, a sandboxed frame

- Status: accepted
- Date: 2026-12-13
- Work item: W41

## Context

A lesson can have an interactive lab: one self-contained HTML file at
`content/<year>/<unit>/<lesson>/lab.html`, with inline CSS and JavaScript and no network. A lab
reports progress with `window.ReactNativeWebView.postMessage(JSON.stringify({ type:
'lab-progress', done, total }))` and sends nothing else. Labs are written by us and reviewed, but
they run script, so both apps must treat them as untrusted pages. The phone may only load bundled
content in a WebView, with messages checked (CLAUDE.md, "Security rules"); the web panel has a
nonce-based policy with no inline script.

## Decision

- **Data.** `lessons.lab_slug` (nullable text, checked as `y<year>-<lesson folder>`, at most 80
  characters) names a lab; the slug of `content/year-8/01-integers/1-3-square-cube-roots/lab.html`
  is `y8-1-3-square-cube-roots`. The lessons policies are unchanged: editors write, readers read it
  with a live lesson. A lesson pack may carry `lesson.lab_slug`, and `import_lesson_pack` stores
  it. The web editor offers the bundled slugs (`LAB_SLUGS` in `packages/shared`) or none.
- **Bundling: generated and committed.** `node tooling/labs/labs.mjs` checks every lab and writes
  `packages/shared/src/labs/slugs.generated.ts` (the slugs), and the pages as strings into
  `apps/mobile/src/features/labs/model/pages.generated.ts` and
  `apps/web/src/features/labs/model/pages.generated.ts`. The CI `checks` job runs it with
  `--check`, which fails when a lab breaks a rule or a generated file is out of date. Whoever adds
  or changes a `lab.html` runs the script and commits the result. Each app has its own copy
  because apps may only import the root of `@ig-skool/shared`, and the pages must stay out of the
  Edge Functions and the web panel's browser bundle.
- **Rules for a lab** (the script, CI): under 300 KB, no `<script src`, no `eval(`, no `http(s)://`
  or `//` address in `src`, `href`, `action`, `poster`, `srcset`, CSS `url()` or `@import`,
  `fetch(` or `import`. `packages/shared/src/labs/content.test.ts` also parses every
  `content/**/pack.json` with `parseLessonPack` and checks that every lab is in `LAB_SLUGS`.
- **Phone.** A Lab tab on the lesson screen, only when the lesson's slug is in the app's registry,
  opens `/kid/lab/<slug>` full screen. The tab is filled through the `lessonLab` slot (ADR 0043):
  the labs fill's `shows` answers whether the app carries the slug, so `learn` never imports
  `labs`, and removing labs means deleting its folder, its route and its line in `src/slots.ts`.
  The WebView keeps the system text size (no fixed `textZoom`), as every screen respects the
  device font size. The WebView gets the page as an HTML string (no file, no
  URL), with a `<meta>` Content-Security-Policy as the first thing the parser sees (`<!doctype
  html><head><meta ...>` before any byte of the lab, review of 15 December: a `<head>` found by a
  pattern could sit in a comment or a script string, after a script of the lab; the lab's own
  doctype, `<html>` and `<head>` that follow are parse errors the parser ignores, `<html lang>`
  still applies, and all 31 labs of that day parse to the same document as before):
  `default-src 'none';
  script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri
  'none'; form-action 'none'`. File access, DOM storage, windows, link previews, cookies and the
  cache are off. `onShouldStartLoadWithRequest` allows the page's own first load once
  (`about:blank`, or a `data:text/html` URL on some Android versions), and only before the load
  has started (`onLoadStart`; Android does not ask for the first load, iOS asks before it
  starts), then jumps inside it (`about:blank#...`) only: a script running while the page parses
  cannot send the WebView to a `data:` page without the policy. `labs.mjs --check` also refuses
  a lab that does not open with its doctype, `<html>` and `<head>`, any navigation (`location`,
  `window.open`, `document.write`) or network API in its scripts and `on...=` handlers (not its
  visible text or other attributes, so content agents get no false alarm), a `<meta
  http-equiv="refresh">`, and `javascript:` or `data:` links and form targets: a first line
  before the phone. `originWhitelist` is `['*']` on purpose: react-native-webview hands
  any URL outside that list to the system (`Linking.openURL`, so a browser or the phone app) before
  our check runs, so a "minimal" list would let a lab open the browser; with `*` every URL reaches
  our check and is refused there. Messages are read with `parseLabMessage` (zod, strict object,
  `lab-progress` only, `done <= total <= 500`, at most 200 characters); everything else is
  dropped. The root layout's screenshot and recording block covers this screen too.
- **Progress stays on the phone, for the session.** A small Zustand store keeps the last report
  per lab in memory. Nothing is written to the server: progress writes are Edge-Function-only.
  Follow-up: a `save-lab-progress` function and a `lab_progress` table if labs should count.
- **Web panel.** The lesson preview shows a Lab tab with an `<iframe sandbox="allow-scripts">`
  (no `allow-same-origin`, so the lab gets an opaque origin) pointing at
  `/admin/content/labs/<slug>`, a route behind the editor guard that serves the bundled page. That
  route has its own policy, set by the proxy and by the route: `default-src 'none'; script-src
  'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none';
  form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts`, and `X-Frame-Options:
  SAMEORIGIN`. Every other page keeps the nonce policy; its `frame-src` now names only
  `<panel origin>/admin/content/labs/` (and Turnstile when configured).

## Options considered

- **Labs as bundled files loaded from `file://`** (an Expo asset): needs file access in the
  WebView, and on Android `allowFileAccess` opens every file URL to the page. Strings need none.
- **Generating at build time, not committed**: a content-only pull request would change what the
  apps carry without a diff, Turborepo's cache does not see `content/`, and typecheck and Jest
  would need the script first. Committed files with a CI check keep it visible and simple.
- **A nonce for the lab's scripts on the web**: the lab is a static file with many inline handlers
  and styles; rewriting it per request is fragile. `'unsafe-inline'` on one route whose page can
  reach nothing (no network, opaque origin, no forms) costs less than it seems, and the main
  policy keeps no `'unsafe-inline'`.
- **`srcdoc` on the web** instead of a route: the frame would inherit the panel's policy, which
  refuses inline script.

## Consequences

Adding or changing a lab is: put `lab.html` in its lesson folder, run `node
tooling/labs/labs.mjs`, commit the three generated files. Each lab adds its size to the phone bundle and to the web
panel's server bundle; 300 KB is the cap per lab. Lab
progress is lost when the app closes until the follow-up above. react-native-webview's handling
of `originWhitelist` (URLs outside the list go to the system) also applies to `MathView`; it is
worth the same change there.
