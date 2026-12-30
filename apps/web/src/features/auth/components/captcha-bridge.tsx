'use client';

// The Turnstile page the phone app shows in a WebView (W24). It passes each new pass, expiry,
// failure, request for a tap or tap done to the app as one of the shared captcha messages, and nothing else.

import { CAPTCHA_MESSAGE_SOURCE, type CaptchaMessage } from '@ig-skool/shared';

import { strings } from '@/strings';
import { Turnstile } from '@/ui/turnstile';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage(message: string): void };
  }
}

function post(message: CaptchaMessage) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(message));
}

/**
 * The app loads the whole page again, after a pause, for each failure it is told of, and gives up after
 * the fourth. Cloudflare refuses the app's WebView now and then and takes it at the next try, so two
 * refusals stay here (docs/adr/0150).
 */
const QUIET_ERRORS = 2;

function CaptchaBridge({ siteKey }: { siteKey: string }) {
  return (
    <Turnstile
      siteKey={siteKey}
      action="app"
      quietErrors={QUIET_ERRORS}
      label={strings.auth.signIn.captcha}
      onInteractive={() => post({ source: CAPTCHA_MESSAGE_SOURCE, type: 'interactive' })}
      onReason={(code) => {
        if (/^\d{1,8}$/.test(code)) post({ source: CAPTCHA_MESSAGE_SOURCE, type: 'reason', code });
      }}
      onTapped={() => post({ source: CAPTCHA_MESSAGE_SOURCE, type: 'tapped' })}
      onToken={(token) =>
        post(
          token
            ? { source: CAPTCHA_MESSAGE_SOURCE, type: 'token', token }
            : { source: CAPTCHA_MESSAGE_SOURCE, type: 'expired' },
        )
      }
    />
  );
}

export { CaptchaBridge };
