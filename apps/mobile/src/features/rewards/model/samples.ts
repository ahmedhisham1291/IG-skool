import type { KidRewards } from '@ig-skool/shared';
import type { CertificateData } from './certificate';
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

export const rewardSamples: Record<'onTheWay' | 'reached' | 'noGift', KidRewards> = {
  onTheWay: {
    points: 340,
    gift: { title: '100 EGP', points: 500, reached_at: null },
    streak_gift: { title: 'A football', days: 30, reached_at: null },
    given_streak: [
      {
        id: '70000000-0000-4000-8000-000000000002',
        title: 'Ice cream',
        days: 7,
        given_at: '2026-12-12T16:00:00Z',
      },
    ],
    given: [
      {
        id: '70000000-0000-4000-8000-000000000001',
        title: 'A trip to the cinema',
        points: 300,
        given_at: '2026-12-10T16:00:00Z',
      },
    ],
  },
  reached: {
    points: 510,
    gift: { title: '100 EGP', points: 500, reached_at: '2026-12-30T16:00:00Z' },
    given: [],
    streak_gift: { title: 'A football', days: 12, reached_at: '2026-12-30T16:00:00Z' },
    given_streak: [],
  },
  noGift: { points: 80, gift: null, given: [], streak_gift: null, given_streak: [] },
};

export const certificateSample: CertificateData = {
  name: 'Omar',
  chapter: 'Chapter 8: Shapes and symmetry in two and three dimensions',
  book: 'Learner 8',
  finishedAt: '2026-12-30T16:00:00Z',
  examPct: 92.5,
};
