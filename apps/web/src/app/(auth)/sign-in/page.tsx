import type { Metadata } from 'next';

import {
  SignInScreen,
  areParentsWelcome,
  getTurnstileSiteKey,
  isSignInConfigured,
  isWhatsappOffered,
  readSignInReason,
  signIn,
  signInByNumber,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.signIn.title };

export default async function SignInPage({ searchParams }: PageProps<'/sign-in'>) {
  const [params, whatsappOn] = await Promise.all([searchParams, isWhatsappOffered()]);
  const next = typeof params.next === 'string' ? params.next : undefined;
  return (
    <SignInScreen
      action={signIn}
      next={next}
      numberAction={whatsappOn ? signInByNumber : undefined}
      reason={readSignInReason(params.reason)}
      parents={areParentsWelcome()}
      configured={isSignInConfigured()}
      turnstileSiteKey={getTurnstileSiteKey()}
    />
  );
}
