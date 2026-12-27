// Bot protection for code requests that go through our functions (a kid asking for a WhatsApp
// code). Cloudflare Turnstile in production, a mock in tests; null while the secret is missing,
// which turns the check off, as Supabase Auth's CAPTCHA is off without it.
import { AppError, isTurnstileFault } from '@ig-skool/shared';
import type { TurnstileEnv } from './env.ts';
import { ServiceRefusal } from './log_safe.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export interface CaptchaVerifier {
  /** True when the token is a fresh, unused Turnstile pass. */
  verify(token: string): Promise<boolean>;
}

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export class TurnstileVerifier implements CaptchaVerifier {
  readonly #env: TurnstileEnv;
  readonly #fetch: FetchFn;

  constructor(
    env: TurnstileEnv,
    fetchFn: FetchFn = fetch,
    timeLimitMs: number = TIME_LIMIT_MS.captcha,
  ) {
    this.#env = env;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
  }

  async verify(token: string): Promise<boolean> {
    const res = await this.#fetch(SITEVERIFY, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: this.#env.secretKey, response: token }),
    });
    if (!res.ok) {
      await res.body?.cancel();
      throw new ServiceRefusal('turnstile.siteverify', res.status);
    }
    const body = (await res.json()) as { success?: unknown; 'error-codes'?: unknown } | null;
    if (body?.success === true) return true;
    const codes = Array.isArray(body?.['error-codes']) ? body['error-codes'].map(String) : [];
    // A wrong secret of ours answers like a bad pass: the visitor would try again for nothing.
    const fault = codes.find(isTurnstileFault);
    if (fault) {
      throw new ServiceRefusal('turnstile.siteverify', res.status, fault.replaceAll('-', '_'));
    }
    return false;
  }
}

/**
 * Whether the pass is good. A check that could not run (our secret is wrong, Cloudflare is down) is
 * `captcha_unavailable`, with the cause for the log: never the visitor's fault, never a pass.
 */
export async function passHolds(captcha: CaptchaVerifier, token: string): Promise<boolean> {
  try {
    return await captcha.verify(token);
  } catch (cause) {
    throw new AppError('captcha_unavailable', 'the robot check could not run', { cause });
  }
}

/** Accepts one fixed token, as Cloudflare's test keys do. */
export class MockCaptchaVerifier implements CaptchaVerifier {
  readonly seen: string[] = [];
  readonly #pass: string;

  constructor(pass = 'test pass token') {
    this.#pass = pass;
  }

  verify(token: string): Promise<boolean> {
    this.seen.push(token);
    return Promise.resolve(token === this.#pass);
  }
}

export function captchaFromEnv(turnstile: TurnstileEnv | null): CaptchaVerifier | null {
  return turnstile ? new TurnstileVerifier(turnstile) : null;
}
