// D-25: the exam's rules say only what is true of the attempt about to start. Solutions come after
// each attempt where no question comes twice, else after the last one or full marks (docs/adr/0193), and new questions only where the server
// lists the exam (fresh_question_assessments, docs/adr/0115).
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { isLastAttempt, toExamIntro, type IntroAction } from '../model/intro';
import type { ExamIntro } from '../model/types';
import { ExamIntroView } from '../screens/ExamIntroView';
import { SAMPLE_INTRO, sampleIntroAfter } from '../screens/samples';

const words = strings.assessments.exam;
const noop = () => undefined;
// The sentences as the kid reads them: before D-25 both were shown before every exam.
const SOLUTIONS_NOW = 'Solutions appear after you submit.';
const NEW_QUESTIONS = 'New questions each try.';
const OPEN = { id: '80000000-0000-4000-8000-0000000000a1', deadlineAt: null };

async function show(
  intro: ExamIntro,
  action: IntroAction,
  fresh: boolean,
  onSeeResults: (id: string) => void = noop,
) {
  await render(
    <ExamIntroView
      intro={intro}
      action={action}
      fresh={fresh}
      onStart={noop}
      starting={false}
      onSeeResults={onSeeResults}
      onBack={noop}
    />,
  );
}

describe('the exam rule on solutions', () => {
  it('before the first of four attempts: the score now, solutions after the last or full marks', async () => {
    await show(SAMPLE_INTRO, 'start', false);
    expect(screen.queryByText(SOLUTIONS_NOW)).toBeNull();
    expect(screen.getByText(words.solutionsLater)).toBeTruthy();
  });

  it('before the last attempt: solutions after you submit', async () => {
    await show({ ...SAMPLE_INTRO, attemptsUsed: 3 }, 'start', false);
    expect(screen.getByText(SOLUTIONS_NOW)).toBeTruthy();
    expect(screen.queryByText(words.solutionsLater)).toBeNull();
    expect(words.solutionsLast).toBe(SOLUTIONS_NOW);
  });

  it('before any attempt of an exam that repeats no question: solutions after you submit', async () => {
    await show(SAMPLE_INTRO, 'start', true);
    expect(screen.getByText(SOLUTIONS_NOW)).toBeTruthy();
    expect(screen.queryByText(words.solutionsLater)).toBeNull();
  });

  it('counts the open attempt when it is resumed', async () => {
    expect(isLastAttempt({ ...SAMPLE_INTRO, attemptsUsed: 1, openAttempt: OPEN }, 'resume')).toBe(
      false,
    );
    expect(isLastAttempt({ ...SAMPLE_INTRO, attemptsUsed: 4, openAttempt: OPEN }, 'resume')).toBe(
      true,
    );
    await show({ ...SAMPLE_INTRO, attemptsUsed: 4, openAttempt: OPEN }, 'resume', false);
    expect(screen.getByText(words.solutionsLast)).toBeTruthy();
  });

  it('an exam of one attempt shows solutions after it', () => {
    expect(isLastAttempt({ ...SAMPLE_INTRO, maxAttempts: 1 }, 'start')).toBe(true);
  });
});

describe('the exam rule on new questions', () => {
  it('is shown for an exam the server lists', async () => {
    await show(SAMPLE_INTRO, 'start', true);
    expect(screen.getByText(NEW_QUESTIONS)).toBeTruthy();
  });

  it('is left out for any other exam', async () => {
    await show(SAMPLE_INTRO, 'start', false);
    expect(screen.getByText(words.rules[0]!)).toBeTruthy();
    expect(screen.queryByText(NEW_QUESTIONS)).toBeNull();
  });
});

describe('the grade of each attempt (docs/adr/0192)', () => {
  it('shows every attempt with its grade, and opens its results', async () => {
    const open = jest.fn();
    await show(sampleIntroAfter(3), 'start', true, open);
    for (const text of ['Attempt 1', 'Attempt 2', 'Attempt 3', '55%', '80%'])
      expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByText('1 attempt left')).toBeTruthy();
    await fireEvent.press(screen.getByText('Attempt 1'));
    expect(open).toHaveBeenCalledWith(sampleIntroAfter(3).grades[0]!.attemptId);
  });

  it('shows none before the first attempt', async () => {
    await show(SAMPLE_INTRO, 'start', true);
    expect(screen.queryByTestId('exam-grades')).toBeNull();
  });

  it('numbers them from the first, leaves the open one out and marks a late one', () => {
    const row = { deadline_at: null, started_at: '2026-12-01T10:00:00Z', score: 30, max_score: 40 };
    const intro = toExamIntro(
      { id: 'e', title: 'E', kind: 'exam', time_limit_s: 2700, max_attempts: 4 },
      [
        { ...row, id: 'c', status: 'in_progress', submitted_at: null, score: null },
        { ...row, id: 'b', status: 'expired', submitted_at: '2026-12-02T10:00:00Z' },
        { ...row, id: 'a', status: 'submitted', submitted_at: '2026-12-01T11:00:00Z' },
      ],
    );
    expect(intro.grades.map((g) => [g.attemptId, g.number, g.percent, g.late])).toEqual([
      ['a', 1, 75, false],
      ['b', 2, 75, true],
    ]);
  });
});
