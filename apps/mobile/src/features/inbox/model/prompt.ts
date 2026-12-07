// When the app offers push notifications. Never at the first launch: the offer comes on a later
// day, or right after a moment where it helps (a parent has just added a child). The app shows
// its own sheet first and opens the system dialog only when the person taps "Turn on", so the
// one-time iOS dialog is never spent on someone who is not ready.
import type { PushPromptMoment } from '@/lib/pushPrompt';
import { canAsk, type PushPermission } from './permission';

/** What the phone remembers about the offer. */
export interface PromptRecord {
  /** The first local day the app ran signed in, "2026-12-06". */
  firstSeenDay: string;
  /** The last "Not now", ISO time; null when never dismissed. */
  dismissedAt: string | null;
  dismissals: number;
}

/** Days after a "Not now" before the app offers again. */
export const PROMPT_COOLDOWN_DAYS = 14;
/** After this many "Not now" the app stops offering; the settings switch stays. */
export const MAX_DISMISSALS = 3;

export type PromptReason = { kind: 'later_visit' } | PushPromptMoment;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The local calendar day of a time, "2026-12-06". */
export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function shouldOffer(input: {
  permission: PushPermission;
  record: PromptRecord;
  now: Date;
  reason: PromptReason;
}): boolean {
  const { permission, record, now, reason } = input;
  if (!canAsk(permission)) return false;
  if (record.dismissals >= MAX_DISMISSALS) return false;
  if (
    record.dismissedAt &&
    now.getTime() - Date.parse(record.dismissedAt) < PROMPT_COOLDOWN_DAYS * DAY_MS
  ) {
    return false;
  }
  if (reason.kind === 'later_visit') return localDay(now) > record.firstSeenDay;
  return true;
}

/** The record on a first run, or the stored one. */
export function startRecord(stored: PromptRecord | null, now: Date): PromptRecord {
  return stored ?? { firstSeenDay: localDay(now), dismissedAt: null, dismissals: 0 };
}

export function dismissed(record: PromptRecord, now: Date): PromptRecord {
  return { ...record, dismissedAt: now.toISOString(), dismissals: record.dismissals + 1 };
}
