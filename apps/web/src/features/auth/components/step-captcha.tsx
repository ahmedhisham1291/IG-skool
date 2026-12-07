'use client';

import { strings } from '@/strings';
import { Turnstile } from '@/ui/turnstile';
import type { StepCaptcha as Captcha } from '../hooks/use-step-captcha';

/** The Turnstile widget before a WhatsApp code is sent; nothing while Turnstile is off. */
function StepCaptcha({ captcha }: { captcha: Captcha }) {
  if (!captcha.siteKey) return null;
  return (
    <Turnstile
      siteKey={captcha.siteKey}
      action="whatsapp-code"
      label={strings.auth.signIn.captcha}
      resetKey={captcha.round}
      onToken={captcha.setToken}
      className="mt-6"
    />
  );
}

export { StepCaptcha };
