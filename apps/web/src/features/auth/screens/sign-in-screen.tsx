import { displayCode, type ErrorKey } from '@ig-skool/shared';
import { ROUTES } from '@/lib/access/routes';
import { strings } from '@/strings';
import { ErrorCode } from '@/ui/error-notice';
import { Notice, type NoticeTone } from '@/ui/notice';
import { FailureNotice } from '../components/failure-notice';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { SignInForm, type NumberSignInAction, type SignInAction } from '../components/sign-in-form';
import { type ShownFailure } from '../model/failures';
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

/** The reasons that are errors have a code for support (docs/ERROR_CODES.md). */
const REASON_KEY: Partial<Record<SignInReason, ErrorKey>> = {
  refused: 'no_web_access',
  replaced: 'session_replaced',
  link_invalid: 'code_expired',
};

interface SignInScreenProps {
  action: SignInAction;
  next?: string;
  reason?: SignInReason | null;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  /** Null while Turnstile is off: the form then sends no pass. */
  turnstileSiteKey?: string | null;
  initialFailure?: ShownFailure;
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
          {REASON_KEY[reason] ? (
            <ErrorCode code={displayCode(REASON_KEY[reason])} className="mt-2" />
          ) : null}
        </Notice>
      ) : null}
      {configured ? null : <FailureNotice failure="not_configured" />}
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
