// Error monitoring on the phone (docs/adr/0024-error-monitoring.md): Sentry as a sink of the
// logger, on only when EXPO_PUBLIC_SENTRY_DSN is set. An event is built and scrubbed by
// packages/shared: the log line's event name, its short codes and the signed-in role. Never an
// id, a name, a username, an email, a phone number, a message, a screenshot or a replay.
// Only while an adult is signed in (docs/adr/0105): Sentry's terms exclude data of children and
// users under 16, so nothing is sent from a kid's session or before anyone has signed in.

import { buildSentryRequest, parseSentryDsn, toEventId, type SentryDsn } from '@ig-skool/shared';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';

import { env } from './env';
import { logger, type LogFields } from './logger';

type FetchFn = typeof fetch;

let role: string | null = null;

/** The roles whose errors are reported: adults only, never a kid or a signed-out phone. */
const REPORTED_ROLES: readonly string[] = ['parent', 'teacher', 'editor', 'admin'];

/** The signed-in role, the only thing about a person an event carries. Null when signed out. */
export function setMonitoringRole(next: string | null): void {
  role = next;
}

/** The sink that sends one log line to Sentry. Exported for tests. */
export function sentrySink(dsn: SentryDsn, fetchFn: FetchFn = fetch) {
  const release = Constants.expoConfig?.version;
  return (message: string, context: LogFields) => {
    if (role === null || !REPORTED_ROLES.includes(role)) return;
    const request = buildSentryRequest(dsn, {
      message,
      context,
      role,
      app: 'mobile',
      environment: __DEV__ ? 'development' : 'production',
      release,
      eventId: toEventId(randomUUID()),
      now: new Date(),
    });
    // Monitoring never breaks the app, and its own failure is not reported anywhere.
    fetchFn(request.url, { method: 'POST', headers: request.headers, body: request.body }).catch(
      () => undefined,
    );
  };
}

interface GlobalErrorUtils {
  getGlobalHandler(): (error: unknown, isFatal?: boolean) => void;
  setGlobalHandler(handler: (error: unknown, isFatal?: boolean) => void): void;
}

/** Unhandled errors reach the logger by class name only, then React Native's own handler. */
function catchUnhandledErrors(): void {
  const utils = (globalThis as { ErrorUtils?: GlobalErrorUtils }).ErrorUtils;
  if (!utils) return;
  const previous = utils.getGlobalHandler();
  utils.setGlobalHandler((error, isFatal) => {
    logger.error('app.unhandled_error', {
      name: error instanceof Error ? error.name : 'unknown',
      where: isFatal ? 'fatal' : 'non-fatal',
    });
    previous(error, isFatal);
  });
}

let started = false;

/** Called once at start: nothing happens while the DSN is missing. */
export function startMonitoring(): void {
  const dsn = env.sentry ? parseSentryDsn(env.sentry.dsn) : null;
  if (started || !dsn) return;
  started = true;
  logger.setMonitor(sentrySink(dsn));
  catchUnhandledErrors();
}
