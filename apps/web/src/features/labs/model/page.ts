// The lab pages bundled with the web panel, for the lesson preview (docs/adr/0034).
import 'server-only';

import { isBundledLab } from '@ig-skool/shared';

import { LAB_PAGES } from './pages.generated';

/** The page of a bundled lab, or null for any other slug. */
export function labPage(slug: string): string | null {
  if (!isBundledLab(slug) || !Object.hasOwn(LAB_PAGES, slug)) return null;
  return LAB_PAGES[slug] ?? null;
}
