// WhatsApp codes go through this one interface: Twilio Verify in production, a mock in tests.
// Twilio Verify makes, sends and checks the code itself, so the code never passes through us.
import type { TwilioEnv } from './env.ts';

export interface CodeSender {
  /** Sends a new 6-digit code to the number (E.164) on WhatsApp. */
  send(to: string): Promise<void>;
  /** True when the code is the pending one for the number. Twilio allows each code once. */
  check(to: string, code: string): Promise<boolean>;
}

type FetchFn = typeof fetch;

export class TwilioVerifySender implements CodeSender {
  readonly #env: TwilioEnv;
  readonly #fetch: FetchFn;

  constructor(env: TwilioEnv, fetchFn: FetchFn = fetch) {
    this.#env = env;
    this.#fetch = fetchFn;
  }

  async send(to: string): Promise<void> {
    const res = await this.#post('Verifications', { To: to, Channel: 'whatsapp' });
    await res.body?.cancel();
    if (!res.ok) throw new Error(`Twilio Verify send failed with status ${res.status}`);
  }

  async check(to: string, code: string): Promise<boolean> {
    const res = await this.#post('VerificationCheck', { To: to, Code: code });
    // 404: no pending verification (expired, used or never sent).
    if (res.status === 404) {
      await res.body?.cancel();
      return false;
    }
    if (!res.ok) {
      await res.body?.cancel();
      throw new Error(`Twilio Verify check failed with status ${res.status}`);
    }
    const body: unknown = await res.json();
    return (
      typeof body === 'object' &&
      body !== null &&
      (body as { status?: unknown }).status === 'approved'
    );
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

/** Accepts `code` for every number it has sent to, once per send. */
export class MockCodeSender implements CodeSender {
  readonly sent: string[] = [];
  readonly #pending = new Set<string>();
  readonly #code: string;

  constructor(code = '246810') {
    this.#code = code;
  }

  send(to: string): Promise<void> {
    this.sent.push(to);
    this.#pending.add(to);
    return Promise.resolve();
  }

  check(to: string, code: string): Promise<boolean> {
    const ok = this.#pending.has(to) && code === this.#code;
    if (ok) this.#pending.delete(to);
    return Promise.resolve(ok);
  }
}

export function codeSenderFromEnv(twilio: TwilioEnv | null): CodeSender | null {
  return twilio ? new TwilioVerifySender(twilio) : null;
}
