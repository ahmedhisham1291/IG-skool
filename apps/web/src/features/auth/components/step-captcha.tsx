'use client';

import { strings } from '@/strings';
import { Turnstile } from '@/ui/turnstile';
import type { StepCaptcha as Captcha } from '../hooks/use-step-captcha';

/** The Turnstile widget before a code is sent; nothing while Turnstile is off. */
function StepCaptcha({ captcha, action = 'whatsapp-code' }: { captcha: Captcha; action?: string }) {
  if (!captcha.siteKey) return null;
  return (
    <Turnstile
      siteKey={captcha.siteKey}
      action={action}
      label={strings.auth.signIn.captcha}
      resetKey={captcha.round}
      onToken={captcha.setToken}
      onInteractive={captcha.asksForTap}
      className="mt-6"
    />
  );
}

export { StepCaptcha };
