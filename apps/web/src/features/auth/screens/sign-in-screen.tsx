import { ROUTES } from '@/lib/access/routes';
import { strings } from '@/strings';
import { Notice, type NoticeTone } from '@/ui/notice';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { SignInForm, type NumberSignInAction, type SignInAction } from '../components/sign-in-form';
import type { AuthFailure } from '../model/failures';
import type { SignInReason } from '../model/notices';

const REASON_TONE: Record<SignInReason, NoticeTone> = {
  idle: 'info',
  signed_out: 'info',
  refused: 'error',
  replaced: 'info',
  link_invalid: 'error',
  parents_closed: 'info',
  password_saved: 'success',
};

interface SignInScreenProps {
  action: SignInAction;
  next?: string;
  reason?: SignInReason | null;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  /** Null while Turnstile is off: the form then sends no pass. */
  turnstileSiteKey?: string | null;
  initialFailure?: AuthFailure;
  /** Parents may use the web (PARENT_WEB): the page offers a new account. */
  parents?: boolean;
  /** Sign-in by WhatsApp number, while WhatsApp is offered. */
  numberAction?: NumberSignInAction;
}

function SignInScreen({
  action,
  next,
  reason,
  configured,
  turnstileSiteKey,
  initialFailure,
  parents = false,
  numberAction,
}: SignInScreenProps) {
  const t = strings.auth.signIn;
  return (
    <AuthFrame>
      <AuthHeading title={t.title} body={t.body} />
      {reason ? (
        <Notice tone={REASON_TONE[reason]} className="mb-6">
          {strings.auth.notices[reason]}
        </Notice>
      ) : null}
      {configured ? null : (
        <Notice tone="error" className="mb-6">
          {strings.auth.failures.not_configured}
        </Notice>
      )}
      <SignInForm
        action={action}
        next={next}
        numberAction={numberAction}
        siteKey={turnstileSiteKey ?? null}
        initialFailure={initialFailure}
        forgotHref={ROUTES.resetPassword}
        parentLinks={parents ? { signUp: ROUTES.signUp, confirm: ROUTES.signUpConfirm } : undefined}
      />
    </AuthFrame>
  );
}

export { SignInScreen };
