import type { StreakState } from './streak';

/** For the gallery and the tests. */
export const streakSamples: Record<'running' | 'none', StreakState> = {
  running: {
    days: 12,
    best: 19,
    studiedToday: true,
    restLeft: 1,
    week: ['studied', 'studied', 'rest', 'studied', 'ahead', 'ahead', 'ahead'],
  },
  none: {
    days: 0,
    best: 0,
    studiedToday: false,
    restLeft: 2,
    week: ['none', 'none', 'none', 'today', 'ahead', 'ahead', 'ahead'],
  },
};
