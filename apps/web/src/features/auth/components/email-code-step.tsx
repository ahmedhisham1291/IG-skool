'use client';

import { useEffect } from 'react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { useCooldown } from '../hooks/use-cooldown';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { formatCountdown } from '../model/idle-timer';
import type { EmailCodeInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';
import { FailureNotice } from './failure-notice';
import type { ResetRequestAction } from './reset-request-form';
import { StepCaptcha } from './step-captcha';

export type ConfirmEmailAction = (input: EmailCodeInput) => Promise<AuthResult>;

/** One email a minute goes to an address. */
const RESEND_SECONDS = 60;

interface EmailCodeStepProps {
  email: string;
  /** What the parent typed on the form before this, held in this page's memory only. */
  password?: string;
  confirm: ConfirmEmailAction;
  resend: ResetRequestAction;
  siteKey: string | null;
  /** For the gallery: the page after a failed try. */
  initialFailure?: ShownFailure;
}

/** The 6-digit code from the sign-up email, and a new one after a minute. */
function EmailCodeStep({
  email,
  password,
  confirm,
  resend,
  siteKey,
  initialFailure,
}: EmailCodeStepProps) {
  const t = strings.auth.emailCode;
  const checked = useServerAction(confirm, failureOfThrow, { exclusive: true });
  const sent = useServerAction(resend, failureOfThrow, { exclusive: true });
  const captcha = useStepCaptcha(siteKey);
  const { remainingMs, start } = useCooldown(RESEND_SECONDS);
  useEffect(start, [start]);
  const failure = checked.result && !checked.result.ok ? checked.result : initialFailure;

  const check = (code: string) =>
    captcha.withPass((captchaToken) => {
      void checked.run({ email, code, password, captchaToken }).then(captcha.renew);
    });

  async function sendAgain() {
    const answer = await sent.run({ email, captchaToken: captcha.token });
    captcha.renew();
    if (answer?.ok) {
      checked.reset();
      start();
    }
  }

  return (
    <div>
      <AuthHeading title={t.title} body={<span data-testid="email-sent">{t.body(email)}</span>} />
      {sent.result && !sent.result.ok ? <FailureNotice failure={sent.result} /> : null}
      {sent.result?.ok ? (
        <Notice tone="success" className="mb-6">
          {t.sent}
        </Notice>
      ) : null}
      <CodeForm
        submitLabel={t.submit}
        pending={checked.pending}
        failure={failure}
        onSubmit={check}
      />
      {captcha.waiting ? (
        <Notice tone="info" className="mt-4">
          {captcha.needsTap ? strings.auth.signIn.captchaTap : t.captchaWait}
        </Notice>
      ) : null}
      <p className="mt-6 text-text-muted type-body">{t.nothing}</p>
      <StepCaptcha captcha={captcha} action="email-code" />
      <Button
        type="button"
        variant="tertiary"
        className="mt-2"
        disabled={remainingMs > 0 || sent.pending || checked.pending || !captcha.ready}
        onClick={() => void sendAgain()}
      >
        {remainingMs > 0 ? t.resendIn(formatCountdown(remainingMs)) : t.resend}
      </Button>
    </div>
  );
}

export { EmailCodeStep };
