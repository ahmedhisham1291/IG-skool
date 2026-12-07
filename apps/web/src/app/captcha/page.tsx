import { turnstileSiteKeySchema } from '@ig-skool/shared';
import type { Metadata } from 'next';

import { CaptchaScreen, getTurnstileSiteKey } from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.captchaPage.title };

// The phone app may name its own site key (hostname-bound, public); otherwise the panel's.
export default async function CaptchaPage({ searchParams }: PageProps<'/captcha'>) {
  const params = await searchParams;
  const asked = turnstileSiteKeySchema.safeParse(params.sitekey);
  const panelKey = getTurnstileSiteKey();
  return <CaptchaScreen siteKey={panelKey ? (asked.success ? asked.data : panelKey) : null} />;
}
