// What Supabase Auth and Cloudflare Turnstile say about a fault, read the same way in both apps
// and in the functions. Auth's message is read here only to tell causes apart that share one code;
// it is never kept, shown or logged.

import { AppError } from './errors.ts';

/** The parts of a Supabase AuthError we read. */
export interface AuthErrorLike {
  code?: string | undefined;
  status?: number | undefined;
  name?: string | undefined;
  message?: string | undefined;
  /** Why a password was refused (AuthWeakPasswordError); `pwned` is a leaked one. */
  reasons?: readonly string[] | undefined;
}

// Turnstile's error codes for a check that failed because of us or of Cloudflare. All others
// (`invalid-input-response`, `timeout-or-duplicate`) are about the visitor's pass.
const TURNSTILE_FAULT = /(?:missing|invalid)-input-secret|bad-request|internal-error/;
// Auth's answer when it could not ask Turnstile at all.
const TURNSTILE_UNREACHABLE = /captcha verification process failed/i;

/** Whether Turnstile's error codes (or Auth's text around them) say that the fault is ours. */
export function isTurnstileFault(text: string): boolean {
  return TURNSTILE_FAULT.test(text) || TURNSTILE_UNREACHABLE.test(text);
}

const EMAIL_NOT_SENT = /^error sending .*(?:email|mail)/i;
const WAIT_SECONDS = /after (\d{1,5}) seconds?/i;

/**
 * An Auth error that is about the service and not about what the person typed: the robot check,
 * a limit, an email that was not sent, Auth itself down. Null for anything else.
 */
export function authServiceError(error: AuthErrorLike): AppError | null {
  const { code = '', status, message = '' } = error;
  const aboutCaptcha = code === 'captcha_failed' || /captcha/i.test(message);
  if (aboutCaptcha && isTurnstileFault(message)) return new AppError('captcha_unavailable');
  if (code === 'captcha_failed') return new AppError('captcha_failed');
  if (EMAIL_NOT_SENT.test(message)) return new AppError('email_failed');
  if (status === 429 || /^over_.*_rate_limit$/.test(code)) {
    const wait = Number(WAIT_SECONDS.exec(message)?.[1]);
    return new AppError('rate_limited', 'auth limit', wait > 0 ? { retryAfterS: wait } : {});
  }
  const busy = status !== undefined && status > 500;
  if (busy || code === 'request_timeout') return new AppError('unavailable', 'auth is down');
  return null;
}
