import {
  clocksAgree,
  CLOCK_DRIFT_MS,
  formatClock,
  serverNow,
  syncAround,
  syncClock,
  timeLeftMs,
  timeLeftShare,
  timerTone,
} from '../model/clock';
import {
  pressKey,
  finalAnswer,
  openBrackets,
  type KeypadKey,
  type TypedAnswer,
} from '../model/keypad';
import { answerToLatex } from '../model/answerLatex';
import {
  EMPTY_EXAM,
  examReducer,
  examSummary,
  navigatorItems,
  readSaved,
  submissionOf,
  toSaved,
} from '../model/exam';
import { AppError } from '@ig-skool/shared';
import { introAction, toExamIntro } from '../model/intro';
import { initialQuiz, nextUnanswered, quizReducer } from '../model/quiz';
import { filterReview, gradeShare, summarise } from '../model/results';
import { idParam } from '../model/routes';
import { toAnswerInput, usesKeypad } from '../model/answers';
import { SAMPLE_MARKED, SAMPLE_QUESTIONS, SAMPLE_REVIEW } from '../screens/samples';

const qs = SAMPLE_QUESTIONS;
const id = (i: number) => qs[i]?.question_id ?? '';

describe('the exam clock', () => {
  const clock = syncClock('2026-12-07T10:00:00.000Z', { mono: 1000, wall: 5_000_000 });
  const deadline = '2026-12-07T10:20:00.000Z';

  it('counts from the server time, not the device time', () => {
    // The device clock is an hour off; only the time that passed on it counts.
    const now = { mono: 61_000, wall: 5_060_000 };
    expect(serverNow(clock, now)).toBe(Date.parse('2026-12-07T10:01:00.000Z'));
    expect(timeLeftMs(deadline, clock, now)).toBe(19 * 60_000);
  });

  it('ignores the device clock being turned back', () => {
    const now = { mono: 121_000, wall: 5_000_000 - 3_600_000 };
    expect(timeLeftMs(deadline, clock, now)).toBe(18 * 60_000);
  });

  it('keeps counting while the phone sleeps', () => {
    // The monotonic clock stops in sleep; the wall clock does not.
    const now = { mono: 2_000, wall: 5_000_000 + 600_000 };
    expect(timeLeftMs(deadline, clock, now)).toBe(10 * 60_000);
  });

  it('tells when the two device clocks part, after a sleep or a moved wall clock (D-21)', () => {
    expect(clocksAgree(clock, { mono: 61_000, wall: 5_060_000 + CLOCK_DRIFT_MS })).toBe(true);
    expect(clocksAgree(clock, { mono: 61_000, wall: 5_060_001 + CLOCK_DRIFT_MS })).toBe(false);
    expect(clocksAgree(clock, { mono: 121_000, wall: 5_000_000 - 3_600_000 })).toBe(false);
    expect(clocksAgree(clock, { mono: 2_000, wall: 5_600_000 })).toBe(false);
  });

  it('places a sync at the middle of a slow answer', () => {
    const synced = syncAround(
      '2026-12-07T10:00:00.000Z',
      { mono: 1_000, wall: 9_000 },
      { mono: 5_000, wall: 13_000 },
    );
    expect(synced.at).toEqual({ mono: 3_000, wall: 11_000 });
    expect(() => syncAround('soon', synced.at, synced.at)).toThrow();
  });

  it('formats and colours the time left', () => {
    expect(formatClock(19 * 60_000 + 500)).toBe('19:01');
    expect(formatClock(59_001)).toBe('1:00');
    expect(formatClock(3_725_000)).toBe('1:02:05');
    expect(formatClock(-5_000)).toBe('0:00');
    expect(timerTone(60_001)).toBe('sky');
    expect(timerTone(60_000)).toBe('danger');
    expect(timeLeftShare(5 * 60_000, 20 * 60_000)).toBe(0.25);
    expect(timeLeftShare(-1, 20 * 60_000)).toBe(0);
  });

  it('refuses a server time it cannot read', () => {
    expect(() => syncClock('soon', { mono: 0, wall: 0 })).toThrow();
  });
});

describe('the caret of the keypad', () => {
  const left: KeypadKey = { kind: 'move', by: 'left' };
  const right: KeypadKey = { kind: 'move', by: 'right' };
  const press = (text: string, ...keys: KeypadKey[]) =>
    keys.reduce<TypedAnswer>((answer, key) => pressKey(answer, key), { text });

  it('types, deletes and moves in the middle of an answer', () => {
    expect(press('10×3', left, { kind: 'insert', text: '7' })).toEqual({ text: '10×73', caret: 4 });
    expect(press('10×3', left, left, { kind: 'delete' })).toEqual({ text: '1×3', caret: 1 });
    expect(press('12', left, right)).toEqual({ text: '12' });
    expect(press('12', left, left, left, { kind: 'delete' })).toEqual({ text: '12', caret: 0 });
    expect(press('12', right)).toEqual({ text: '12' });
  });

  it('steps over a root, a power and a square as one piece', () => {
    expect(press('√(5', left, left)).toEqual({ text: '√(5', caret: 0 });
    expect(press('r^(2)', left)).toEqual({ text: 'r^(2)', caret: 1 });
    expect(press('r^(2)', left, right)).toEqual({ text: 'r^(2)' });
    expect(press('r^(2)', { kind: 'delete' })).toEqual({ text: 'r' });
  });

  it('is drawn where the next key types, without breaking the maths', () => {
    const at = (text: string, caret: number) => answerToLatex(text, '|', caret);
    expect(at('10×3', 4)).toBe('10\\times 3|');
    expect(at('10×3', 1)).toBe('1|0\\times 3');
    expect(at('3/4', 1)).toBe('\\frac{3|}{4}');
    expect(at('3/4', 2)).toBe('\\frac{3}{|4}');
    expect(at('3/', 2)).toBe('\\frac{3}{|}');
    expect(at('x^(2)', 1)).toBe('x|^{2}');
    expect(at('√(5)', 2)).toBe('\\sqrt{|5}');
    expect(at('', 0)).toBe('|');
    for (const text of ['(x+1)/2', '2^(3)×√(5', "A'(4,-6)", '1.5x≥-4', '-3/(4+x)', 'x^2√5'])
      for (let i = 0; i <= text.length; i++) expect(at(text, i).split('|')).toHaveLength(2);
  });
});

describe('the maths keypad', () => {
  const applyKey = (text: string, key: KeypadKey) => pressKey({ text }, key).text;
  const type = (keys: KeypadKey[]) => keys.reduce(applyKey, '');
  const ins = (text: string): KeypadKey => ({ kind: 'insert', text });

  it('builds answers the marking engine reads', () => {
    expect(type([ins('3'), { kind: 'fraction' }, ins('4')])).toBe('3/4');
    expect(type([ins('2'), { kind: 'power' }, ins('3'), { kind: 'close' }])).toBe('2^(3)');
    expect(type([ins('4'), { kind: 'root' }, ins('3')])).toBe('4√(3');
    expect(finalAnswer('4√(3')).toBe('4√(3)');
    expect(type([ins('5'), ins('π')])).toBe('5π');
  });

  it('closes only open brackets and deletes a root at once', () => {
    expect(applyKey('12', { kind: 'close' })).toBe('12');
    expect(openBrackets('√(2^(3)')).toBe(1);
    expect(applyKey('4√(', { kind: 'delete' })).toBe('4');
    expect(applyKey('', { kind: 'delete' })).toBe('');
  });

  it('stops at the longest answer the engine reads', () => {
    expect(applyKey('1'.repeat(200), ins('2'))).toHaveLength(200);
  });

  it('previews as LaTeX', () => {
    expect(answerToLatex('3/4')).toBe('\\frac{3}{4}');
    expect(answerToLatex('2^(3)')).toBe('2^{3}');
    expect(answerToLatex('4√(3')).toBe('4\\sqrt{3}');
    expect(answerToLatex('(x+1)/2')).toBe('\\frac{x+1}{2}');
    expect(answerToLatex('25π')).toBe('25\\pi');
    expect(answerToLatex('3/')).toBe('\\frac{3}{\\square }');
  });

  it('escapes what could break out of the maths', () => {
    const latex = answerToLatex('$\\href{x}{y}%#&_~{}');
    expect(latex).not.toMatch(/(^|[^\\])\$/);
    expect(latex).toContain('\\backslash');
    expect(latex).not.toMatch(/(^|[^\\])[{}](?!\})/);
  });
});

describe('the exam state', () => {
  const reduce = examReducer(qs.length);

  it('moves between questions within bounds', () => {
    let s = reduce(EMPTY_EXAM, { type: 'previous' });
    expect(s.index).toBe(0);
    s = reduce(s, { type: 'go', index: 99 });
    expect(s.index).toBe(qs.length - 1);
    s = reduce(s, { type: 'next' });
    expect(s.index).toBe(qs.length - 1);
  });

  it('keeps answers and flags, and sends only given answers', () => {
    let s = reduce(EMPTY_EXAM, { type: 'answer', questionId: id(0), draft: { choice: 'b' } });
    s = reduce(s, { type: 'answer', questionId: id(1), draft: { text: '4√(3' } });
    s = reduce(s, { type: 'answer', questionId: id(2), draft: { text: '  ' } });
    s = reduce(s, { type: 'toggleFlag', questionId: id(2) });
    s = reduce(s, { type: 'toggleFlag', questionId: id(3) });
    s = reduce(s, { type: 'toggleFlag', questionId: id(3) });
    expect(examSummary(qs, s)).toEqual({ total: 4, answered: 2, unanswered: 2, flagged: 1 });
    expect(submissionOf(qs, s)).toEqual([
      { question_id: id(0), answer: { choice: 'b' } },
      { question_id: id(1), answer: { text: '4√(3)' } },
    ]);
    const nav = navigatorItems(qs, s);
    expect(nav.map((n) => [n.mark, n.flagged, n.current])).toEqual([
      ['answered', false, true],
      ['answered', false, false],
      ['unanswered', true, false],
      ['unanswered', false, false],
    ]);
  });

  it('comes back after a restart from what was saved', () => {
    const s = reduce(EMPTY_EXAM, { type: 'answer', questionId: id(0), draft: { choice: 'a' } });
    const saved = readSaved(JSON.stringify(toSaved({ ...s, index: 2 })));
    expect(saved).not.toBeNull();
    if (!saved) return;
    expect(reduce(EMPTY_EXAM, { type: 'restore', saved })).toEqual({ ...s, index: 2 });
    // The caret is not saved: the shape on the phone stays the one every version reads.
    const moved = { ...s, answers: { q: { text: '12', caret: 1 } } };
    expect(readSaved(JSON.stringify(toSaved(moved)))?.answers).toEqual({ q: { text: '12' } });
    expect(readSaved('{"v":2}')).toBeNull();
    expect(readSaved('not json')).toBeNull();
    expect(readSaved(null)).toBeNull();
  });
});

describe('the quiz state', () => {
  it('resumes at the first question without an answer', () => {
    const s = initialQuiz(qs, SAMPLE_MARKED);
    expect(s.index).toBe(1);
    expect(nextUnanswered(qs, s.results, 1)).toBe(2);
    expect(nextUnanswered(qs, s.results, 2)).toBe(1);
  });

  it('keeps the first answer and moves to the next open question', () => {
    const reduce = quizReducer(qs);
    let s = initialQuiz(qs, []);
    s = reduce(s, { type: 'draft', questionId: id(0), draft: { choice: 'b' } });
    const marked = SAMPLE_MARKED[0];
    if (!marked) throw new Error('sample');
    s = reduce(s, { type: 'marked', result: marked });
    expect(reduce(s, { type: 'draft', questionId: id(0), draft: { choice: 'a' } })).toBe(s);
    s = reduce(s, { type: 'next' });
    expect(s.index).toBe(1);
  });

  it('sends nothing for an empty answer', () => {
    expect(toAnswerInput({ text: ' ' })).toBeNull();
    expect(toAnswerInput(undefined)).toBeNull();
    expect(toAnswerInput({ text: '√(2' })).toEqual({ text: '√(2)' });
  });

  it('answers numeric and exact questions with the keypad, multiple choice by choosing', () => {
    expect(usesKeypad({ type: 'numeric' })).toBe(true);
    expect(usesKeypad({ type: 'exact' })).toBe(true);
    expect(usesKeypad({ type: 'mcq' })).toBe(false);
  });
});

describe('the exam start screen', () => {
  const ungraded = { submitted_at: null, score: null, max_score: null };
  const exam = {
    id: 'e',
    title: 'Exam',
    kind: 'exam' as const,
    time_limit_s: 1500,
    max_attempts: 2,
  };

  it('takes the limits from the exam row and offers a start while attempts are left', () => {
    const intro = toExamIntro(exam, []);
    expect([intro.timeLimitS, intro.maxAttempts]).toEqual([1500, 2]);
    expect(introAction(intro)).toBe('start');
  });

  it('has no defaults of its own: a row without limits is an error', () => {
    expect(() => toExamIntro({ ...exam, max_attempts: null }, [])).toThrow(AppError);
    expect(() => toExamIntro({ ...exam, time_limit_s: null }, [])).toThrow(AppError);
  });

  it('resumes an open attempt whatever its deadline: the server decides (docs/adr/0142)', () => {
    const open = {
      id: 'a',
      status: 'in_progress' as const,
      started_at: '2026-12-07T09:50:00Z',
      deadline_at: '2026-12-07T10:10:00Z',
      ...ungraded,
    };
    const intro = toExamIntro(exam, [open]);
    expect(introAction(intro)).toBe('resume');
    const last = toExamIntro({ ...exam, max_attempts: 1 }, [open]);
    expect(introAction(last)).toBe('resume');
  });

  it('shows the last result once every attempt is used', () => {
    const closed = (n: string) => ({
      id: n,
      status: 'submitted' as const,
      started_at: '2026-12-06T09:00:00Z',
      deadline_at: null,
      ...ungraded,
    });
    const intro = toExamIntro(exam, [closed('b'), closed('a')]);
    expect(introAction(intro)).toBe('none_left');
    expect(intro.lastClosedAttemptId).toBe('b');
  });
});

describe('results', () => {
  const attempt = {
    id: '00000000-0000-4000-8000-000000000100',
    assessment_id: '00000000-0000-4000-8000-000000000200',
    kind: 'exam' as const,
    title: 'Exam',
    status: 'expired' as const,
    started_at: '2026-12-07T10:00:00Z',
    deadline_at: '2026-12-07T10:20:00Z',
    submitted_at: '2026-12-07T10:12:22Z',
    score: 5,
    max_score: 6,
    percent: 83.33,
  };

  it('summarises an attempt', () => {
    const s = summarise({
      attempt,
      kid_id: attempt.id,
      solutions_open: true,
      attempts_left: 0,
      questions: SAMPLE_REVIEW,
    });
    expect(s).toMatchObject({ correct: 3, total: 4, late: true, durationS: 742 });
    expect(gradeShare(s)).toBeCloseTo(0.8333);
    expect(filterReview(SAMPLE_REVIEW, 'wrong')).toHaveLength(1);
  });
});

describe('route ids', () => {
  it('accepts only uuids', () => {
    expect(idParam('00000000-0000-4000-8000-000000000100')).toBe(
      '00000000-0000-4000-8000-000000000100',
    );
    expect(idParam(['../x'])).toBeNull();
    expect(idParam(undefined)).toBeNull();
  });
});
