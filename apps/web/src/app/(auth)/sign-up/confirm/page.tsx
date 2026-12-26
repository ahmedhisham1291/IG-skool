import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import {
  SignUpScreen,
  areParentsWelcome,
  confirmEmailCode,
  getTurnstileSiteKey,
  isSignInConfigured,
  resendEmailCode,
  signUp,
} from '@/features/auth';
import { ROUTES } from '@/lib/access';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.emailCode.askTitle };

export default function ConfirmEmailPage() {
  if (!areParentsWelcome()) redirect(ROUTES.signIn);
  return (
    <SignUpScreen
      actions={{ signUp, confirm: confirmEmailCode, resend: resendEmailCode }}
      configured={isSignInConfigured()}
      siteKey={getTurnstileSiteKey()}
      initial={{ step: 'email' }}
    />
  );
}
