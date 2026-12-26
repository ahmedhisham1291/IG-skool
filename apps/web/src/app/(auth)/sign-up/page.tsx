import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import {
  SignUpScreen,
  areParentsWelcome,
  confirmEmailCode,
  getTurnstileSiteKey,
  isSignInConfigured,
  isWhatsappOffered,
  resendEmailCode,
  signUp,
} from '@/features/auth';
import { ROUTES } from '@/lib/access';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.signUp.title };

export default async function SignUpPage() {
  if (!areParentsWelcome()) redirect(ROUTES.signIn);
  return (
    <SignUpScreen
      actions={{ signUp, confirm: confirmEmailCode, resend: resendEmailCode }}
      configured={isSignInConfigured()}
      whatsappOn={await isWhatsappOffered()}
      siteKey={getTurnstileSiteKey()}
    />
  );
}
