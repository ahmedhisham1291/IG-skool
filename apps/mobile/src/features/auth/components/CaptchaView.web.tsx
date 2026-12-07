import type { Captcha } from '../hooks/useCaptcha';

/** The web export (gallery and screenshots only) has no WebView: Turnstile is off there. */
export function CaptchaView(_props: { captcha: Captcha }) {
  return null;
}
