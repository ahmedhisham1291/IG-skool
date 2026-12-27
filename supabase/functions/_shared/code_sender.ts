// WhatsApp codes go through this one port (adr 0026): Twilio Verify in production, a mock in
// tests and on the local stack. Verify makes, sends and checks the code itself, so the code
// never passes through us. Our own functions keep the locks and the send limits; Twilio's own
// caps are a second line only.
import type { TwilioEnv } from './env.ts';
import { ServiceRefusal } from './log_safe.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export type CheckResult = 'approved' | 'wrong' | 'expired';

export interface CodeSender {
  /** Asks for a new 6-digit code to the number (E.164) on WhatsApp. Throws `rate_limited:` or `failed:`. */
  start(to: string): Promise<void>;
  /** Checks a code against the pending verification of the number. Each code works once. */
  check(to: string, code: string): Promise<CheckResult>;
}

/** Twilio's error codes we act on (Verify v2 error codes). */
const MAX_SEND_ATTEMPTS = 60203;
const MAX_CHECK_ATTEMPTS = 60202;

async function twilioCode(res: Response): Promise<number | null> {
  try {
    const body: unknown = await res.json();
    const code = (body as { code?: unknown } | null)?.code;
    return typeof code === 'number' ? code : null;
  } catch {
    return null;
  }
}

export class TwilioVerifySender implements CodeSender {
  readonly #env: TwilioEnv;
  readonly #fetch: FetchFn;

  constructor(
    env: TwilioEnv,
    fetchFn: FetchFn = fetch,
    timeLimitMs: number = TIME_LIMIT_MS.codeSender,
  ) {
    this.#env = env;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
  }

  async start(to: string): Promise<void> {
    // Channel whatsapp only. Whether Verify may fall back to SMS is a setting of the Verify
    // service (docs/SETUP.md): we never ask for SMS.
    const res = await this.#post('Verifications', { To: to, Channel: 'whatsapp' });
    if (res.ok) {
      await res.body?.cancel();
      return;
    }
    const code = await twilioCode(res);
    if (res.status === 429 || code === MAX_SEND_ATTEMPTS) throw new Error('rate_limited: twilio');
    throw new ServiceRefusal('twilio.start', res.status, code === null ? undefined : String(code));
  }

  async check(to: string, code: string): Promise<CheckResult> {
    const res = await this.#post('VerificationCheck', { To: to, Code: code });
    // 404 (20404): no pending verification, because it expired, was approved or ran out of tries.
    if (res.status === 404) {
      await res.body?.cancel();
      return 'expired';
    }
    if (!res.ok) {
      const twilio = await twilioCode(res);
      // Only this verification's own tries running out is the user's: any other 429 (the
      // service's or the account's rate limit) is the service refusing, and counts no try.
      if (twilio === MAX_CHECK_ATTEMPTS) return 'expired';
      throw new ServiceRefusal(
        'twilio.check',
        res.status,
        twilio === null ? undefined : String(twilio),
      );
    }
    const body: unknown = await res.json();
    const status = (body as { status?: unknown } | null)?.status;
    return status === 'approved' ? 'approved' : 'wrong';
  }

  #post(path: string, form: Record<string, string>): Promise<Response> {
    const url = `https://verify.twilio.com/v2/Services/${encodeURIComponent(this.#env.verifyServiceSid)}/${path}`;
    return this.#fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Basic ${btoa(`${this.#env.accountSid}:${this.#env.authToken}`)}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(form),
    });
  }
}

/** For the Deno tests: accepts `code` once for every number it has sent to. */
export class MockCodeSender implements CodeSender {
  readonly sent: string[] = [];
  readonly #pending = new Set<string>();
  readonly #code: string;

  constructor(code = '246810') {
    this.#code = code;
  }

  start(to: string): Promise<void> {
    this.sent.push(to);
    this.#pending.add(to);
    return Promise.resolve();
  }

  check(to: string, code: string): Promise<CheckResult> {
    if (!this.#pending.has(to)) return Promise.resolve('expired');
    if (code !== this.#code) return Promise.resolve('wrong');
    this.#pending.delete(to);
    return Promise.resolve('approved');
  }
}

/**
 * The local stack and CI only (WHATSAPP_MOCK_CODE, refused by env.ts for a hosted project):
 * sends nothing and accepts one fixed code. Each function runs in its own worker, so it keeps
 * no state; that a code was asked for is checked by the functions from their own rows.
 */
export class FixedCodeSender implements CodeSender {
  readonly #code: string;

  constructor(code: string) {
    this.#code = code;
  }

  start(_to: string): Promise<void> {
    return Promise.resolve();
  }

  check(_to: string, code: string): Promise<CheckResult> {
    return Promise.resolve(code === this.#code ? 'approved' : 'wrong');
  }
}

/**
 * The sender of reset codes. With its own Verify service a reset neither spends nor replaces the
 * code a parent is signing in with, and neither code works in place of the other. Null with Twilio
 * but without Turnstile: anyone could then make us send paid messages, with no robot check.
 */
export function resetCodeSenderFromEnv(
  twilio: TwilioEnv | null,
  resetServiceSid: string | null,
  botChecked: boolean,
  mockCode: string | null,
): CodeSender | null {
  if (!twilio) return codeSenderFromEnv(null, mockCode);
  if (!botChecked) return null;
  return new TwilioVerifySender({
    ...twilio,
    verifyServiceSid: resetServiceSid ?? twilio.verifyServiceSid,
  });
}

export function codeSenderFromEnv(
  twilio: TwilioEnv | null,
  mockCode: string | null,
): CodeSender | null {
  if (twilio) return new TwilioVerifySender(twilio);
  return mockCode ? new FixedCodeSender(mockCode) : null;
}
