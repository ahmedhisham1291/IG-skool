// Error monitoring for the web panel's server (docs/adr/0021-error-monitoring.md): Sentry as a
// sink of the logger, on only when SENTRY_DSN is set. The event is built and scrubbed by
// packages/shared: the log line's event name and short codes, never an id, a name, an email, a
// phone number, a message, a URL or a request body. The browser sends nothing to Sentry.

import { buildSentryRequest, parseSentryDsn, toEventId, type SentryDsn } from '@ig-skool/shared';

import { env } from './env';
import { logger } from './logger';

type FetchFn = typeof fetch;

/** Sends one log line to Sentry, never throwing into the request. Exported for tests. */
export function sentrySink(dsn: SentryDsn, fetchFn: FetchFn = fetch) {
  return (message: string, context?: object) => {
    const request = buildSentryRequest(dsn, {
      message,
      context,
      app: 'web',
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
      eventId: toEventId(crypto.randomUUID()),
      now: new Date(),
    });
    fetchFn(request.url, { method: 'POST', headers: request.headers, body: request.body }).catch(
      () => undefined,
    );
  };
}

let started = false;

/** Called once from src/instrumentation.ts: the server log as before, plus Sentry. */
export function startMonitoring(): void {
  const dsn = env.sentry ? parseSentryDsn(env.sentry.dsn) : null;
  if (started || !dsn) return;
  started = true;
  const send = sentrySink(dsn);
  logger.setSink((message, context) => {
    console.error(message, context ?? '');
    send(message, context);
  });
}

/** What a failed request leaves in the log: the kind of route and the error's class. */
export function requestFailure(error: unknown, routeType: string) {
  return {
    where: routeType,
    name: error instanceof Error ? error.name : 'unknown',
  };
}
