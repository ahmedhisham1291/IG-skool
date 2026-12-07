import type { Metadata } from 'next';

import {
  SignInScreen,
  getTurnstileSiteKey,
  isSignInConfigured,
  readSignInReason,
  signIn,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.signIn.title };

export default async function SignInPage({ searchParams }: PageProps<'/sign-in'>) {
  const params = await searchParams;
  const next = typeof params.next === 'string' ? params.next : undefined;
  return (
    <SignInScreen
      action={signIn}
      next={next}
      reason={readSignInReason(params.reason)}
      configured={isSignInConfigured()}
      turnstileSiteKey={getTurnstileSiteKey()}
    />
  );
}
