# 0012 Maths in the web panel as MathML, and content changes audited by triggers

- Status: accepted
- Date: 2026-12-07
- Work item: W06

## Context

Lesson notes, question stems and solutions are Markdown with LaTeX, and they are untrusted input. The panel's Content-Security-Policy has `style-src 'self' 'nonce-...'` and no `'unsafe-inline'` (0009), so the browser refuses every `style="..."` attribute, including those in HTML set through `innerHTML`. KaTeX's default HTML output positions every glyph with such attributes.

Editors write the content tables directly under RLS, but `audit_log` has no write grant for signed-in users, and every content change must be recorded.

## Decision

- One kit component, `MathMarkdown` in `apps/web/src/ui`, renders Markdown with markdown-it (`html: false`, images off, links limited to http, https and mailto, opened with `rel="noopener noreferrer nofollow"`) and maths with KaTeX using `output: 'mathml'`, `trust: false`, `throwOnError: true`. MathML carries no style attributes, needs no KaTeX stylesheet or fonts, and is rendered natively by current browsers. A formula KaTeX cannot read is shown as its source, escaped, in a `math-error` element.
- `$...$` follows Pandoc's rule (no space inside the dollars, no digit after the closing one), so "$5 and $10" stays text; `\$` is a literal dollar.
- Content changes are written to `audit_log` by `security definer` triggers on `subjects`, `sections` and `lessons`, with the actor from `auth.uid()`.

## Options considered

- KaTeX HTML output with `'unsafe-inline'` styles: weakens the CSP for every page.
- KaTeX HTML output with a sanitiser that moves styles into classes: a large, fragile piece of code.
- Writing the audit rows from server actions: needs the service role key in the panel, which the security rules forbid, and misses changes made any other way.

## Consequences

- Maths looks slightly different from the phone app, which uses KaTeX's HTML output in a WebView. The look of MathML depends on the browser's maths font; Chrome, Safari and Firefox all render it.
- The question bank and any later page get the same safe renderer by importing `MathMarkdown`.
- Every write to the three content tables is audited, including reordering and cascaded deletes, whoever makes it.
