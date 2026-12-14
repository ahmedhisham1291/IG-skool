// Bot protection for code requests that go through our functions (a kid asking for a WhatsApp
// code). Cloudflare Turnstile in production, a mock in tests; null while the secret is missing,
// which turns the check off, as Supabase Auth's CAPTCHA is off without it.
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
    const body: unknown = await res.json();
    return (
      typeof body === 'object' && body !== null && (body as { success?: unknown }).success === true
    );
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
