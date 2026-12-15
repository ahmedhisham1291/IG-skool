// Push goes through this one interface: the Expo push service in production, a mock in tests.
// Expo takes at most 100 messages per send and 1000 ids per receipt lookup
// (docs.expo.dev/push-notifications/sending-notifications).
import type { ExpoPushEnv } from './env.ts';
import { ServiceRefusal } from './log_safe.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export const PUSH_SEND_BATCH = 100;
export const PUSH_RECEIPT_BATCH = 1000;

export interface PushMessage {
  to: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}

/** One ticket per message, in the same order. A ticket with an id has a receipt later. */
export type PushTicket = { status: 'ok'; id: string } | { status: 'error'; error: string | null };

export type PushReceipt = { status: 'ok' } | { status: 'error'; error: string | null };

/**
 * `deadline` (epoch ms): a retry starts only when it can end before it, so a caller with a time
 * budget is never held past it by a busy service (docs/adr/0089). Without one, up to 4 tries.
 */
export interface PushSender {
  /**
   * Sends up to PUSH_SEND_BATCH messages. Throws when the whole request fails. A send whose answer
   * did not arrive (network error, time limit) is not tried again: Expo may have taken it, and a
   * second try would push the same notice twice.
   */
  send(messages: PushMessage[], deadline?: number): Promise<PushTicket[]>;
  /** Receipts by ticket id, for up to PUSH_RECEIPT_BATCH ids. Ids without a receipt yet are left out. */
  receipts(ids: string[], deadline?: number): Promise<Map<string, PushReceipt>>;
}

/** Expo's error for a token that no longer reaches a device: stop sending to it. */
export const DEAD_TOKEN_ERROR = 'DeviceNotRegistered';

const EXPO_API = 'https://exp.host/--/api/v2/push';

interface ExpoTicket {
  status?: string;
  id?: string;
  details?: { error?: string };
}

function errorCode(details: unknown): string | null {
  const code = (details as { error?: unknown } | undefined)?.error;
  return typeof code === 'string' ? code : null;
}

export class ExpoPushSender implements PushSender {
  readonly #env: ExpoPushEnv;
  readonly #fetch: FetchFn;
  readonly #sleep: (ms: number) => Promise<void>;
  readonly #timeLimitMs: number;
  readonly #now: () => number;

  constructor(
    env: ExpoPushEnv,
    fetchFn: FetchFn = fetch,
    sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
    timeLimitMs: number = TIME_LIMIT_MS.push,
    now: () => number = Date.now,
  ) {
    this.#env = env;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
    this.#sleep = sleep;
    this.#timeLimitMs = timeLimitMs;
    this.#now = now;
  }

  /**
   * Posts to Expo, retrying 429 and 5xx up to 3 times with backoff while the retry can end before
   * `deadline`. A network error or time limit is retried only for a read (`idempotent`).
   */
  async #post(
    path: string,
    body: unknown,
    idempotent: boolean,
    deadline = Infinity,
  ): Promise<unknown> {
    let last = new Error(`Expo push ${path} failed: no answer`);
    for (let attempt = 0; attempt < 4; attempt++) {
      if (attempt > 0) {
        const wait = 500 * 2 ** (attempt - 1);
        if (this.#now() + wait + this.#timeLimitMs > deadline) break;
        await this.#sleep(wait);
      }
      let res: Response;
      try {
        res = await this.#fetch(`${EXPO_API}/${path}`, {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'content-type': 'application/json',
            authorization: `Bearer ${this.#env.accessToken}`,
          },
          body: JSON.stringify(body),
        });
      } catch {
        last = new Error(`Expo push ${path} failed: network error`);
        if (idempotent) continue;
        break;
      }
      if (res.ok) return await res.json();
      await res.body?.cancel();
      last = new ServiceRefusal(`expo_push.${path}`, res.status);
      if (res.status !== 429 && res.status < 500) break;
    }
    throw last;
  }

  async send(messages: PushMessage[], deadline?: number): Promise<PushTicket[]> {
    if (messages.length === 0) return [];
    if (messages.length > PUSH_SEND_BATCH) throw new Error('Too many messages in one send.');
    const payload = messages.map((m) => ({ ...m, sound: 'default', priority: 'high' }));
    const answer = (await this.#post('send', payload, false, deadline)) as { data?: ExpoTicket[] };
    const tickets = answer.data ?? [];
    return messages.map((_, i): PushTicket => {
      const t = tickets[i];
      if (t?.status === 'ok' && typeof t.id === 'string') return { status: 'ok', id: t.id };
      return { status: 'error', error: errorCode(t?.details) };
    });
  }

  async receipts(ids: string[], deadline?: number): Promise<Map<string, PushReceipt>> {
    const out = new Map<string, PushReceipt>();
    if (ids.length === 0) return out;
    if (ids.length > PUSH_RECEIPT_BATCH) throw new Error('Too many receipt ids in one lookup.');
    const answer = (await this.#post('getReceipts', { ids }, true, deadline)) as {
      data?: Record<string, { status?: string; details?: unknown }>;
    };
    for (const [id, r] of Object.entries(answer.data ?? {})) {
      out.set(
        id,
        r.status === 'ok' ? { status: 'ok' } : { status: 'error', error: errorCode(r.details) },
      );
    }
    return out;
  }
}

/** In-memory push for tests: tokens listed in `dead` answer DeviceNotRegistered. */
export class MockPushSender implements PushSender {
  readonly sent: PushMessage[] = [];
  readonly batches: number[] = [];
  readonly dead = new Set<string>();
  /** Tokens whose receipt reports the device gone. */
  readonly deadOnReceipt = new Set<string>();
  /** Set to make every send fail as a whole. */
  failing = false;
  readonly #ticketTokens = new Map<string, string>();
  #next = 0;

  send(messages: PushMessage[]): Promise<PushTicket[]> {
    if (this.failing) return Promise.reject(new Error('Expo push send failed: status 503'));
    if (messages.length > PUSH_SEND_BATCH) throw new Error('Too many messages in one send.');
    this.batches.push(messages.length);
    return Promise.resolve(
      messages.map((m): PushTicket => {
        if (this.dead.has(m.to)) return { status: 'error', error: DEAD_TOKEN_ERROR };
        this.sent.push(m);
        const id = `ticket-${++this.#next}`;
        this.#ticketTokens.set(id, m.to);
        return { status: 'ok', id };
      }),
    );
  }

  receipts(ids: string[]): Promise<Map<string, PushReceipt>> {
    const out = new Map<string, PushReceipt>();
    for (const id of ids) {
      const token = this.#ticketTokens.get(id);
      if (token === undefined) continue;
      out.set(
        id,
        this.deadOnReceipt.has(token)
          ? { status: 'error', error: DEAD_TOKEN_ERROR }
          : { status: 'ok' },
      );
    }
    return Promise.resolve(out);
  }
}

export function pushSenderFromEnv(expo: ExpoPushEnv | null): PushSender | null {
  return expo ? new ExpoPushSender(expo) : null;
}
