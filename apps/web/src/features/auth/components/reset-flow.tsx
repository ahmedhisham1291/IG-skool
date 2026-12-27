'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import type { ResetCodeInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { ChannelChoice, type ResetChannel } from './channel-choice';
import { CodeForm } from './code-form';
import { PhoneReset, type PhoneResetActions } from './phone-reset';
import { ResetRequestForm, type ResetRequestAction } from './reset-request-form';
import { StepCaptcha } from './step-captcha';

export type ResetCodeAction = (input: ResetCodeInput) => Promise<AuthResult>;

export interface ResetActions {
  /** The ways by WhatsApp; absent while it is not offered. */
  phone?: PhoneResetActions;
  request: ResetRequestAction;
  verify: ResetCodeAction;
}

export type ResetStep = { step: 'email' } | { step: 'code'; email: string };

interface ResetFlowProps {
  actions: ResetActions;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  siteKey: string | null;
  signInHref: string;
  /** For the gallery: start at a given step, or after a failed try. */
  initial?: ResetStep;
  initialFailure?: AuthFailure;
  initialChannel?: ResetChannel;
}

/** "Forgot password?": the address, then the 6-digit code from the email. */
function ResetFlow({
  actions,
  configured,
  siteKey,
  signInHref,
  initial,
  initialFailure,
  initialChannel = 'email',
}: ResetFlowProps) {
  const t = strings.auth.reset;
  const [channel, setChannel] = useState<ResetChannel>(initialChannel);
  const choice = actions.phone ? <ChannelChoice value={channel} onChange={setChannel} /> : null;
  const [state, setState] = useState<ResetStep>(initial ?? { step: 'email' });
  const [email, setEmail] = useState(state.step === 'code' ? state.email : '');
  const onThrow = useCallback(() => fail('network'), []);
  const verify = useServerAction(actions.verify, onThrow, { exclusive: true });
  const captcha = useStepCaptcha(siteKey);
  const verifyFailure = verify.result && !verify.result.ok ? verify.result : initialFailure;

  const back = (
    <Link
      href={signInHref}
      className="mt-2 inline-flex min-h-11 items-center self-start text-sky-deep type-body underline-offset-4 hover:underline"
    >
      {t.back}
    </Link>
  );

  if (actions.phone && channel === 'whatsapp') {
    return (
      <div className="flex flex-col">
        <PhoneReset actions={actions.phone} siteKey={siteKey} choice={choice} />
        {back}
      </div>
    );
  }

  if (state.step === 'email') {
    return (
      <div className="flex flex-col">
        <AuthHeading title={t.title} body={actions.phone ? t.bodyChoice : t.body} />
        {choice}
        {configured ? null : (
          <Notice tone="error" className="mb-6">
            {strings.auth.failures.not_configured}
          </Notice>
        )}
        <ResetRequestForm
          action={actions.request}
          siteKey={siteKey}
          defaultEmail={email}
          initialFailure={initialFailure}
          onSent={(sentTo) => {
            setEmail(sentTo);
            verify.reset();
            setState({ step: 'code', email: sentTo });
          }}
        />
        {back}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <AuthHeading title={t.codeTitle} body={<span data-testid="reset-sent">{t.sent}</span>} />
      <CodeForm
        submitLabel={t.codeSubmit}
        pending={verify.pending}
        failure={verifyFailure}
        onSubmit={(code) =>
          captcha.withPass((captchaToken) => {
            void verify.run({ email: state.email, code, captchaToken }).then(captcha.renew);
          })
        }
      />
      {captcha.waiting ? (
        <Notice tone="info" className="mt-4">
          {strings.auth.emailCode.captchaWait}
        </Notice>
      ) : null}
      <StepCaptcha captcha={captcha} action="password-reset" />
      <Button
        variant="tertiary"
        className="mt-6 self-start"
        onClick={() => setState({ step: 'email' })}
      >
        {t.again}
      </Button>
      {back}
    </div>
  );
}

export { ResetFlow };
