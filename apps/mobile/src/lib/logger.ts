// The phone app's logger. Unknown errors end up here (CLAUDE.md, "Architecture rules").
// Sentry is attached in W21; until then errors go to the console in development only.
// Safe by construction: the context goes through the shared sanitizer (packages/shared log.ts),
// which keeps only reason, status, where and name and redacts sensitive names.

import { REDACTED, sanitizeLogContext, type LogContext, type LogFields } from '@ig-skool/shared';

export { REDACTED };
export type { LogContext, LogFields };
export const sanitize = sanitizeLogContext;

type Sink = (message: string, context: LogFields) => void;

const consoleSink: Sink = (message, context) => {
  if (__DEV__) console.warn(message, context);
};

let sink: Sink = consoleSink;

export const logger = {
  error(message: string, context?: LogContext) {
    sink(message, sanitize(context));
  },
  /** Replace the destination, for monitoring or for tests. */
  setSink(next: Sink) {
    sink = next;
  },
};
