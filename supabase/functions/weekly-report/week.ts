// Cairo time for the weekly report, and the text of the email. Egypt moves its clock in summer,
// so the window is computed in Africa/Cairo, never as a fixed UTC hour.
import { type KidWeekSummary, wholePercent } from '@ig-skool/shared';
import type { KidRef, KidWeekData } from '../_shared/notify_ports.ts';

export const REPORT_TIME_ZONE = 'Africa/Cairo';
/** Reports go out from 18:00 to 20:59 Cairo time on Sundays. */
export const REPORT_START_HOUR = 18;
export const REPORT_END_HOUR = 21;
const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface CairoClock {
  /** The Cairo date, YYYY-MM-DD. */
  date: string;
  /** 0 is Sunday. */
  weekday: number;
  hour: number;
}

export function cairoClock(at: Date): CairoClock {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: REPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    weekday: WEEKDAYS.indexOf(get('weekday')),
    hour: Number(get('hour')),
  };
}

export function inReportWindow(at: Date): boolean {
  const c = cairoClock(at);
  return c.weekday === 0 && c.hour >= REPORT_START_HOUR && c.hour < REPORT_END_HOUR;
}

/** The Sunday (Cairo date) on or before `at`: one report per parent for each of these. */
export function weekEnding(at: Date): string {
  const c = cairoClock(at);
  const day = new Date(Date.parse(`${c.date}T00:00:00Z`) - c.weekday * DAY_MS);
  return day.toISOString().slice(0, 10);
}

function longDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function summariseKid(kid: KidRef, data: KidWeekData | undefined): KidWeekSummary {
  const exams = data?.exam_pcts_week ?? [];
  return {
    first_name: kid.first_name?.trim() || 'Your child',
    lessons_completed_week: data?.lessons_completed_week ?? 0,
    exams_submitted_week: exams.length,
    avg_exam_pct_week: exams.length
      ? wholePercent(exams.reduce((a, b) => a + b, 0) / exams.length)
      : null,
    lessons_completed_total: data?.lessons_completed ?? 0,
    lessons_total: data?.lessons_total ?? 0,
    avg_grade_pct: wholePercent(data?.avg_grade_pct ?? null),
  };
}

function kidBlock(s: KidWeekSummary): string {
  const exams =
    s.exams_submitted_week === 0
      ? 'none'
      : `${s.exams_submitted_week}, average ${s.avg_exam_pct_week}%`;
  const grade =
    s.avg_grade_pct === null
      ? 'no chapter exam yet'
      : `average chapter exam grade ${s.avg_grade_pct}%`;
  return [
    s.first_name,
    `- Lessons completed this week: ${s.lessons_completed_week}`,
    `- Exams submitted this week: ${exams}`,
    `- All lessons: ${s.lessons_completed_total} of ${s.lessons_total} completed, ${grade}`,
  ].join('\n');
}

/** The email: kids' first names and numbers only. */
export function weeklyEmail(
  appName: string,
  from: Date,
  to: Date,
  kids: KidWeekSummary[],
): { subject: string; text: string } {
  const range = `${longDate(cairoClock(from).date)} to ${longDate(cairoClock(to).date)}`;
  const text = [
    'Hello,',
    `Here is the week on ${appName}, from ${range}.`,
    ...kids.map(kidBlock),
    `Open ${appName} for the details.`,
    'You get this email every Sunday. To stop it, turn off "Weekly email" in Settings in the phone app, or "Weekly progress email" in Settings on the website. It is one switch: either place is enough.',
  ].join('\n\n');
  return { subject: `${appName}: your weekly report`, text };
}
