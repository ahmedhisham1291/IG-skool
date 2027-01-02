import type { PlacementDrawn } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { assessmentSamples } from '@/features/assessments';
import { strings } from '@/strings';
import { drawPlacement, fetchPlacement, markPlacement } from '../api/placement';
import { PlacementRow } from '../components/PlacementRow';
import { placementState } from '../model/placement';
import { placementSample } from '../model/samples';
import { PlacementScreen } from '../screens/PlacementScreen';

const mockPush = jest.fn();
jest.mock('../api/placement', () => ({
  drawPlacement: jest.fn(),
  fetchPlacement: jest.fn(),
  markPlacement: jest.fn(),
}));
jest.mock('expo-router', () => ({
  router: { canGoBack: () => true, back: jest.fn() },
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));

const words = strings.placement;
const { SAMPLE_QUESTIONS, SAMPLE_MARKED } = assessmentSamples;
const drawn: PlacementDrawn = {
  total: 1,
  answered: 0,
  questions: [
    {
      ...SAMPLE_QUESTIONS[0]!,
      lesson_id: '00000000-0000-4000-8000-0000000000c1',
      lesson_title: 'Circles',
    },
  ],
};
const openChapter = jest.fn();

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));

it('reads what a test says', () => {
  expect(placementState([])).toEqual({ status: 'none' });
  const half = placementSample.map((r, i) => (i > 1 ? { ...r, is_correct: null } : r));
  expect(placementState(half)).toEqual({ status: 'open', answered: 2, total: 5 });
  expect(placementState(placementSample)).toMatchObject({
    status: 'done',
    begin: [placementSample[1], placementSample[4]],
  });
});

it('asks one question of each chapter without help, then shows where to begin', async () => {
  jest.mocked(fetchPlacement).mockResolvedValueOnce([]).mockResolvedValue(placementSample);
  jest.mocked(drawPlacement).mockResolvedValue(drawn);
  jest
    .mocked(markPlacement)
    .mockResolvedValue({ result: { ...SAMPLE_MARKED[0]!, is_correct: true } });
  await render(
    <PlacementScreen
      books={[
        { title: 'Level 8', chapters: 7 },
        { title: 'Level 9', chapters: 5 },
      ]}
      onOpenChapter={openChapter}
    />,
    {
      wrapper,
    },
  );
  expect(await screen.findByText(words.intro(7))).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Level 9' }));
  expect(screen.getByText(words.intro(5))).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Level 8' }));
  await press(words.begin);
  expect(drawPlacement).toHaveBeenCalledWith('Level 8');
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  expect(screen.queryByTestId('help-panel')).toBeNull();
  expect(screen.queryByTestId('practice-lesson')).toBeNull();
  await press(strings.assessments.quiz.check);
  await press(strings.practice.finish);
  expect(await screen.findByText(words.result(3, 5))).toBeTruthy();
  await press(words.start(2));
  expect(openChapter).toHaveBeenCalledWith(placementSample[1]!.section_id);
});

it('says when a book has no test yet', async () => {
  jest.mocked(fetchPlacement).mockResolvedValue([]);
  jest.mocked(drawPlacement).mockResolvedValue({ total: 0, answered: 0, questions: [] });
  await render(
    <PlacementScreen books={[{ title: 'Level 7', chapters: 5 }]} onOpenChapter={openChapter} />,
    {
      wrapper,
    },
  );
  await press(words.begin);
  expect(await screen.findByText(words.nothing)).toBeTruthy();
});

it('offers the test to a new kid until it is finished', async () => {
  jest.mocked(fetchPlacement).mockResolvedValue([]);
  const { unmount } = await render(<PlacementRow newOnly />, { wrapper });
  await fireEvent.press(await screen.findByTestId('placement-row'));
  expect(mockPush).toHaveBeenCalledWith('/kid/placement');
  await unmount();
  jest.mocked(fetchPlacement).mockResolvedValue(placementSample);
  await render(<PlacementRow />, { wrapper });
  expect(await screen.findByText(words.seeResult)).toBeTruthy();
});

it('says so when no book is ready for a test, and hides the line', async () => {
  jest.mocked(fetchPlacement).mockResolvedValue([]);
  const { unmount } = await render(<PlacementScreen books={[]} onOpenChapter={openChapter} />, {
    wrapper,
  });
  expect(await screen.findByText(words.none)).toBeTruthy();
  await unmount();
  await render(<PlacementRow available={false} />, { wrapper });
  expect(screen.queryByTestId('placement-row')).toBeNull();
});
