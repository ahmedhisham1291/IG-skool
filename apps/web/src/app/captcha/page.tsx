import { turnstileSiteKeySchema } from '@ig-skool/shared';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { preload } from 'react-dom';

import { CaptchaScreen, getTurnstileSiteKey } from '@/features/auth';
import { strings } from '@/strings';
import { TURNSTILE_SCRIPT_URL } from '@/ui/turnstile-script';

export const metadata: Metadata = { title: strings.auth.captchaPage.title };

// The phone app may name its own site key (hostname-bound, public); otherwise the panel's.
export default async function CaptchaPage({ searchParams }: PageProps<'/captcha'>) {
  const params = await searchParams;
  const asked = turnstileSiteKeySchema.safeParse(params.sitekey);
  const panelKey = getTurnstileSiteKey();
  // Fetched beside the page's own scripts, not after them: a person waits for this page.
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  if (panelKey) preload(TURNSTILE_SCRIPT_URL, { as: 'script', nonce });
  return <CaptchaScreen siteKey={panelKey ? (asked.success ? asked.data : panelKey) : null} />;
}
