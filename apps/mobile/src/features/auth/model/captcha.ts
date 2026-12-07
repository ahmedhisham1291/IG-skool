// Turnstile in the phone app (W24): a small page of the web panel (/captcha) shown in a WebView.
// This is the one WebView that loads a remote page, so it is held tight: only that page at top
// level, only Cloudflare's challenge in frames, and only the shared captcha messages from it.

import {
  CAPTCHA_PAGE_PATH,
  parseCaptchaMessage,
  turnstileSiteKeySchema,
  type CaptchaMessage,
} from '@ig-skool/shared';

export const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

export interface CaptchaConfig {
  /** The page to load: the panel's /captcha with this app's site key. */
  pageUrl: string;
  /** The panel origin, such as https://panel.example.com. */
  origin: string;
}

function originOf(url: string): string | null {
  return /^(https?:\/\/[^/?#\s]+)/i.exec(url)?.[1]?.toLowerCase() ?? null;
}

function pathOf(url: string): string {
  const rest = url.replace(/^https?:\/\/[^/?#]+/i, '');
  return rest.split(/[?#]/)[0] || '/';
}

/** On only when both the web panel address and the site key are set; null means off. */
export function captchaConfig(webUrl: string | null, siteKey: string | null): CaptchaConfig | null {
  if (!webUrl || !siteKey || !turnstileSiteKeySchema.safeParse(siteKey).success) return null;
  const origin = originOf(webUrl);
  if (!origin) return null;
  return { origin, pageUrl: `${origin}${CAPTCHA_PAGE_PATH}?sitekey=${siteKey}` };
}

/** The WebView may open the captcha page itself, and Cloudflare's challenge inside it. */
export function allowNavigation(config: CaptchaConfig, url: string, isTopFrame: boolean): boolean {
  if (isTopFrame) return originOf(url) === config.origin && pathOf(url) === CAPTCHA_PAGE_PATH;
  return originOf(url) === TURNSTILE_ORIGIN || url === 'about:blank' || url === 'about:srcdoc';
}

/** A message from the WebView, only when it comes from the captcha page and is one of ours. */
export function readCaptchaMessage(
  config: CaptchaConfig,
  event: { url: string; data: string },
): CaptchaMessage | null {
  if (originOf(event.url) !== config.origin || pathOf(event.url) !== CAPTCHA_PAGE_PATH) return null;
  return parseCaptchaMessage(event.data);
}
