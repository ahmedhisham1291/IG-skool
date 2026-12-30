// When a kid is reminded to study (docs/adr/0164). Days as JavaScript and Postgres count them: 0 is
// Sunday. The limits are those of set_study_reminder() in SQL.
export interface Reminder {
  /** No day: no reminder. */
  days: readonly number[];
  /** Minutes after midnight on the kid's phone. */
  minute: number;
}

export const EARLIEST = 7 * 60;
export const LATEST = 21 * 60;
export const STEP = 30;
export const NO_REMINDER: Reminder = { days: [], minute: 18 * 60 };

/** What a tapped reminder carries: it opens the kid's home. */
export const STUDY_REMINDER = 'study_reminder';

export function isStudyReminder(data: unknown): boolean {
  return (
    typeof data === 'object' && data !== null && 'kind' in data && data.kind === STUDY_REMINDER
  );
}

export function withDay(days: readonly number[], day: number, on: boolean): number[] {
  const rest = days.filter((d) => d !== day);
  return (on ? [...rest, day] : rest).sort((a, b) => a - b);
}

/** Half an hour later or earlier, inside the day. */
export function moved(minute: number, steps: number): number {
  return Math.min(LATEST, Math.max(EARLIEST, minute + steps * STEP));
}

/** "6:30 pm". */
export function timeLabel(minute: number): string {
  const hour = Math.floor(minute / 60);
  const rest = String(minute % 60).padStart(2, '0');
  return `${hour % 12 === 0 ? 12 : hour % 12}:${rest} ${hour < 12 ? 'am' : 'pm'}`;
}
