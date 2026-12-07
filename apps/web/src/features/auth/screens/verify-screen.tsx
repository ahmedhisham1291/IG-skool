import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { VerifyForm, type SendCodeAction, type VerifyCodeAction } from '../components/verify-form';
import type { Method } from '../model/factors';
import type { AuthFailure } from '../model/failures';
import { SecondStepFooter } from './second-step-footer';

interface VerifyScreenProps {
  methods: Method[];
  sendCode: SendCodeAction;
  verifyCode: VerifyCodeAction;
  signOut: () => Promise<void>;
  next?: string;
  initialFailure?: AuthFailure;
  autoSend?: boolean;
  siteKey?: string | null;
}

function VerifyScreen({ methods, signOut, ...form }: VerifyScreenProps) {
  return (
    <AuthFrame>
      {methods.length > 0 ? (
        <VerifyForm methods={methods} {...form} />
      ) : (
        <>
          <AuthHeading title={strings.auth.verify.title} />
          <Notice tone="error">{strings.auth.failures.session_expired}</Notice>
        </>
      )}
      <SecondStepFooter signOut={signOut} />
    </AuthFrame>
  );
}

export { VerifyScreen };
