import { sampleUnitTestRow } from '../model/samples';
import { lessonsUnfinished, toUnitTest, unitTestState } from '../model/unitTest';

describe('unit test state (W66c)', () => {
  it('follows the attempts and the best result', () => {
    expect(unitTestState(sampleUnitTestRow(), true)).toBe('not_started');
    expect(unitTestState(sampleUnitTestRow(), false)).toBe('locked');
    expect(
      unitTestState(
        sampleUnitTestRow({ attempts_used: 1, best_pct: null, status: 'in_progress' }),
        true,
      ),
    ).toBe('in_progress');
    expect(
      unitTestState(sampleUnitTestRow({ attempts_used: 1, best_pct: 60, status: 'done' }), true),
    ).toBe('done');
    expect(
      unitTestState(sampleUnitTestRow({ attempts_used: 2, best_pct: 60, status: 'done' }), true),
    ).toBe('no_attempts_left');
    expect(
      unitTestState(sampleUnitTestRow({ attempts_used: 2, best_pct: null, status: 'tried' }), true),
    ).toBe('no_attempts_left');
  });

  it('carries the attempts left and says when lessons are unfinished', () => {
    const test = toUnitTest(
      sampleUnitTestRow({ attempts_used: 1, best_pct: 50, status: 'done' }),
      true,
    );
    expect([test.attemptsLeft, test.bestPct, test.timeLimitS]).toEqual([1, 50, 2700]);
    expect(lessonsUnfinished({ lessonsCompleted: 3, lessonsTotal: 6 })).toBe(true);
    expect(lessonsUnfinished({ lessonsCompleted: 6, lessonsTotal: 6 })).toBe(false);
  });
});
