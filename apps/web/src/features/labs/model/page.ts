// The lab pages bundled with the web panel, for the lesson preview (docs/adr/0034).
import 'server-only';

import { isBundledLab, withLabFonts } from '@ig-skool/shared';

import { LAB_FONT_CSS, LAB_PAGES } from './pages.generated';

/** The page of a bundled lab with the bundled fonts, or null for any other slug. */
export function labPage(slug: string): string | null {
  if (!isBundledLab(slug) || !Object.hasOwn(LAB_PAGES, slug)) return null;
  const page = LAB_PAGES[slug];
  return page === undefined ? null : withLabFonts(page, LAB_FONT_CSS);
}
