// D-25: the exam's rules say only what is true of the attempt about to start. Solutions come after
// the last attempt or full marks (get-attempt-review), and new questions only where the server
// lists the exam (fresh_question_assessments, docs/adr/0115).
import { render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { isLastAttempt, type IntroAction } from '../model/intro';
import type { ExamIntro } from '../model/types';
import { ExamIntroView } from '../screens/ExamIntroView';
import { SAMPLE_INTRO } from '../screens/samples';

const words = strings.assessments.exam;
const noop = () => undefined;
// The sentences as the kid reads them: before D-25 both were shown before every exam.
const SOLUTIONS_NOW = 'Solutions appear after you submit.';
const NEW_QUESTIONS = 'New questions each try.';
const OPEN = { id: '80000000-0000-4000-8000-0000000000a1', deadlineAt: null };

async function show(intro: ExamIntro, action: IntroAction, fresh: boolean) {
  await render(
    <ExamIntroView
      intro={intro}
      action={action}
      fresh={fresh}
      onStart={noop}
      starting={false}
      onSeeResults={noop}
      onBack={noop}
    />,
  );
}

describe('the exam rule on solutions', () => {
  it('before the first of two attempts: the score now, solutions after the last or full marks', async () => {
    await show(SAMPLE_INTRO, 'start', false);
    expect(screen.queryByText(SOLUTIONS_NOW)).toBeNull();
    expect(screen.getByText(words.solutionsLater)).toBeTruthy();
  });

  it('before the last attempt: solutions after you submit', async () => {
    await show({ ...SAMPLE_INTRO, attemptsUsed: 1 }, 'start', false);
    expect(screen.getByText(SOLUTIONS_NOW)).toBeTruthy();
    expect(screen.queryByText(words.solutionsLater)).toBeNull();
    expect(words.solutionsLast).toBe(SOLUTIONS_NOW);
  });

  it('counts the open attempt when it is resumed', async () => {
    expect(isLastAttempt({ ...SAMPLE_INTRO, attemptsUsed: 1, openAttempt: OPEN }, 'resume')).toBe(
      false,
    );
    expect(isLastAttempt({ ...SAMPLE_INTRO, attemptsUsed: 2, openAttempt: OPEN }, 'resume')).toBe(
      true,
    );
    await show({ ...SAMPLE_INTRO, attemptsUsed: 2, openAttempt: OPEN }, 'resume', false);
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
