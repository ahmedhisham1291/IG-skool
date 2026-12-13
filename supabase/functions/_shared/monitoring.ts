// Error monitoring for the functions: Sentry, as a sink of the functions' logger. Off while
// SENTRY_DSN is missing. An event holds the event name, a few short codes and the caller's role,
// built and scrubbed by packages/shared (docs/adr/0024-error-monitoring.md); never a message,
// body, id or anything else a log line may carry.
import { buildSentryRequest, parseSentryDsn, type SentryDsn, toEventId } from '@ig-skool/shared';
import type { SentryEnv } from './env.ts';
import type { Logger } from './handler.ts';
import { type FetchFn, TIME_LIMIT_MS, withTimeLimit } from './time_limit.ts';

export interface ErrorReporter {
  report(event: string, data?: Record<string, unknown>): void;
}

/** Keeps the function alive until a background promise settles, where the runtime allows it. */
function inBackground(task: Promise<unknown>): void {
  const runtime = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } })
    .EdgeRuntime;
  runtime?.waitUntil?.(task);
}

export class SentryReporter implements ErrorReporter {
  readonly #dsn: SentryDsn;
  readonly #environment: string;
  readonly #fetch: FetchFn;
  readonly #now: () => Date;

  constructor(
    dsn: SentryDsn,
    environment: string,
    fetchFn: FetchFn = fetch,
    now = () => new Date(),
    timeLimitMs: number = TIME_LIMIT_MS.monitoring,
  ) {
    this.#dsn = dsn;
    this.#environment = environment;
    this.#fetch = withTimeLimit(fetchFn, timeLimitMs);
    this.#now = now;
  }

  report(event: string, data?: Record<string, unknown>): void {
    const role = typeof data?.role === 'string' ? data.role : null;
    const request = buildSentryRequest(this.#dsn, {
      message: event,
      context: data,
      role,
      app: 'functions',
      environment: this.#environment,
      eventId: toEventId(crypto.randomUUID()),
      now: this.#now(),
    });
    const sending = this.#fetch(request.url, {
      method: 'POST',
      headers: request.headers,
      body: request.body,
    })
      .then((res) => res.body?.cancel())
      // Monitoring never breaks a request, and its own failure is not reported anywhere.
      .catch(() => undefined);
    inBackground(sending);
  }
}

export class MockReporter implements ErrorReporter {
  readonly events: { event: string; data?: Record<string, unknown> }[] = [];

  report(event: string, data?: Record<string, unknown>): void {
    this.events.push({ event, data });
  }
}

export function reporterFromEnv(sentry: SentryEnv | null): ErrorReporter | null {
  const dsn = sentry ? parseSentryDsn(sentry.dsn) : null;
  return sentry && dsn ? new SentryReporter(dsn, sentry.environment) : null;
}

/** The functions' logger: the server log as before, plus the reporter when monitoring is on. */
export function createLogger(reporter: ErrorReporter | null, out: Logger = console): Logger {
  return {
    error(event, data) {
      out.error(event, data);
      reporter?.report(event, data);
    },
  };
}
