// A Sentry event as one envelope request (https://develop.sentry.dev/sdk/data-model/envelopes/).
// Pure: it builds the address, headers and body; each runtime sends it with its own fetch, so
// the phone app, the web server and the functions share one format and one scrubber.

import { scrubEventName, scrubMonitoringContext } from './scrub.ts';

export interface SentryDsn {
  /** The envelope endpoint of the project. */
  endpoint: string;
  publicKey: string;
}

// https://<public key>@<host>[/<path>]/<project id>
const DSN = /^(https?):\/\/([A-Za-z0-9]+)(?::[^@/]*)?@([^/@?#]+)(\/[^?#]*)?\/(\d+)\/?$/;

/** Reads a DSN, or null when it is not one (monitoring then stays off). */
export function parseSentryDsn(dsn: string): SentryDsn | null {
  const match = DSN.exec(dsn.trim());
  if (!match) return null;
  const [, protocol, publicKey = '', host, path = '', projectId] = match;
  return { endpoint: `${protocol}://${host}${path}/api/${projectId}/envelope/`, publicKey };
}

export type MonitoredApp = 'mobile' | 'web' | 'functions';

export interface MonitoringEventInput {
  /** The log line's event name. */
  message: string;
  /** The log line's context; only reason, where, name and status survive. */
  context?: object;
  /** The caller's role, when known. The only thing about a person that is ever sent. */
  role?: string | null;
  app: MonitoredApp;
  environment: string;
  release?: string;
  /** 32 lowercase hex characters. */
  eventId: string;
  now: Date;
}

export interface SentryRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

const CLIENT = 'ig-skool-monitoring/1';

/** The scrubbed event as Sentry stores it. No user, request, contexts, breadcrumbs or stack. */
export function buildSentryEvent(input: MonitoringEventInput): Record<string, unknown> {
  const tags = { app: input.app, ...scrubMonitoringContext(input.context, input.role) };
  return {
    event_id: input.eventId,
    timestamp: input.now.getTime() / 1000,
    platform: 'other',
    level: 'error',
    logger: input.app,
    environment: input.environment,
    ...(input.release ? { release: input.release } : {}),
    message: { formatted: scrubEventName(input.message) },
    tags,
  };
}

export function buildSentryRequest(dsn: SentryDsn, input: MonitoringEventInput): SentryRequest {
  const event = buildSentryEvent(input);
  const header = { event_id: input.eventId, sent_at: input.now.toISOString() };
  const body = [JSON.stringify(header), JSON.stringify({ type: 'event' }), JSON.stringify(event)];
  return {
    url: dsn.endpoint,
    headers: {
      'content-type': 'application/x-sentry-envelope',
      'x-sentry-auth': `Sentry sentry_version=7, sentry_client=${CLIENT}, sentry_key=${dsn.publicKey}`,
    },
    body: `${body.join('\n')}\n`,
  };
}

/** A uuid (from the runtime's crypto) as the 32-character event id Sentry expects. */
export function toEventId(uuid: string): string {
  return uuid.replace(/-/g, '').toLowerCase();
}
