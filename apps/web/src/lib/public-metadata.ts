// The metadata of the four public pages (front page, privacy, terms, support). They may be
// indexed while the web is open to parents (docs/adr/0122); every other page keeps the root
// layout's noindex and the X-Robots-Tag header of next.config.ts.
import type { Metadata } from 'next';

import { env } from './env';

export function publicMetadata(metadata: Metadata): Metadata {
  return env.parentWeb ? { ...metadata, robots: { index: true, follow: true } } : metadata;
}
