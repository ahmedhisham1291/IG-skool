import type { Metadata } from 'next';

import {
  ResetPasswordScreen,
  getTurnstileSiteKey,
  isSignInConfigured,
  requestPasswordReset,
  verifyResetCode,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.reset.title };

export default function ResetPasswordPage() {
  return (
    <ResetPasswordScreen
      actions={{ request: requestPasswordReset, verify: verifyResetCode }}
      configured={isSignInConfigured()}
      turnstileSiteKey={getTurnstileSiteKey()}
    />
  );
}
