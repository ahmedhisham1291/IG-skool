// /robots.txt: a search engine may visit while the web is open to parents (docs/adr/0122). What it
// lists is not decided here: the noindex header keeps all but the four public pages out, and the
// sign-in guard keeps the panel closed (next.config.ts, src/proxy.ts).

import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import { env } from '@/lib/env';
import { robotsRules } from '@/lib/security-txt';

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Read on request: PARENT_WEB is set on the host, not baked into the build.
  await connection();
  return { rules: robotsRules(env.parentWeb) };
}
