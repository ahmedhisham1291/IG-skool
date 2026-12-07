// Words for inbox rows, and reading a push's data safely.
import { pushDataSchema, type NotificationRow, type PushData } from '@ig-skool/shared';
import { formatDayTime } from '@/lib/format';
import { strings } from '@/strings';
import { localDay } from './prompt';

/** "Today, 18:00" or "6 Dec, 18:00", in the device time zone. */
export function rowTime(iso: string, now: Date): string {
  const at = new Date(iso);
  if (localDay(at) === localDay(now)) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return strings.inbox.today(`${pad(at.getHours())}:${pad(at.getMinutes())}`);
  }
  return formatDayTime(iso);
}

export function unreadIds(rows: NotificationRow[]): string[] {
  return rows.filter((row) => row.read_at === null).map((row) => row.id);
}

/** A push's data when it has the shape the server sends; anything else is ignored. */
export function readPushData(value: unknown): PushData | null {
  const parsed = pushDataSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** Marks rows read in a cached page, for an optimistic update. */
export function markRowsRead(
  rows: NotificationRow[],
  ids: readonly string[] | null,
  at: string,
): NotificationRow[] {
  return rows.map((row) =>
    row.read_at === null && (ids === null || ids.includes(row.id)) ? { ...row, read_at: at } : row,
  );
}
