// D-25 (docs/adr/0115): the quiz panel says "New questions each try" only for a quiz the server
// lists in fresh_question_assessments(): never while the list loads, after it failed, or for a
// quiz it leaves out, and never as an error.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { useFreshQuestions } from '@/features/assessments';
import { strings } from '@/strings';
import { QuizPanel } from '../components/LessonPanels';
import { sampleLesson } from '../model/samples';
import { LessonView, type LessonViewProps } from '../screens/LessonScreen';

const words = strings.learn.quiz;
const quiz = sampleLesson.quiz!;
const OTHER = '50000000-0000-4000-8000-000000000999';

type Answer = { data: { assessment_id: string }[] | null; error: { code: string } | null };
let mockAnswer: Promise<Answer> = Promise.resolve({ data: [], error: null });
const mockRpc = jest.fn();

/** A counted list that takes `.order()` and `.range()`, as readWholeList pages it. */
function mockList(answer: Promise<Answer>): object {
  const counted = answer.then((a) => ({ ...a, count: a.data?.length ?? null }));
  const list: object = Object.assign(counted, { order: () => list, range: () => list });
  return list;
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    rpc: (name: string) => {
      mockRpc(name);
      return mockList(mockAnswer);
    },
  }),
}));

/** The quiz tab as LessonScreen wires it: the shared list decides the sentence. */
function QuizTab() {
  const fresh = useFreshQuestions(quiz.id);
  return <QuizPanel quiz={quiz} stats={null} fresh={fresh} onStart={() => undefined} />;
}

async function showQuizTab() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <QuizTab />
    </QueryClientProvider>,
  );
}

beforeEach(() => mockRpc.mockReset());

describe('the quiz panel and the list of quizzes with new questions each try', () => {
  it('says nothing about new questions while the list loads', async () => {
    mockAnswer = new Promise<Answer>(() => undefined);
    await showQuizTab();
    expect(screen.getByRole('button', { name: words.start })).toBeTruthy();
    expect(screen.queryByText(words.fresh)).toBeNull();
    expect(mockRpc).toHaveBeenCalledWith('fresh_question_assessments');
  });

  it('says it for a quiz in the list', async () => {
    mockAnswer = Promise.resolve({ data: [{ assessment_id: quiz.id }], error: null });
    await showQuizTab();
    await waitFor(() => expect(screen.getByText(words.fresh)).toBeTruthy());
  });

  it('leaves it out for a quiz not in the list', async () => {
    mockAnswer = Promise.resolve({ data: [{ assessment_id: OTHER }], error: null });
    await showQuizTab();
    await waitFor(() => expect(mockRpc).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole('button', { name: words.start })).toBeTruthy());
    expect(screen.queryByText(words.fresh)).toBeNull();
  });

  it('leaves it out, with no error, when the list fails', async () => {
    mockAnswer = Promise.resolve({ data: null, error: { code: '42501' } });
    await showQuizTab();
    await waitFor(() => expect(mockRpc).toHaveBeenCalled());
    expect(screen.queryByText(words.fresh)).toBeNull();
    expect(screen.getByRole('button', { name: words.start })).toBeTruthy();
  });
});

describe('the lesson page passes the fact to its quiz tab', () => {
  function props(freshQuiz: boolean): LessonViewProps {
    return {
      state: { status: 'ready', data: sampleLesson },
      stats: null,
      video: <Text>video</Text>,
      tab: 'quiz',
      onTab: jest.fn(),
      onBack: jest.fn(),
      onRetry: jest.fn(),
      onStartQuiz: jest.fn(),
      freshQuiz,
      onOpenLesson: jest.fn(),
    };
  }

  it('shows the sentence for a quiz that draws new questions', async () => {
    await render(<LessonView {...props(true)} />);
    expect(screen.getByText(words.fresh)).toBeTruthy();
  });

  it('leaves it out otherwise', async () => {
    await render(<LessonView {...props(false)} />);
    expect(screen.getByRole('button', { name: words.start })).toBeTruthy();
    expect(screen.queryByText(words.fresh)).toBeNull();
  });
});
