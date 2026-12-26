import type { Metadata } from 'next';

import {
  ResetPasswordScreen,
  getTurnstileSiteKey,
  finishPhoneReset,
  isSignInConfigured,
  isWhatsappOffered,
  requestPasswordReset,
  requestPhoneReset,
  verifyPhoneReset,
  verifyResetCode,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.reset.title };

export default async function ResetPasswordPage() {
  const phone = (await isWhatsappOffered())
    ? { request: requestPhoneReset, verify: verifyPhoneReset, finish: finishPhoneReset }
    : undefined;
  return (
    <ResetPasswordScreen
      actions={{ request: requestPasswordReset, verify: verifyResetCode, phone }}
      configured={isSignInConfigured()}
      turnstileSiteKey={getTurnstileSiteKey()}
    />
  );
}
