// The safe shape of a log line, shared by both apps' loggers (src/lib/logger.ts). A log line is a
// fixed message and a small typed context. Never pass a raw error, response, session or
// credential; pass an error's `code` as `reason`. Any other key is dropped, and a key that names
// a secret or personal data is redacted.

/** The only fields a log line may carry. */
export interface LogContext {
  /** A short error code, such as an AppError code. */
  reason?: string;
  /** An HTTP status. */
  status?: number;
  /** Where it happened, such as a function or step name. */
  where?: string;
  /** An error's class name, never its message. */
  name?: string;
  /** The code the person sees (error-codes.ts), without the reference. */
  shown?: string;
  /** The random reference printed after it, so support finds this line. */
  ref?: string;
}

export type LogFields = Readonly<Record<string, string | number | boolean | null>>;

const ALLOWED = new Set<string>(['reason', 'status', 'where', 'name', 'shown', 'ref']);
const SENSITIVE =
  /token|secret|password|passwd|code|otp|authorization|auth|cookie|session|phone|email|key/i;
const MAX_VALUE = 80;

export const REDACTED = '[redacted]';

/** Keeps the allowed fields, redacts sensitive names, and shortens long values. */
export function sanitizeLogContext(context: object | undefined): LogFields {
  const out: Record<string, string | number | boolean | null> = {};
  if (!context) return out;
  for (const [key, value] of Object.entries(context)) {
    if (SENSITIVE.test(key)) {
      out[key] = REDACTED;
      continue;
    }
    if (!ALLOWED.has(key)) continue;
    if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      out[key] = value;
    } else if (typeof value === 'string') {
      out[key] = value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE)}…` : value;
    }
  }
  return out;
}
