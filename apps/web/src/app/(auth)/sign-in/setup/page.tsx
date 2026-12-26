import type { Metadata } from 'next';

import {
  SetupScreen,
  finishEnrolment,
  getSetupContext,
  getTurnstileSiteKey,
  signOut,
  startPhoneEnrolment,
  startTotpEnrolment,
} from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.setup.title };

export default async function SetupPage({ searchParams }: PageProps<'/sign-in/setup'>) {
  const [params, context] = await Promise.all([searchParams, getSetupContext()]);
  return (
    <SetupScreen
      whatsappOn={context.whatsappOn}
      totpOn={context.totpOn}
      phoneFirst={context.phoneFirst}
      knownPhone={context.phone}
      siteKey={getTurnstileSiteKey()}
      actions={{
        startTotp: startTotpEnrolment,
        startPhone: startPhoneEnrolment,
        finish: finishEnrolment,
      }}
      signOut={signOut}
      next={typeof params.next === 'string' ? params.next : undefined}
    />
  );
}
