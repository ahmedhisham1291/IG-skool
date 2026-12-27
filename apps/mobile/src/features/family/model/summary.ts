// Pure numbers and words for the family home and the kid page, from the W13 rows.
import { MAX_KIDS_PER_FAMILY, type KidSummaryRow } from '@ig-skool/shared';
import { formatDay } from '@/lib/format';
import { strings } from '@/strings';

export interface FamilyTotals {
  kids: number;
  lessonsCompleted: number;
  /** Mean of the kids' average grades that exist; null when no kid has a grade. */
  averagePct: number | null;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function familyTotals(rows: KidSummaryRow[]): FamilyTotals {
  return {
    kids: rows.length,
    lessonsCompleted: rows.reduce((sum, row) => sum + row.lessons_completed, 0),
    averagePct: mean(
      rows.flatMap((row) => (row.avg_best_exam_pct === null ? [] : [row.avg_best_exam_pct])),
    ),
  };
}

/** No child can be added; the server checks its own limit again. */
export function isFamilyFull(rows: KidSummaryRow[]): boolean {
  return rows.length >= MAX_KIDS_PER_FAMILY;
}

/** The name a parent sees: the first name, or the username when it is missing. */
export function kidName(row: Pick<KidSummaryRow, 'display_name' | 'username'>): string {
  return row.display_name?.trim() || row.username;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** "Active today", "Active yesterday", "Last active 6 Dec", in the device time zone. */
export function activityLabel(lastActivity: string | null, now: Date): string {
  const words = strings.family.activity;
  if (!lastActivity) return words.never;
  const then = new Date(lastActivity);
  if (dayKey(then) === dayKey(now)) return words.today;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(then) === dayKey(yesterday)) return words.yesterday;
  return words.on(formatDay(lastActivity));
}
