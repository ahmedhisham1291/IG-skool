# 0052 Lesson texts checked with the apps' renderers; labs carry Jost and Inter

- Status: accepted
- Date: 2026-12-14
- Work item: W47

## Context

The lesson packs are Markdown with LaTeX, read by two renderers: the web panel's markdown-it with
KaTeX (MathML) and the phone's own small reader with KaTeX in a WebView. A text can pass the
schema and still show broken: a `$` that never closes because a space comes before it, a table
the phone does not read, LaTeX in the summary, which both apps show as plain text. The labs run
with no network, so the Jost and Inter they name in their styles were never loaded on a phone.

## Decision

- **Texts.** `tooling/content-check/check.mjs` (CI, `checks` job) imports the two real readers
  (`apps/web/src/ui/math-markdown-render.ts`, `apps/mobile/src/ui/math/markdown.ts`; Node strips
  their types) and renders every text a student sees in every pack: maths through KaTeX with a
  strict handler that fails on a warning, Markdown through both readers, failing on any markup
  left as text and when the two apps cut the maths differently. Titles and the summary must hold
  no markup. A few style rules catch maths that renders but reads wrong (`*` or `x` for times, an
  index of two characters without braces, a command without its backslash). It also checks each
  `captions.vtt`: WebVTT, cues in order, not overlapping, at most 20 characters a second.
- **The phone's reader stays small.** It has no tables; content writes a table as a list
  (docs/LESSON_PACK.md, "Writing the texts"), and the check refuses a table.
- **Lab fonts.** `tooling/labs/labs.mjs` writes `LAB_FONT_CSS` (Jost and Inter, Latin, variable,
  as data URIs, about 100 KB) once into each app's `pages.generated.ts`, and `withLabFonts` in
  `packages/shared` puts it at the top of the page's head; both apps' `labPage` use it, and the
  phone then adds its policy before it. Both policies already allow `font-src data:`; two labs had
  a stricter policy of their own and now allow it too.
- **Lab tests.** `apps/web/e2e/labs.spec.ts` (`pnpm labs`, its own Playwright config, no server)
  serves each bundled page under `LAB_CSP` with the fonts at phone and tablet size with touch, and
  fails on any request, console error, tap target under 44 points or sideways scrolling at twice
  the text size, and walks each lab's main paths.

## Options considered

- **Tables in the phone's reader**: more code in a reader that must stay safe and small, for two
  tables; a list says the same on a narrow screen.
- **Fonts inside each lab file**: four copies in each bundle and in each 300 KB budget.

## Consequences

A lesson with a formula KaTeX refuses, a stray `$` or a table cannot merge. Each app carries the
two font files once more (about 100 KB). The lab tests run in the `web` job after the
accessibility checks.
