'use client';

import { displayCode } from '@ig-skool/shared';

import { strings } from '@/strings';
import { ErrorNotice } from '@/ui/error-notice';
import { Notice } from '@/ui/notice';
import { Turnstile } from '@/ui/turnstile';
import type { StepCaptcha as Captcha } from '../hooks/use-step-captcha';

/**
 * The robot check of a form, above its button. Nothing shows while it runs, unless Cloudflare
 * asks for a tap or the check fails (docs/adr/0150).
 */
function StepCaptcha({ captcha, action = 'whatsapp-code' }: { captcha: Captcha; action?: string }) {
  const t = strings.auth.signIn;
  if (captcha.failed) {
    const error = { message: t.captchaStuck, code: displayCode('captcha_unavailable') };
    return <ErrorNotice error={error} className="mt-6" />;
  }
  if (!captcha.siteKey || !captcha.loading) return null;
  return (
    <>
      <Turnstile
        siteKey={captcha.siteKey}
        action={action}
        label={t.captcha}
        onToken={captcha.setToken}
        onInteractive={captcha.asksForTap}
        onTapped={captcha.tapped}
        onLoadError={captcha.giveUp}
        className={captcha.needsTap ? 'mt-6' : undefined}
      />
      {captcha.needsTap ? (
        <Notice tone="info" className="mt-4">
          {t.captchaTap}
        </Notice>
      ) : null}
    </>
  );
}

export { StepCaptcha };
