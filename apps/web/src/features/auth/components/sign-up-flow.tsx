'use client';

import Link from 'next/link';
import { useState } from 'react';

import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import type { AuthFailure } from '../model/failures';
import { AuthHeading } from './auth-frame';
import { EmailCodeStep, type ConfirmEmailAction } from './email-code-step';
import { ResetRequestForm, type ResetRequestAction } from './reset-request-form';
import { SignUpForm, type SignUpAction } from './sign-up-form';

export interface SignUpActions {
  signUp: SignUpAction;
  confirm: ConfirmEmailAction;
  resend: ResetRequestAction;
}

/**
 * `form`: a new account. `email`: an account whose email was never confirmed asks for a new code.
 * `code`: the code from the email. The password of the form goes with it and is never stored.
 */
export type SignUpStep =
  { step: 'form' } | { step: 'email' } | { step: 'code'; email: string; password?: string };

interface SignUpFlowProps {
  actions: SignUpActions;
  /** False while Supabase is not set up on this server. */
  configured: boolean;
  siteKey: string | null;
  signInHref: string;
  whatsappOn?: boolean;
  initial?: SignUpStep;
  /** For the gallery: the page after a failed try. */
  initialFailure?: AuthFailure;
}

function SignUpFlow({
  actions,
  configured,
  siteKey,
  signInHref,
  whatsappOn,
  initial,
  initialFailure,
}: SignUpFlowProps) {
  const t = strings.auth.signUp;
  const code = strings.auth.emailCode;
  const [state, setState] = useState<SignUpStep>(initial ?? { step: 'form' });
  const onSent = (email: string, password?: string) => setState({ step: 'code', email, password });
  const shared = { siteKey, onSent, initialFailure };

  return (
    <div className="flex flex-col">
      {state.step === 'code' ? (
        <EmailCodeStep
          email={state.email}
          password={state.password}
          confirm={actions.confirm}
          resend={actions.resend}
          siteKey={siteKey}
          initialFailure={initialFailure}
        />
      ) : (
        <>
          <AuthHeading
            title={state.step === 'email' ? code.askTitle : t.title}
            body={state.step === 'email' ? code.askBody : t.body}
          />
          {configured ? null : (
            <Notice tone="error" className="mb-6">
              {strings.auth.failures.not_configured}
            </Notice>
          )}
          {state.step === 'email' ? (
            <ResetRequestForm
              action={actions.resend}
              defaultEmail=""
              captchaAction="email-code"
              {...shared}
            />
          ) : (
            <SignUpForm action={actions.signUp} whatsappOn={whatsappOn} {...shared} />
          )}
        </>
      )}
      <Link
        href={signInHref}
        className="mt-4 inline-flex min-h-11 items-center self-start text-sky-deep type-body underline-offset-4 hover:underline"
      >
        {t.haveAccount}
      </Link>
    </div>
  );
}

export { SignUpFlow };
