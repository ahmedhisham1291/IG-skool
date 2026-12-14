// Email goes through this one interface: Resend in production, a mock in tests.
import type { ResendEnv } from './env.ts';
import { refusalType, ServiceRefusal } from './log_safe.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

export class ResendSender implements EmailSender {
  readonly #env: ResendEnv;
  readonly #fetch: FetchFn;

  constructor(env: ResendEnv, fetchFn: FetchFn = fetch, timeLimitMs: number = TIME_LIMIT_MS.email) {
    this.#env = env;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
  }

  async send(message: EmailMessage): Promise<void> {
    const res = await this.#fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.#env.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: this.#env.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    });
    // Resend names its errors in `name`, such as `validation_error`; only that is kept.
    if (!res.ok)
      throw new ServiceRefusal('resend.send', res.status, await refusalType(res, (b) => b.name));
    await res.body?.cancel();
  }
}

export class MockEmailSender implements EmailSender {
  readonly sent: EmailMessage[] = [];

  send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
    return Promise.resolve();
  }
}

export function emailSenderFromEnv(resend: ResendEnv | null): EmailSender | null {
  return resend ? new ResendSender(resend) : null;
}
