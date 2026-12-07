import type { Metadata } from 'next';

import {
  SecurityScreen,
  changePassword,
  finishAuthenticator,
  finishNumberChange,
  getPasswordContext,
  getSecurityContext,
  getTurnstileSiteKey,
  removeMethod,
  signOutEverywhere,
  startPhoneEnrolment,
  startTotpEnrolment,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.security.title };

export default async function SecurityPage() {
  const [state, passwordContext] = await Promise.all([getSecurityContext(), getPasswordContext()]);
  return (
    <SecurityScreen
      state={state}
      passwordContext={passwordContext}
      siteKey={getTurnstileSiteKey()}
      actions={{
        changePassword,
        authenticator: {
          startTotp: startTotpEnrolment,
          startPhone: startPhoneEnrolment,
          finish: finishAuthenticator,
        },
        number: {
          startTotp: startTotpEnrolment,
          startPhone: startPhoneEnrolment,
          finish: finishNumberChange,
        },
        removeMethod,
        signOutEverywhere,
      }}
    />
  );
}
