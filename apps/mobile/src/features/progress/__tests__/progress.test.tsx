import type { AttemptHistoryRow } from '@ig-skool/shared';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { learnSamples } from '@/features/learn';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { attemptSubtitle } from '../components/AttemptRow';
import { attemptMark, nextCursor, summarize } from '../model/summary';
import { ProgressView, type ProgressViewProps } from '../screens/ProgressScreen';

const { sampleId, sampleOutline } = learnSamples;
const words = strings.progress;

function row(overrides: Partial<AttemptHistoryRow> = {}): AttemptHistoryRow {
  return {
    attempt_id: sampleId(700),
    kid_id: sampleId(900),
    assessment_id: sampleId(800),
    kind: 'exam',
    assessment_title: 'Percentages exam',
    lesson_id: sampleId(101),
    lesson_title: 'Percentages',
    section_id: sampleId(10),
    subject_id: sampleId(1),
    status: 'submitted',
    attempt_number: 1,
    max_attempts: 2,
    started_at: '2026-12-02T16:20:00Z',
    deadline_at: null,
    submitted_at: '2026-12-02T12:00:00Z',
    score: 78,
    max_score: 100,
    percent: 78,
    counts_for_grade: true,
    ...overrides,
  };
}

describe('summary', () => {
  it('adds up lessons and weights grades by lessons', () => {
    expect(
      summarize([
        { lessonsTotal: 10, lessonsCompleted: 4, avgGradePct: 80 },
        { lessonsTotal: 30, lessonsCompleted: 1, avgGradePct: 60 },
        { lessonsTotal: 5, lessonsCompleted: 0, avgGradePct: null },
      ]),
    ).toEqual({ lessonsTotal: 45, lessonsCompleted: 5, gradePct: 65 });
    expect(summarize([]).gradePct).toBeNull();
  });

  it('marks open and late attempts, which count for nothing', () => {
    expect(attemptMark(row())).toEqual({ kind: 'percent', pct: 78 });
    expect(attemptMark(row({ status: 'expired' }))).toEqual({ kind: 'late' });
    expect(attemptMark(row({ status: 'in_progress', percent: null }))).toEqual({ kind: 'open' });
    expect(attemptMark(row({ percent: null }))).toEqual({ kind: 'none' });
  });

  it('pages back from the last start time', () => {
    expect(nextCursor([row(), row({ started_at: 'last' })], 2)).toBe('last');
    expect(nextCursor([row()], 2)).toBeUndefined();
  });

  it('reads an attempt as two short lines: kind and try, then the time', () => {
    const [what, when] = attemptSubtitle(row());
    expect(what).toBe('Exam, attempt 1 of 2');
    expect(when.startsWith('2 Dec, ')).toBe(true);
    expect(attemptSubtitle(row({ kind: 'quiz', attempt_number: 3 }))[0]).toBe('Quiz, attempt 3');
  });
});

it('names a chapter with recap videos only as Learn does, with nothing counted (D-41)', async () => {
  const outline = sampleOutline();
  const [book] = outline.books;
  const only = { ...book!.sections[0]!, lessonsTotal: 0, lessonsCompleted: 0, lessonsPlanned: 0 };
  const data = { ...outline, books: [{ ...book!, sections: [{ ...only, unitTest: null }] }] };
  await render(<ProgressView {...props({ state: { status: 'ready', data } })} />);
  expect(screen.getByText(strings.learn.recapsOnly)).toBeTruthy();
  expect(screen.queryByText(/0 of 0/)).toBeNull();
});

function props(overrides: Partial<ProgressViewProps> = {}): ProgressViewProps {
  return {
    state: { status: 'ready', data: sampleOutline() },
    history: {
      status: 'ready',
      data: [row(), row({ attempt_id: sampleId(701), status: 'expired', attempt_number: 2 })],
    },
    hasMore: true,
    loadingMore: false,
    onMore: jest.fn(),
    onRetry: jest.fn(),
    onRetryHistory: jest.fn(),
    onOpenSection: jest.fn(),
    onGoLearn: jest.fn(),
    ...overrides,
  };
}

describe('ProgressView', () => {
  it('shows the grade, the sections and the attempts', async () => {
    const p = props();
    await render(<ProgressView {...p} />);
    expect(screen.getByText(words.lessonsValue(4, 11))).toBeTruthy();
    expect(screen.getByText('86')).toBeTruthy();
    expect(screen.getByText('78%')).toBeTruthy();
    expect(screen.getByText(words.late)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Chapter 1: Number/ }));
    expect(p.onOpenSection).toHaveBeenCalledWith(sampleId(10));
    await fireEvent.press(screen.getByRole('button', { name: words.showOlder }));
    expect(p.onMore).toHaveBeenCalled();
  });

  it('shows the chapter exam figure once on a section row (docs/adr/0112)', async () => {
    const exam = learnSamples.sampleUnitTestRow({ attempts_used: 1, best_pct: 80, status: 'done' });
    const outline = sampleOutline(true, [exam]);
    const number = outline.subjects[0]?.sections.find((s) => s.unitTest);
    if (!number || number.avgGradePct === null) throw new Error('sample');
    const grade = formatPercent(number.avgGradePct);
    await render(<ProgressView {...props({ state: { status: 'ready', data: outline } })} />);
    expect(screen.getAllByText(words.unitTestLine('80%'))).toHaveLength(1);
    expect(
      screen.getByText(words.sectionSubtitle(number.lessonsCompleted, number.lessonsTotal, null)),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        words.sectionSubtitle(number.lessonsCompleted, number.lessonsTotal, grade),
      ),
    ).toBeNull();
  });

  it('says what is true when the kid has no lessons yet: a quiz gives the first grade', () => {
    expect(words.empty.body).not.toMatch(/exam/i);
    expect(words.empty.body).toMatch(/quiz/);
  });

  it('leads to the lessons when there are no attempts yet', async () => {
    const p = props({ history: { status: 'ready', data: [] }, hasMore: false });
    await render(<ProgressView {...p} />);
    expect(screen.getByText(words.noAttempts.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.noAttempts.action }));
    expect(p.onGoLearn).toHaveBeenCalled();
  });
});
