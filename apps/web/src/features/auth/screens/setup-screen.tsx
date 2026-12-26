import type * as React from 'react';

import { AuthFrame } from '../components/auth-frame';
import { SetupFlow, type SetupActions } from '../components/setup-flow';
import { SecondStepFooter } from './second-step-footer';

type SetupFlowProps = React.ComponentProps<typeof SetupFlow>;

interface SetupScreenProps {
  actions: SetupActions;
  whatsappOn: boolean;
  totpOn?: boolean;
  phoneFirst?: boolean;
  knownPhone?: string;
  siteKey?: string | null;
  signOut: () => Promise<void>;
  next?: string;
  initial?: SetupFlowProps['initial'];
}

function SetupScreen({ signOut, ...flow }: SetupScreenProps) {
  return (
    <AuthFrame>
      <SetupFlow {...flow} />
      <SecondStepFooter signOut={signOut} />
    </AuthFrame>
  );
}

export { SetupScreen };
