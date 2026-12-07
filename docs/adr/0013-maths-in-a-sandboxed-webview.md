# 0013 Maths in a sandboxed WebView; players in a stack above the kid tabs

- Status: accepted
- Date: 2026-12-07
- Work item: W12

## Context

Questions, options, solutions and lesson notes are Markdown with LaTeX written by editors, and must be treated as untrusted. The phone renders KaTeX in a WebView from bundled assets only. The quiz and exam players need the whole screen and a Back that returns to the lesson, while the kid's tabs live in `app/(kid)/kid/_layout.tsx`.

## Decision

- One kit component, `MathView` (`apps/mobile/src/ui`), reads a small Markdown subset (paragraphs, headings, lists, bold, italic, code, `$...$`, `$$...$$`). Nothing in the content is read as markup: text keeps its characters, every one is escaped in the HTML, so every tag in the page is one the app or KaTeX wrote. Content without maths is drawn as native text (Inter, device font size, no WebView).
- Maths is rendered to HTML in the app's JavaScript with `katex.renderToString` (`trust: false`, `strict: 'ignore'`, `maxSize` and `maxExpand` limits); every text run is escaped. The WebView gets one page: that HTML, the KaTeX style sheet with its fonts inlined as woff2 data URIs (`src/ui/math/katexCss.generated.ts`, written by `pnpm --filter @ig-skool/mobile katex-css`), and one fixed script that reports the page height.
- The page has a Content-Security-Policy of `default-src 'none'`, fonts and images from `data:` only, and the height script allowed by its sha256 hash. Navigation away from the page, new windows and file access are refused. The only message read is `{"type":"height","value":n}`, checked by `parseHeightMessage`.
- The web export (gallery and screenshots) uses `MathView.web.tsx`, which inserts the same sanitised HTML into the page.
- The players are routes in `app/(kid)/(study)/kid/...`: the same `/kid/...` addresses, but in the `(kid)` stack above the tabs. The tab files are untouched.

## Options considered

- Running KaTeX inside the WebView: more script surface in the page and a second copy of KaTeX to bundle.
- MathML output with no fonts: smaller, but uneven across Android WebView versions.
- Hidden tabs (`href: null`) for the players: the tab bar's back behaviour does not return to the lesson, and tab screens stay mounted between attempts.

## Consequences

The bundle grows by about 360 KB for the fonts. A katex update needs `katex-css` to be run again; a test fails until it is. Text around maths in the WebView uses the system sans serif when Inter is not installed on the device.
