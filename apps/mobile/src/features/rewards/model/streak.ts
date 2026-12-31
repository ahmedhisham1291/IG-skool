// The daily streak (docs/adr/0170): days of study in a row. Two days of a week that begins on Sunday
// may be missed: they are rest days, they add nothing and break nothing.
export const REST_DAYS = 2;

export type DayMark = 'studied' | 'rest' | 'today' | 'ahead' | 'none';

export interface StreakState {
  /** Days studied in the running streak. */
  days: number;
  /** The longest one of the last 400 days. */
  best: number;
  studiedToday: boolean;
  /** Rest days still free this week. */
  restLeft: number;
  /** This week from Sunday to Saturday. */
  week: DayMark[];
}

export function dayKey(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function moved(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

interface Run {
  days: number;
  /** The days of the run that were rest, by key. */
  rests: Set<string>;
}

/** The run that ends on `last`, read backwards until a week missed one day too many. */
function runTo(last: Date, studied: ReadonlySet<string>, first: string): Run {
  const run: Run = { days: 0, rests: new Set() };
  let missed: string[] = [];
  let missedInWeek = 0;
  for (let day = last; dayKey(day) >= first; day = moved(day, -1)) {
    // Read backwards, a week starts with its Saturday.
    if (day.getDay() === 6) missedInWeek = 0;
    if (studied.has(dayKey(day))) {
      run.days += 1;
      // A missed day was a rest once there is study before it.
      for (const key of missed) run.rests.add(key);
      missed = [];
      continue;
    }
    missedInWeek += 1;
    if (missedInWeek > REST_DAYS) break;
    missed.push(dayKey(day));
  }
  return run;
}

export function streakState(days: readonly string[], now: Date): StreakState {
  const studied = new Set(days);
  const first = [...days].sort()[0];
  const today = moved(now, 0);
  const studiedToday = studied.has(dayKey(today));
  // Today is not over: it can add to the streak and never ends it.
  const run = first
    ? runTo(studiedToday ? today : moved(today, -1), studied, first)
    : { days: 0, rests: new Set<string>() };
  const sunday = moved(today, -today.getDay());
  const week = Array.from({ length: 7 }, (_, i): DayMark => {
    const key = dayKey(moved(sunday, i));
    if (studied.has(key)) return 'studied';
    if (i === today.getDay()) return 'today';
    if (i > today.getDay()) return 'ahead';
    return run.rests.has(key) ? 'rest' : 'none';
  });
  const best = first
    ? Math.max(
        ...days.map((day) => {
          const [y, m, d] = day.split('-').map(Number) as [number, number, number];
          return runTo(new Date(y, m - 1, d), studied, first).days;
        }),
      )
    : 0;
  return {
    days: run.days,
    best: Math.max(best, run.days),
    studiedToday,
    restLeft: Math.max(0, REST_DAYS - week.filter((mark) => mark === 'rest').length),
    week,
  };
}
