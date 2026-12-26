import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { FrontScreen } from '@/features/front';
import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { publicMetadata } from '@/lib/public-metadata';
import { strings } from '@/strings';

export const metadata: Metadata = publicMetadata({
  title: { absolute: strings.front.metaTitle },
  description: strings.front.metaDescription,
});

// The proxy sends a signed-in person to their home before this runs.
export default function Root() {
  if (!env.parentWeb) redirect(ROUTES.signIn);
  return <FrontScreen stores={env.stores} />;
}
