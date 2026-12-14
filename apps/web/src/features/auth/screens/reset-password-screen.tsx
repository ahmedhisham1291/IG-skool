import { ROUTES } from '@/lib/access';
import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import { AuthFrame } from '../components/auth-frame';
import { ResetFlow, type ResetActions, type ResetStep } from '../components/reset-flow';
import type { AuthFailure } from '../model/failures';

interface ResetPasswordScreenProps {
  actions: ResetActions;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  /** Null while Turnstile is off: the form then sends no pass. */
  turnstileSiteKey?: string | null;
  initial?: ResetStep;
  initialFailure?: AuthFailure;
}

/** "Forgot password?" from the sign-in page (review E-2): a code by email, then set-password. */
function ResetPasswordScreen({
  actions,
  configured,
  turnstileSiteKey,
  initial,
  initialFailure,
}: ResetPasswordScreenProps) {
  return (
    <AuthFrame>
      {configured ? null : (
        <Notice tone="error" className="mb-6">
          {strings.auth.failures.not_configured}
        </Notice>
      )}
      <ResetFlow
        actions={actions}
        siteKey={turnstileSiteKey ?? null}
        signInHref={ROUTES.signIn}
        initial={initial}
        initialFailure={initialFailure}
      />
    </AuthFrame>
  );
}

export { ResetPasswordScreen };
