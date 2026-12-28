// An exam session mounted again for the same attempt restores the answers saved last, never the
// snapshot read when the attempt opened (review of 14 December, D-5b).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render } from '@testing-library/react-native';
import { useEffect, type ReactNode } from 'react';
import { forgetSavedExam, loadSavedExam } from '../api/savedExam';
import { useSavedExam, type StartedAttempt } from '../hooks/useAttempts';
import { useExamPlayer } from '../hooks/useExamPlayer';
import { deviceTime, syncClock } from '../model/clock';
import type { SavedExam } from '../model/exam';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useIsFocused: () => true,
}));

function started(): StartedAttempt {
  const now = new Date().toISOString();
  return {
    attempt: {
      id: SAMPLE_IDS.attempt,
      assessment_id: SAMPLE_IDS.assessment,
      kind: 'exam',
      title: 'Exam',
      status: 'in_progress',
      started_at: now,
      deadline_at: new Date(Date.now() + 600_000).toISOString(),
      submitted_at: null,
      score: null,
      max_score: 6,
      percent: null,
    },
    resumed: false,
    server_now: now,
    attempt_number: 1,
    max_attempts: 2,
    questions: SAMPLE_QUESTIONS,
    answered: [],
    clock: syncClock(now, deviceTime()),
  };
}

type Player = ReturnType<typeof useExamPlayer>;
let player: Player | null = null;
/** The player as the last render left it. */
const latest = (): Player | null => player;

function Session({ data, saved }: { data: StartedAttempt; saved: SavedExam | null }) {
  const current = useExamPlayer(data, saved);
  useEffect(() => {
    player = current;
  });
  return null;
}

/** ExamScreen's part: the saved answers read once, then the session while `show` is on. */
function Host({ data, show }: { data: StartedAttempt; show: boolean }) {
  const saved = useSavedExam(data.attempt.id);
  if (!show || !saved.isSuccess) return null;
  return <Session key={data.attempt.id} data={data} saved={saved.data} />;
}

async function settle() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

afterEach(async () => {
  player = null;
  await forgetSavedExam(SAMPLE_IDS.attempt);
});

it('restores the latest answers when the session mounts again for the same attempt', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrap = (children: ReactNode) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const data = started();
  const view = await render(wrap(<Host data={data} show />));
  await settle();
  expect(player).not.toBeNull();
  await act(async () => player?.onSelect('b'));
  await settle();
  const first = SAMPLE_QUESTIONS[0]!.question_id;
  expect((await loadSavedExam(SAMPLE_IDS.attempt))?.answers[first]).toEqual({ choice: 'b' });

  await view.rerender(wrap(<Host data={data} show={false} />));
  player = null;
  await view.rerender(wrap(<Host data={data} show />));
  await settle();
  expect(latest()?.state.answers[first]).toEqual({ choice: 'b' });
  expect((await loadSavedExam(SAMPLE_IDS.attempt))?.answers[first]).toEqual({ choice: 'b' });
  client.clear();
});
