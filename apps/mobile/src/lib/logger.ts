// The phone app's logger. Unknown errors end up here (CLAUDE.md, "Architecture rules").
// Errors go to the console in development, and to Sentry through `setMonitor` (lib/monitoring.ts).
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
let extra: Sink | null = null;

export const logger = {
  error(message: string, context?: LogContext) {
    const fields = sanitize(context);
    sink(message, fields);
    extra?.(message, fields);
  },
  /** A second destination next to the console, such as monitoring; null removes it. */
  setMonitor(next: Sink | null) {
    extra = next;
  },
  /** Replace the destination, for monitoring or for tests. */
  setSink(next: Sink) {
    sink = next;
  },
};
