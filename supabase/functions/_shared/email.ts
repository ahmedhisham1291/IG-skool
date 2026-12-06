// Email goes through this one interface: Resend in production, a mock in tests.
import type { ResendEnv } from './env.ts';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

type FetchFn = typeof fetch;

export class ResendSender implements EmailSender {
  readonly #env: ResendEnv;
  readonly #fetch: FetchFn;

  constructor(env: ResendEnv, fetchFn: FetchFn = fetch) {
    this.#env = env;
    this.#fetch = fetchFn;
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
    await res.body?.cancel();
    if (!res.ok) throw new Error(`Resend failed with status ${res.status}`);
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
