// The phone app's logger. Unknown errors end up here (CLAUDE.md, "Architecture rules").
// Sentry is attached in W21; until then errors go to the console in development only.
// Never pass passwords, codes, tokens, keys or full phone numbers.

type Sink = (message: string, context?: Record<string, unknown>) => void;

const consoleSink: Sink = (message, context) => {
  if (__DEV__) console.warn(message, context ?? '');
};

let sink: Sink = consoleSink;

export const logger = {
  error(message: string, context?: Record<string, unknown>) {
    sink(message, context);
  },
  /** Replace the destination, for monitoring or for tests. */
  setSink(next: Sink) {
    sink = next;
  },
};
