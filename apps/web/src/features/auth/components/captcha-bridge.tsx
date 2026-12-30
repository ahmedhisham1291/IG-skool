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

function CaptchaBridge({ siteKey }: { siteKey: string }) {
  return (
    <Turnstile
      siteKey={siteKey}
      action="app"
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
