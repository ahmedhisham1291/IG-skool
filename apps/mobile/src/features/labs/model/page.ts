// The labs bundled with the app (docs/adr/0034) and the policy their WebView page runs under.
// The page is the lab file as written, unpacked from pages.generated.ts when it is opened
// (docs/adr/0154); nothing is fetched or read from files, so the WebView needs no file access and no network.

import { isBundledLab, labTasksSchema, withLabFonts } from '@ig-skool/shared';

import { unpack } from '@/lib/packed';
import { LAB_FONT_CSS, LAB_PAGES } from './pages.generated';

function bundled(slug: string | null | undefined) {
  if (!isBundledLab(slug) || !Object.hasOwn(LAB_PAGES, slug)) return null;
  return LAB_PAGES[slug] ?? null;
}

/**
 * The page of a bundled lab with the bundled fonts, or null for any other slug. It unpacks the page
 * on each call: only for a lab that opens. What a list needs is in `hasLab` and `labName`.
 */
export function labPage(slug: string | null | undefined): string | null {
  const lab = bundled(slug);
  return lab ? withLabFonts(unpack(lab.packed), LAB_FONT_CSS) : null;
}

/** True when the app carries this lab: the lesson screen shows its Lab tab only then. */
export function hasLab(slug: string | null | undefined): slug is string {
  return bundled(slug) !== null;
}

/** The title of a bundled lab, or null, without unpacking its page. */
export function labName(slug: string | null | undefined): string | null {
  return bundled(slug)?.title ?? null;
}

/** The lab's own <title>, as plain text, or null. */
export function labTitle(html: string): string | null {
  const match = /<title>([^<]{1,120})<\/title>/i.exec(html);
  const title = match?.[1]?.trim();
  return title ? title : null;
}

/**
 * Inline script and style only; no request of any kind leaves the page (default-src 'none'
 * covers fetch, frames, fonts, media and workers), and forms and <base> go nowhere.
 */
export const LAB_PAGE_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  'img-src data:',
  'font-src data:',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

/**
 * No zoom inside a lab (docs/adr/0082): kids lost their work to pinch, double-tap and the zoom iOS
 * makes when a small input gets focus. The app's viewport replaces any the page declares.
 */
export const LAB_VIEWPORT =
  'width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover';

const VIEWPORT_META = `<meta name="viewport" content="${LAB_VIEWPORT}">`;

/**
 * The first in the head, so the page's own inputs and controls still win: a text input the page
 * left at the browser's small default gets 16px, the size below which iOS zooms on focus.
 */
export const LAB_INPUT_FLOOR_CSS =
  'input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]),select,textarea{font-size:16px}';

/**
 * The last in the head, and important, so the page cannot undo it: pinch and double tap do not
 * zoom (pan-x pan-y leaves scrolling; a page's own touch-action: none on a drag area still
 * applies, the effective value is the intersection), and the text never inflates by itself.
 */
export const LAB_NO_ZOOM_CSS =
  'html,body{touch-action:pan-x pan-y!important;-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}';

const META = `<meta http-equiv="Content-Security-Policy" content="${LAB_PAGE_CSP}">${VIEWPORT_META}<style>${LAB_INPUT_FLOOR_CSS}</style>`;
const LAST = `<style>${LAB_NO_ZOOM_CSS}</style>`;

/** True for a <meta ...> tag whose name is viewport, in any case or quoting. */
function isViewportMeta(tag: string): boolean {
  return /\bname\s*=\s*["']?viewport\b/i.test(tag);
}

/**
 * The page with each of its own viewport tags replaced by the app's. A plain scan, linear in the
 * length of the page.
 */
function withLabViewport(html: string): string {
  const lower = html.toLowerCase();
  let out = '';
  let from = 0;
  for (;;) {
    const open = lower.indexOf('<meta', from);
    const close = open < 0 ? -1 : lower.indexOf('>', open);
    if (close < 0) return out + html.slice(from);
    const tag = html.slice(open, close + 1);
    out += html.slice(from, open) + (isViewportMeta(tag) ? VIEWPORT_META : tag);
    from = close + 1;
  }
}

/** The no-zoom style after everything in the head, or at the end when there is no head end. */
function withLastStyle(html: string): string {
  const end = html.toLowerCase().indexOf('</head');
  return end < 0 ? `${html}${LAST}` : `${html.slice(0, end)}${LAST}${html.slice(end)}`;
}

/**
 * The page with the policy as the very first thing the parser sees, before any byte the lab
 * wrote: a `<head>` in a comment or a script string, or a script before the head, cannot run
 * ahead of it. The lab's own doctype, `<html ...>` and `<head ...>` that follow are parse
 * errors the HTML parser ignores (its `<html>` attributes, such as `lang`, still apply), so its
 * head content stays in this head. Then the app's viewport in place of the page's, and the
 * no-zoom style after the page's own styles.
 *
 * `tasks` are the questions finished before, for a lab that goes on where it stopped (docs/adr/0199):
 * noughts and ones only, checked here again because they are written into the page.
 */
export function withLabPolicy(html: string, tasks?: string | null): string {
  const page = withLabViewport(html).replace(/^\uFEFF?\s*<!doctype html\s*>/i, '');
  const resume = labTasksSchema.safeParse(tasks);
  const script = resume.success ? `<script>window.LAB_TASKS="${resume.data}"</script>` : '';
  return withLastStyle(`<!doctype html><head>${META}${script}${page}`);
}

/**
 * Whether the WebView may load a URL, for one page. The page itself loads once (iOS asks with
 * about:blank, some Android versions with a data URL, others do not ask), and only before its
 * load has started; after that only jumps inside it (about:blank#...) are allowed. Every other
 * URL, a second about:blank or data URL included, is refused, even while the page is parsing,
 * and never handed to the system.
 */
export interface LabNavigation {
  allow: (url: string) => boolean;
  /** The page's load has started (or ended): from now on only jumps inside it. */
  started: () => void;
}

export function labNavigation(): LabNavigation {
  let firstLoadUsed = false;
  return {
    allow(url) {
      if (url.startsWith('about:blank#')) return true;
      if (firstLoadUsed) return false;
      if (url !== 'about:blank' && !url.startsWith('data:text/html')) return false;
      firstLoadUsed = true;
      return true;
    },
    started() {
      firstLoadUsed = true;
    },
  };
}
