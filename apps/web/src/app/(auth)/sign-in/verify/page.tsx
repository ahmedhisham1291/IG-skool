import type { Metadata } from 'next';

import {
  VerifyScreen,
  getTurnstileSiteKey,
  getVerifyContext,
  sendCode,
  signOut,
  verifyCode,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.verify.title };

export default async function VerifyPage({ searchParams }: PageProps<'/sign-in/verify'>) {
  const [params, context] = await Promise.all([searchParams, getVerifyContext()]);
  return (
    <VerifyScreen
      methods={context.methods}
      sendCode={sendCode}
      verifyCode={verifyCode}
      signOut={signOut}
      siteKey={getTurnstileSiteKey()}
      next={typeof params.next === 'string' ? params.next : undefined}
    />
  );
}
