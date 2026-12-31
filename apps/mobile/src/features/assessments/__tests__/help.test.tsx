import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppError } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { askForHelp } from '../api/help';
import { useHelp } from '../hooks/useHelp';
import { useQuestionRound } from '../hooks/useQuestionRound';
import { QuizView } from '../screens/QuizScreen';
import { SAMPLE_MARKED, SAMPLE_QUESTIONS } from '../screens/samples';
import type { AttemptQuestion, MarkedAnswer } from '../model/types';

jest.mock('../api/help', () => ({ askForHelp: jest.fn() }));

const words = strings.assessments.help;
const mcq = SAMPLE_QUESTIONS[0]!;
const typed = SAMPLE_QUESTIONS[2]!;
const mutate = jest.fn();

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function Player({ question, result }: { question: AttemptQuestion; result?: MarkedAnswer }) {
  const mark = { mutate, reset: jest.fn(), isPending: false, error: null };
  const q = useQuestionRound([question], [], mark, () => ({ message: '' }) as never);
  const help = useHelp('attempt', question.question_id);
  return (
    <QuizView
      title="Quiz"
      question={question}
      number={1}
      total={1}
      answered={0}
      draft={q.draft}
      result={result}
      helpedNote={words.toMistakes}
      keyboard={q.keyboard}
      help={help}
      onGiveUp={q.giveUp}
      onSelect={q.onSelect}
      onChangeText={q.onChangeText}
      onKey={q.onKey}
      onKeyboard={q.setKeyboard}
      onCheck={q.check}
      checking={false}
      error={null}
      isLast
      onNext={jest.fn()}
      onFinish={jest.fn()}
      onClose={jest.fn()}
    />
  );
}
const button = (name: string) => screen.findByRole('button', { name });

beforeEach(() => jest.clearAllMocks());

it('goes from a hint to the method to the answer, which counts as wrong', async () => {
  jest
    .mocked(askForHelp)
    .mockResolvedValueOnce({ text_md: 'Find the common denominator.', removed: [], more: true })
    .mockResolvedValueOnce({ text_md: 'Then add: $9 + 8 = ?$', removed: [], more: false });
  await render(<Player question={typed} />, { wrapper });
  await fireEvent.press(await button(words.hint));
  await fireEvent.press(await button(words.method));
  expect(askForHelp).toHaveBeenNthCalledWith(1, 'attempt', typed.question_id, 1);
  expect(askForHelp).toHaveBeenNthCalledWith(2, 'attempt', typed.question_id, 2);
  await fireEvent.press(await button(words.answer));
  expect(mutate).toHaveBeenCalledWith(
    { questionId: typed.question_id, answer: { text: '' } },
    expect.anything(),
  );
});

it('crosses out wrong options, and takes back a choice that was one of them', async () => {
  jest.mocked(askForHelp).mockResolvedValue({ text_md: null, removed: ['a', 'd'], more: false });
  await render(<Player question={mcq} />, { wrapper });
  await fireEvent.press(screen.getByRole('radio', { name: strings.assessments.choice('A') }));
  await fireEvent.press(await button(words.hint));
  const gone = await screen.findByRole('radio', {
    name: words.crossedOut(strings.assessments.choice('A')),
  });
  expect(gone.props.accessibilityState).toMatchObject({ selected: false, disabled: true });
  expect(screen.getByText(words.removed(2))).toBeTruthy();
  // Nothing more to ask, and no way to give up on a choice of two.
  expect(screen.queryByTestId('help-button')).toBeNull();
  await fireEvent.press(await button(strings.assessments.quiz.check));
  expect(mutate).not.toHaveBeenCalled();
});

it('says that a right answer with a hint goes to Master My Mistakes, and only then', async () => {
  const right = { ...SAMPLE_MARKED[0]!, question_id: mcq.question_id, is_correct: true };
  jest.mocked(askForHelp).mockResolvedValue({ text_md: null, removed: ['a'], more: false });
  const { rerender } = await render(<Player question={mcq} result={right} />, { wrapper });
  expect(screen.queryByText(words.toMistakes)).toBeNull();
  await rerender(<Player question={mcq} />);
  await fireEvent.press(await button(words.hint));
  await screen.findByText(words.removed(1));
  await rerender(<Player question={mcq} result={{ ...right, is_correct: false }} />);
  expect(screen.queryByText(words.toMistakes)).toBeNull();
  await rerender(<Player question={mcq} result={right} />);
  expect(screen.getByText(words.toMistakes)).toBeTruthy();
});

it('says when there is no hint or it cannot be read', async () => {
  jest.mocked(askForHelp).mockRejectedValueOnce(new AppError('network'));
  jest.mocked(askForHelp).mockResolvedValueOnce({ text_md: null, removed: [], more: false });
  await render(<Player question={typed} />, { wrapper });
  await fireEvent.press(await button(words.hint));
  await waitFor(() => expect(askForHelp).toHaveBeenCalledTimes(1));
  await fireEvent.press(await button(words.hint));
  expect(await screen.findByText(words.none)).toBeTruthy();
});
