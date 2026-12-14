import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ConfirmLinkScreen, confirmEmailLink, readEmailLink } from '@/features/auth';
import { ROUTES } from '@/lib/access';
import { strings } from '@/strings';

// The link in an invite or reset email. A GET only shows the page: the token is spent by its
// button (review E-2). The address carries the token, so the page sends no Referer
// (next.config.ts) and loads nothing from another origin.
export const metadata: Metadata = { title: strings.auth.confirm.title, referrer: 'no-referrer' };

export default async function ConfirmLinkPage({ searchParams }: PageProps<'/auth/confirm'>) {
  const link = readEmailLink(await searchParams);
  if (!link) redirect(`${ROUTES.signIn}?reason=link_invalid`);
  return <ConfirmLinkScreen link={link} action={confirmEmailLink} />;
}
