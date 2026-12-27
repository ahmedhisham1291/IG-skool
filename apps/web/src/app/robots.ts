// /robots.txt: a search engine may read the four public pages while the web is open to parents
// (docs/adr/0122) and nothing else. This only asks; the noindex header and the sign-in guard
// are what keep the panel out (next.config.ts, src/proxy.ts).

import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import { env } from '@/lib/env';
import { robotsRules } from '@/lib/security-txt';

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Read on request: PARENT_WEB is set on the host, not baked into the build.
  await connection();
  return { rules: robotsRules(env.parentWeb) };
}
