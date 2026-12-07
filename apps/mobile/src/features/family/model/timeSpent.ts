// "Time spent" on a child's page (W23), from kid_time_spent: video watched and closed exam time.
import type { KidTimeSpentRow } from '@ig-skool/shared';
import { strings } from '@/strings';

const words = strings.family.timeSpent;

/** "Under a minute", "25 min", "1 h 5 min"; minutes rounded down so nothing is overstated. */
export function formatSpent(seconds: number): string {
  if (seconds < 60) return words.lessThanMinute;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return words.minutes(minutes);
  return words.hours(Math.floor(minutes / 60), minutes % 60);
}

export interface TimeSpentText {
  total: string;
  detail: string | null;
}

export function timeSpentText(row: KidTimeSpentRow): TimeSpentText {
  const total = row.video_s + row.exam_s;
  if (total === 0) return { total: words.none, detail: null };
  return {
    total: formatSpent(total),
    detail: words.detail(formatSpent(row.video_s), row.exams, formatSpent(row.exam_s)),
  };
}
