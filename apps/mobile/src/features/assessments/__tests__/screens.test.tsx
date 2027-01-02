import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import { strings } from '@/strings';
import { useKeypadStore } from '../hooks/useKeypadOpen';
import { EMPTY_EXAM } from '../model/exam';
import { ExamSubmitView } from '../screens/ExamScreen';
import { ExamView, type ExamViewProps } from '../screens/ExamView';
import { QuizView, type QuizViewProps } from '../screens/QuizScreen';
import { ResultsView } from '../screens/ResultsScreen';
import { SAMPLE_MARKED, SAMPLE_QUESTIONS, SAMPLE_SUMMARY } from '../screens/samples';

const words = strings.assessments;
const first = SAMPLE_QUESTIONS[0];
const keypadQuestion = SAMPLE_QUESTIONS[2];
if (!first || !keypadQuestion) throw new Error('samples');

function quiz(over: Partial<QuizViewProps> = {}): QuizViewProps {
  return {
    title: 'Quiz',
    question: first!,
    number: 1,
    total: 4,
    answered: 0,
    draft: undefined,
    result: undefined,
    keyboard: false,
    onSelect: jest.fn(),
    onChangeText: jest.fn(),
    onKey: jest.fn(),
    onKeyboard: jest.fn(),
    onCheck: jest.fn(),
    checking: false,
    error: null,
    isLast: false,
    onNext: jest.fn(),
    onFinish: jest.fn(),
    onClose: jest.fn(),
    ...over,
  };
}

// These pages are tested with the keypad up; keypadOpen.test.tsx has the way there.
beforeEach(() => useKeypadStore.setState({ open: true }));

describe('QuizView', () => {
  it('checks only once a choice is made', async () => {
    const props = quiz();
    await render(<QuizView {...props} />);
    expect(screen.getByRole('button', { name: words.quiz.check })).toBeDisabled();
    await fireEvent.press(screen.getByRole('radio', { name: words.choice('B') }));
    expect(props.onSelect).toHaveBeenCalledWith('b');
  });

  it('shows feedback and the solution, then moves on', async () => {
    const props = quiz({ result: SAMPLE_MARKED[0], answered: 1 });
    await render(<QuizView {...props} />);
    expect(screen.getByText(words.feedback.correct)).toBeTruthy();
    expect(screen.getByText(words.solution)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.quiz.next }));
    expect(props.onNext).toHaveBeenCalled();
  });

  it('ends with the results after the last answer', async () => {
    const props = quiz({ result: SAMPLE_MARKED[0], isLast: true });
    await render(<QuizView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.quiz.finish }));
    expect(props.onFinish).toHaveBeenCalled();
  });

  it('brings the answer into view with each key, and starts the next question at its top', async () => {
    const toEnd = jest.spyOn(ScrollView.prototype, 'scrollToEnd').mockImplementation(() => {});
    const to = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => {});
    const props = quiz({ question: keypadQuestion! });
    const { rerender } = await render(<QuizView {...props} />);
    expect(toEnd).not.toHaveBeenCalled();
    await rerender(<QuizView {...props} draft={{ text: '7' }} />);
    await rerender(<QuizView {...props} draft={{ text: '7', caret: 0 }} />);
    expect(toEnd).toHaveBeenCalledTimes(2);
    await rerender(<QuizView {...props} question={first} draft={undefined} />);
    expect(to).toHaveBeenCalledWith({ y: 0, animated: false });
    expect(toEnd).toHaveBeenCalledTimes(2);
  });

  it('answers numeric questions on the keypad', async () => {
    const props = quiz({ question: keypadQuestion! });
    await render(<QuizView {...props} />);
    await fireEvent.press(screen.getByTestId('key-7'));
    await fireEvent.press(screen.getByRole('button', { name: words.keypad.keys.fraction }));
    expect(props.onKey).toHaveBeenNthCalledWith(1, { kind: 'insert', text: '7' });
    expect(props.onKey).toHaveBeenNthCalledWith(2, { kind: 'fraction' });
    await fireEvent.press(screen.getByRole('button', { name: words.keypad.keyboard }));
    expect(props.onKeyboard).toHaveBeenCalledWith(true);
  });
});

function exam(over: Partial<ExamViewProps> = {}): ExamViewProps {
  return {
    title: 'Exam',
    questions: SAMPLE_QUESTIONS,
    state: EMPTY_EXAM,
    draft: undefined,
    leftMs: 600_000,
    totalMs: 1_200_000,
    keyboard: false,
    sheet: 'none',
    onSheet: jest.fn(),
    onKeyboard: jest.fn(),
    onSelect: jest.fn(),
    onChangeText: jest.fn(),
    onKey: jest.fn(),
    onToggleFlag: jest.fn(),
    onGo: jest.fn(),
    onNext: jest.fn(),
    onPrevious: jest.fn(),
    onSubmit: jest.fn(),
    onClose: jest.fn(),
    ...over,
  };
}

describe('ExamView', () => {
  it('shows the time left and moves forward', async () => {
    const props = exam();
    await render(<ExamView {...props} />);
    expect(screen.getByText('10:00', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: words.exam.previous })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: words.exam.next }));
    expect(props.onNext).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: words.exam.flag }));
    expect(props.onToggleFlag).toHaveBeenCalled();
  });

  it('asks to confirm from the last question', async () => {
    const props = exam({ state: { ...EMPTY_EXAM, index: 3 } });
    await render(<ExamView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.exam.reviewSubmit }));
    expect(props.onSheet).toHaveBeenCalledWith('confirm');
  });

  it('lists every question in the navigator and goes to one', async () => {
    const id = first!.question_id;
    const props = exam({
      sheet: 'navigator',
      state: { index: 0, answers: { [id]: { choice: 'a' } }, flagged: [id] },
    });
    await render(<ExamView {...props} />);
    expect(screen.getByLabelText(words.exam.navigatorItem(1, 'answered, flagged'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('nav-3'));
    expect(props.onGo).toHaveBeenCalledWith(2);
  });

  it('warns about unanswered questions before submitting', async () => {
    const props = exam({ sheet: 'confirm' });
    await render(<ExamView {...props} />);
    expect(screen.getByText(words.exam.confirmUnanswered(4))).toBeTruthy();
    await fireEvent.press(screen.getAllByRole('button', { name: words.exam.submit }).at(-1)!);
    expect(props.onSubmit).toHaveBeenCalled();
  });
});

describe('the results screen', () => {
  const show = (percent: number | null) =>
    render(
      <ResultsView
        title="Exam"
        summary={{ ...SAMPLE_SUMMARY, percent }}
        onReview={jest.fn()}
        onDone={jest.fn()}
        animate={false}
      />,
    );

  it('shows a grade as every other screen does: 20 of 30 reads 67%', async () => {
    await show((20 / 30) * 100);
    expect(screen.getByText('67%')).toBeTruthy();
  });

  it('shows a dash while there is no score', async () => {
    await show(null);
    expect(screen.getByText('–')).toBeTruthy();
  });
});

describe('a hand-in that did not arrive (D-41)', () => {
  const words = strings.assessments.exam;
  const view = { error: null, onRetry: jest.fn(), onBack: jest.fn() };

  it('has a way back beside Send answers, and none while it is sending', async () => {
    const shown = await render(<ExamSubmitView {...view} phase="submitting" refused={false} />);
    expect(screen.queryByRole('button', { name: strings.kit.back })).toBeNull();
    await shown.rerender(<ExamSubmitView {...view} phase="failed" refused={false} />);
    expect(screen.getByText(words.submittingBody)).toBeTruthy();
    expect(screen.getByRole('button', { name: words.retrySubmit })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.back }));
    expect(view.onBack).toHaveBeenCalled();
  });

  it('never says that refused answers are saved on the phone', async () => {
    const error = strings.errors.forbidden;
    await render(<ExamSubmitView {...view} phase="failed" refused error={error} />);
    expect(screen.getByText(words.refusedTitle)).toBeTruthy();
    expect(screen.queryByText(/are saved on this phone/)).toBeNull();
  });
});
