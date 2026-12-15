// The labs bundled with the app (docs/adr/0034) and the policy their WebView page runs under.
// The page is the lab file as written, from pages.generated.ts; nothing is fetched or read from
// files, so the WebView needs no file access and no network.

import { isBundledLab, withLabFonts } from '@ig-skool/shared';

import { LAB_FONT_CSS, LAB_PAGES } from './pages.generated';

/** The page of a bundled lab with the bundled fonts, or null for any other slug. */
export function labPage(slug: string | null | undefined): string | null {
  if (!isBundledLab(slug) || !Object.hasOwn(LAB_PAGES, slug)) return null;
  const page = LAB_PAGES[slug];
  return page === undefined ? null : withLabFonts(page, LAB_FONT_CSS);
}

/** True when the app carries this lab: the lesson screen shows its Lab tab only then. */
export function hasLab(slug: string | null | undefined): slug is string {
  return labPage(slug) !== null;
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
 * The page with the policy as the first thing in its <head>, before any of its own code, the
 * app's viewport in place of the page's, and the no-zoom style after the page's own styles.
 */
export function withLabPolicy(html: string): string {
  const page = withLabViewport(html);
  const head = /<head(\s[^>]*)?>/i.exec(page);
  if (head) {
    const at = head.index + head[0].length;
    return withLastStyle(`${page.slice(0, at)}${META}${page.slice(at)}`);
  }
  return `<!doctype html><head>${META}${LAST}</head>${page.replace(/^\s*<!doctype html>/i, '')}`;
}

/**
 * Whether the WebView may load a URL. The page itself loads once (as about:blank, or as a data
 * URL on some Android versions); after that only jumps inside it (about:blank#...) are allowed.
 * Every other navigation, link, window or redirect is refused, and never handed to the system.
 */
export function allowLabNavigation(url: string, loaded: boolean): boolean {
  if (url.startsWith('about:blank#')) return true;
  if (loaded) return false;
  return url === 'about:blank' || url.startsWith('data:text/html');
}
