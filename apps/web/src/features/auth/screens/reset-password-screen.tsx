import { ROUTES } from '@/lib/access/routes';
import { AuthFrame } from '../components/auth-frame';
import { ResetFlow, type ResetActions, type ResetStep } from '../components/reset-flow';
import { type ShownFailure } from '../model/failures';

interface ResetPasswordScreenProps {
  actions: ResetActions;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  /** Null while Turnstile is off: the form then sends no pass. */
  turnstileSiteKey?: string | null;
  initial?: ResetStep;
  initialFailure?: ShownFailure;
  initialChannel?: 'email' | 'whatsapp';
}

/** "Forgot password?" from the sign-in page (review E-2): a code by email, then set-password. */
function ResetPasswordScreen({
  actions,
  configured,
  turnstileSiteKey,
  initial,
  initialFailure,
  initialChannel,
}: ResetPasswordScreenProps) {
  return (
    <AuthFrame>
      <ResetFlow
        configured={configured}
        actions={actions}
        siteKey={turnstileSiteKey ?? null}
        signInHref={ROUTES.signIn}
        initial={initial}
        initialFailure={initialFailure}
        initialChannel={initialChannel}
      />
    </AuthFrame>
  );
}

export { ResetPasswordScreen };
