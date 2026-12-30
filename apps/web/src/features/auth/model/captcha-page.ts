// The page behind /captcha: Cloudflare's widget and a few lines that pass each new pass, expiry,
// failure, request for a tap or tap done to the phone app as one of the shared captcha messages,
// and nothing else (W24). Written by hand, with no framework, so that it opens at once.

import { CAPTCHA_MESSAGE_SOURCE } from '@ig-skool/shared';

import { strings } from '@/strings';
import { RETRY_INTERVAL_MS, TURNSTILE_SCRIPT_URL } from '@/ui/turnstile-script';

/**
 * The app loads the whole page again, after a pause, for each failure it is told of, and gives up after
 * the fourth. Cloudflare refuses the app's WebView now and then and takes it at the next try, so two
 * refusals stay here (docs/adr/0150).
 */
const QUIET_ERRORS = 2;

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);
/** A value inside the script: no "<" may end the script element. */
const literal = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');

/**
 * The page's script, in the JavaScript of old WebViews: nothing compiles it. The phone app may name
 * its own site key in the address (hostname-bound, public; the shape of `turnstileSiteKeySchema`).
 * The script reads it, so that nothing of the address is ever written into the page.
 */
export function captchaScript(siteKey: string): string {
  return `(function () {
  var errors = 0;
  var asked = /[?&]sitekey=([0-9A-Za-z_-]{8,64})(?:&|$)/.exec(window.location.search);
  function post(type, extra) {
    var app = window.ReactNativeWebView;
    if (!app) return;
    var message = { source: ${literal(CAPTCHA_MESSAGE_SOURCE)}, type: type };
    for (var key in extra) message[key] = extra[key];
    app.postMessage(JSON.stringify(message));
  }
  function expired() { post('expired'); }
  var script = document.createElement('script');
  script.src = ${literal(TURNSTILE_SCRIPT_URL)};
  script.onerror = expired;
  script.onload = function () {
    if (!window.turnstile) return expired();
    window.turnstile.render(document.getElementById('check'), {
      sitekey: asked ? asked[1] : ${literal(siteKey)},
      action: 'app',
      theme: 'light',
      size: 'flexible',
      appearance: 'interaction-only',
      'retry-interval': ${RETRY_INTERVAL_MS},
      callback: function (token) { post('token', { token: token }); },
      'expired-callback': expired,
      'timeout-callback': expired,
      'error-callback': function (code) {
        errors += 1;
        if (errors <= ${QUIET_ERRORS}) return;
        errors = 0;
        if (/^\\d{1,8}$/.test(String(code))) post('reason', { code: String(code) });
        expired();
      },
      'before-interactive-callback': function () { post('interactive'); },
      'after-interactive-callback': function () { post('tapped'); }
    });
  };
  document.head.appendChild(script);
})();`;
}

export function captchaPage({ siteKey, nonce }: { siteKey: string | null; nonce: string }): string {
  const words = strings.auth.captchaPage;
  const trusted = `nonce="${escapeHtml(nonce)}"`;
  const body = siteKey
    ? `<div id="check" role="group" aria-label="${escapeHtml(strings.auth.signIn.captcha)}"></div>
<script ${trusted}>${captchaScript(siteKey)}</script>`
    : `<p>${escapeHtml(words.off)}</p>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(words.title)}</title>
<style ${trusted}>body{margin:0;padding:8px;font:16px/1.5 system-ui,sans-serif}main{max-width:400px;margin:0 auto}</style>
</head>
<body>
<main id="main">${body}</main>
</body>
</html>
`;
}
