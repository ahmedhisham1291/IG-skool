// What may leave the device or the server for error monitoring (docs/adr/0024-error-monitoring.md).
// The users are children, so an event carries an event name, a few short codes and the caller's
// role, and nothing else: no ids, names, emails, phone numbers, usernames, messages of errors,
// request bodies, URLs or stack traces. Every value is checked here, after the logger's own
// sanitizer, so a careless log line still cannot send personal data.

import { Constants } from '../database.types.ts';

export const MONITORING_REDACTED = '[redacted]';

/** The only context keys an event may carry. */
export const MONITORING_KEYS = ['reason', 'where', 'name', 'status', 'shown', 'ref'] as const;
export type MonitoringKey = (typeof MONITORING_KEYS)[number];

export type MonitoringTags = Partial<Record<MonitoringKey | 'role', string>>;

const MAX_TEXT = 80;
// Letters, digits, spaces and a little punctuation: no `@` (emails), no `+` (phone numbers),
// no `?`, `=` or `&` (query strings), no quotes or brackets (pasted objects).
const SAFE_TEXT = /^[A-Za-z0-9 _.:/-]+$/;
// Long digit runs (phone numbers, ids) and long hex runs (uuids, tokens).
const DIGIT_RUN = /\d{6,}/;
const HEX_RUN = /[0-9a-f]{12,}/i;
// Long letter-and-digit runs (JWTs, API keys).
const WORD_RUN = /[A-Za-z0-9]{16,}/g;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** A short code or label that cannot identify anyone; anything else becomes `[redacted]`. */
export function safeText(value: unknown): string {
  if (typeof value !== 'string') return MONITORING_REDACTED;
  const text = value.trim();
  if (text.length === 0 || text.length > MAX_TEXT) return MONITORING_REDACTED;
  if (!SAFE_TEXT.test(text)) return MONITORING_REDACTED;
  if (DIGIT_RUN.test(text) || UUID.test(text) || HEX_RUN.test(text)) return MONITORING_REDACTED;
  if ((text.match(WORD_RUN) ?? []).some((run) => /\d/.test(run))) return MONITORING_REDACTED;
  return text;
}

function isRoleName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    (Constants.public.Enums.app_role as readonly string[]).includes(value)
  );
}

/**
 * The tags of one event: only the allowed keys, each value checked, and the role when it is one
 * of the five roles. An HTTP status stays a number in the range 100 to 599.
 */
export function scrubMonitoringContext(
  context: object | undefined,
  role?: string | null,
): MonitoringTags {
  const tags: MonitoringTags = {};
  if (context) {
    const entries = Object.entries(context) as [string, unknown][];
    for (const [key, value] of entries) {
      if (!(MONITORING_KEYS as readonly string[]).includes(key)) continue;
      const name = key as MonitoringKey;
      if (name === 'status') {
        if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value < 600) {
          tags.status = String(value);
        }
        continue;
      }
      tags[name] = safeText(value);
    }
  }
  if (isRoleName(role)) tags.role = role;
  return tags;
}

/** The event's title: a fixed event name such as `content.save_failed`. */
export function scrubEventName(message: unknown): string {
  const text = safeText(message);
  return text === MONITORING_REDACTED ? 'log.redacted' : text;
}
