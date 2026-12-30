/** Cloudflare's script, for the website's forms and for the phone app's page (/captcha). */
export const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** The wait before Cloudflare tries a failed check again; its own is 8 seconds. */
export const RETRY_INTERVAL_MS = 1500;
