// What a kid finished in a lab is kept, and the lab goes on from there (docs/adr/0199).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { KidLabRow } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { useSessionStore } from '@/lib/session';
import { strings } from '@/strings';
import { Slot, clearSlots, registerSlots } from '@/ui';
import { fetchKidLabs, fetchQuizLab, saveLab } from '../api/labs';
import { useLabProgressStore } from '../hooks/useLabProgress';
import { withLabPolicy } from '../model/page';
import { labState } from '../model/state';
import { LabScreen } from '../screens/LabScreen';
import { labSlots } from '../screens/slots';

const SLUG = 'y8-1-3-square-cube-roots';
const LESSON = '00000000-0000-4000-8000-0000000000c1';
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ slug: 'y8-1-3-square-cube-roots' }),
  useRouter: () => ({ push: mockPush, back: jest.fn(), canGoBack: () => true }),
}));
jest.mock('../hooks/useLabBack', () => ({ useLabBack: jest.fn() }));
jest.mock('../api/labs', () => ({
  fetchKidLabs: jest.fn(),
  fetchQuizLab: jest.fn(),
  saveLab: jest.fn(),
}));

const words = strings.labs;
const row = (over: Partial<KidLabRow> = {}): KidLabRow => ({
  lesson_id: LESSON,
  lab_slug: SLUG,
  done: 2,
  total: 4,
  tasks: '0110',
  finished_at: null,
  ...over,
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const send = (done: number, tasks: string) =>
  act(() =>
    screen.getByTestId('webview').props.onMessage({
      nativeEvent: { data: JSON.stringify({ type: 'lab-progress', done, total: 4, tasks }) },
    }),
  );

beforeEach(() => {
  jest.clearAllMocks();
  registerSlots(labSlots);
  useSessionStore.getState().set({ userId: 'kid-1' });
  jest.mocked(fetchKidLabs).mockResolvedValue([row()]);
  jest.mocked(saveLab).mockResolvedValue(undefined);
});
afterEach(() => {
  clearSlots();
  useSessionStore.getState().set(null);
  useLabProgressStore.setState({ bySlug: {} });
});

it('opens with what was finished, and keeps each new question', async () => {
  await render(<LabScreen />, { wrapper });
  const web = await screen.findByTestId('webview');
  const page = web.props.source.html;
  expect(page).toContain('window.LAB_TASKS="0110"');
  // The first report only says what the page began with.
  await send(2, '0110');
  expect(saveLab).not.toHaveBeenCalled();
  await send(3, '1110');
  await waitFor(() =>
    expect(saveLab).toHaveBeenCalledWith(SLUG, { done: 3, total: 4, tasks: '1110' }),
  );
  // The open page is not loaded again by its own progress.
  expect(screen.getByTestId('webview').props.source.html).toBe(page);
});

it('opens from the first question when what was finished cannot be read', async () => {
  jest.mocked(fetchKidLabs).mockRejectedValue(new Error('offline'));
  await render(<LabScreen />, { wrapper });
  const web = await screen.findByTestId('webview');
  expect(web.props.source.html).not.toContain('LAB_TASKS="');
});

it('writes noughts and ones into a page, and nothing else', () => {
  expect(withLabPolicy('<p></p>', '01')).toContain('LAB_TASKS="01"');
  for (const bad of ['"</script><script>x', '', '012', null, undefined])
    expect(withLabPolicy('<p></p>', bad)).not.toContain('LAB_TASKS');
});

it('knows the best of what is kept and what was done since', () => {
  expect(labState(undefined, null)).toBeNull();
  expect(labState(undefined, { done: 0, total: 4 })).toBeNull();
  expect(labState(row(), null)).toEqual({ done: 2, total: 4, finished: false });
  expect(labState(row(), { done: 4, total: 4 })).toEqual({ done: 4, total: 4, finished: true });
  // After Reset, or with other questions since, a finished lab stays finished.
  const finished = row({ done: 4, finished_at: '2027-01-02T10:00:00Z' });
  expect(labState(finished, { done: 0, total: 4 })).toEqual({ done: 4, total: 4, finished: true });
  expect(labState(finished, { done: 1, total: 6 })).toEqual({ done: 1, total: 6, finished: true });
});

it('shows the way to the lab on the lesson and before the quiz, until it is finished', async () => {
  const view = await render(
    <>
      <Slot name="labCard" slug={SLUG} />
      <Slot name="labBeforeQuiz" slug={SLUG} />
    </>,
    { wrapper },
  );
  expect(await screen.findByText(words.card.goOn)).toBeTruthy();
  expect(screen.getByText(words.card.toFinish(words.progress(2, 4)))).toBeTruthy();
  await fireEvent.press(screen.getByTestId('lab-nudge-before'));
  expect(mockPush).toHaveBeenCalledWith(`/kid/lab/${SLUG}`);
  await view.unmount();
  jest
    .mocked(fetchKidLabs)
    .mockResolvedValue([row({ done: 4, finished_at: '2027-01-02T10:00:00Z' })]);
  await render(
    <>
      <Slot name="labCard" slug={SLUG} />
      <Slot name="labBeforeQuiz" slug={SLUG} />
    </>,
    { wrapper },
  );
  expect(await screen.findByText(words.card.finished)).toBeTruthy();
  expect(screen.queryByTestId('lab-nudge-before')).toBeNull();
});

it('finds the lab of a quiz after a weak try, and is silent without one', async () => {
  jest.mocked(fetchQuizLab).mockResolvedValue(SLUG);
  const view = await render(<Slot name="labAfterQuiz" assessmentId="a1" />, { wrapper });
  await fireEvent.press(await screen.findByTestId('lab-nudge-after'));
  expect(mockPush).toHaveBeenCalledWith(`/kid/lab/${SLUG}`);
  await view.unmount();
  jest.mocked(fetchQuizLab).mockResolvedValue(null);
  await render(<Slot name="labAfterQuiz" assessmentId="a2" />, { wrapper });
  await waitFor(() => expect(fetchQuizLab).toHaveBeenCalledWith('a2'));
  expect(screen.queryByTestId('lab-nudge-after')).toBeNull();
});

it('shows a parent which labs are finished', async () => {
  await render(
    <Slot
      name="kidLabs"
      kidId="kid-9"
      lessons={[
        { id: LESSON, title: 'Roots' },
        { id: 'other', title: 'Factors' },
      ]}
    />,
    { wrapper },
  );
  expect(await screen.findByText('Roots')).toBeTruthy();
  expect(fetchKidLabs).toHaveBeenCalledWith('kid-9');
  expect(screen.getByText(words.progress(2, 4))).toBeTruthy();
  expect(screen.getByText(words.notStarted)).toBeTruthy();
});
