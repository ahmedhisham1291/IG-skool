// Email goes through this one interface: Resend in production, a mock in tests.
import type { ResendEnv } from './env.ts';
import { refusalType, ServiceRefusal } from './log_safe.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  /**
   * The same key for the same email, so a send whose answer was lost and is tried again is not
   * delivered twice. Resend keeps a key for 24 hours; at most 256 characters. Holds no personal
   * data in the clear (a hash).
   */
  idempotencyKey?: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

/** Resend's answer to a key already used with another payload in the last 24 hours. */
const ALREADY_SENT = 'invalid_idempotent_request';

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
        ...(message.idempotencyKey ? { 'idempotency-key': message.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: this.#env.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    });
    if (!res.ok) {
      // Resend names its errors in `name`, such as `validation_error`; only that is kept.
      const type = await refusalType(res, (b) => b.name);
      // The email under this key was sent already; this try only carried newer text.
      if (message.idempotencyKey && res.status === 409 && type === ALREADY_SENT) return;
      throw new ServiceRefusal('resend.send', res.status, type);
    }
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

/** Puts emails into Mailpit, the mail catcher of the local stack (EMAIL_MOCK_URL), for the e2e job. */
export class MailCatcherSender implements EmailSender {
  readonly #url: string;
  readonly #fetch: FetchFn;

  constructor(url: string, fetchFn: FetchFn = fetch) {
    this.#url = url;
    this.#fetch = withTimeLimit(fetchFn, TIME_LIMIT_MS.email);
  }

  async send(message: EmailMessage): Promise<void> {
    const res = await this.#fetch(`${this.#url}/api/v1/send`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        From: { Email: 'functions@example.com' },
        To: [{ Email: message.to }],
        Subject: message.subject,
        Text: message.text,
      }),
    });
    await res.body?.cancel();
    if (!res.ok) throw new ServiceRefusal('mailpit.send', res.status);
  }
}

export function emailSenderFromEnv(
  resend: ResendEnv | null,
  mailCatcher: string | null = null,
): EmailSender | null {
  if (resend) return new ResendSender(resend);
  return mailCatcher ? new MailCatcherSender(mailCatcher) : null;
}
