'use client';

import { useState } from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { VerifyForm, type SendCodeAction, type VerifyCodeAction } from '../components/verify-form';
import { SetupFlow, type SetupActions } from '../components/setup-flow';
import type { Method } from '../model/factors';
import { type ShownFailure } from '../model/failures';
import { SecondStepFooter } from './second-step-footer';

interface VerifyScreenProps {
  methods: Method[];
  sendCode: SendCodeAction;
  verifyCode: VerifyCodeAction;
  signOut: () => Promise<void>;
  next?: string;
  initialFailure?: ShownFailure;
  autoSend?: boolean;
  siteKey?: string | null;
  /** A parent who lost the phone proves a new number in place of the code (docs/adr/0131). */
  replaceNumber?: SetupActions;
  numberOnly?: boolean;
}

function VerifyScreen({
  methods,
  signOut,
  replaceNumber,
  numberOnly = false,
  ...form
}: VerifyScreenProps) {
  const [replacing, setReplacing] = useState(false);
  const t = strings.auth.verify;
  if (replaceNumber && replacing) {
    return (
      <AuthFrame>
        <SetupFlow
          actions={replaceNumber}
          whatsappOn
          totpOn={false}
          siteKey={form.siteKey}
          next={form.next}
          submitLabel={t.submit}
        />
        <SecondStepFooter signOut={signOut} />
      </AuthFrame>
    );
  }
  return (
    <AuthFrame>
      {methods.length > 0 ? (
        <>
          <VerifyForm methods={methods} autoSend={!replaceNumber} {...form} />
          {replaceNumber ? (
            <Button type="button" variant="tertiary" onClick={() => setReplacing(true)}>
              {t.replaceNumber}
            </Button>
          ) : numberOnly ? (
            <p className="mt-4 text-text-muted type-body">{t.lostNumber}</p>
          ) : null}
        </>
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
