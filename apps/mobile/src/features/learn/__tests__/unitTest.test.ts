import { sampleUnitTestRow } from '../model/samples';
import { toUnitTest, unitTestState } from '../model/unitTest';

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

  it('stays shut while lessons of the unit are left, but lets an open attempt finish (W81)', () => {
    const left = { lessons_done: 1, lessons_total: 3, locked: true };
    const shut = { attempts_used: 0, best_pct: null, status: 'not_started' as const, ...left };
    expect(unitTestState(sampleUnitTestRow(shut), true)).toBe('lessons_left');
    expect(unitTestState(sampleUnitTestRow(shut), false)).toBe('locked');
    expect(
      unitTestState(sampleUnitTestRow({ ...shut, attempts_used: 1, status: 'in_progress' }), true),
    ).toBe('in_progress');
    expect(toUnitTest(sampleUnitTestRow(shut), true)).toMatchObject({
      lessonsDone: 1,
      lessonsTotal: 3,
    });
  });

  it('carries the attempts left', () => {
    const test = toUnitTest(
      sampleUnitTestRow({ attempts_used: 1, best_pct: 50, status: 'done' }),
      true,
    );
    expect([test.attemptsLeft, test.bestPct, test.timeLimitS]).toEqual([1, 50, 2700]);
  });
});
