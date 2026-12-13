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

const META = `<meta http-equiv="Content-Security-Policy" content="${LAB_PAGE_CSP}">`;

/** The page with the policy as the first thing in its <head>, before any of its own code. */
export function withLabPolicy(html: string): string {
  const head = /<head(\s[^>]*)?>/i.exec(html);
  if (head) {
    const at = head.index + head[0].length;
    return `${html.slice(0, at)}${META}${html.slice(at)}`;
  }
  return `<!doctype html><head>${META}</head>${html.replace(/^\s*<!doctype html>/i, '')}`;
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
