import { strings } from '@/strings';
import { Notice, type NoticeTone } from '@/ui/notice';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { SignInForm, type SignInAction } from '../components/sign-in-form';
import type { AuthFailure } from '../model/failures';
import type { SignInReason } from '../model/notices';

const REASON_TONE: Record<SignInReason, NoticeTone> = {
  idle: 'info',
  signed_out: 'info',
  refused: 'error',
  link_invalid: 'error',
  password_saved: 'success',
};

interface SignInScreenProps {
  action: SignInAction;
  next?: string;
  reason?: SignInReason | null;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  initialFailure?: AuthFailure;
}

function SignInScreen({ action, next, reason, configured, initialFailure }: SignInScreenProps) {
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
      <SignInForm action={action} next={next} initialFailure={initialFailure} />
    </AuthFrame>
  );
}

export { SignInScreen };
