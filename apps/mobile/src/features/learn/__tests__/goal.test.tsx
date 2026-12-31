import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppError } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { fetchWeeklyGoal, saveWeeklyGoal } from '../api/plan';
import { GoalCell } from '../components/GoalCell';
import { finishedAt, goalState, weekStart } from '../model/goal';
import { sampleOutline } from '../model/samples';
import { GoalScreen } from '../screens/GoalScreen';

jest.mock('../api/plan', () => ({ fetchWeeklyGoal: jest.fn(), saveWeeklyGoal: jest.fn() }));
jest.mock('../api/outline', () => ({
  fetchOutline: () => Promise.resolve(jest.requireActual('../model/samples').sampleOutline()),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));
jest.mock('expo-router', () => ({ useRouter: () => ({ canGoBack: () => false }) }));

const words = strings.learn.goal;
// Wednesday 30 December 2026; its week began on Sunday 27 December.
const now = new Date(2026, 11, 30, 18, 0);
const day = (d: number, h = 12) => new Date(2026, 11, d, h);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('the week', () => {
  it('begins on Sunday at midnight, across a new year too', () => {
    expect(weekStart(now)).toEqual(new Date(2026, 11, 27));
    expect(weekStart(new Date(2027, 0, 1))).toEqual(new Date(2026, 11, 27));
    expect(weekStart(now, 1)).toEqual(new Date(2026, 11, 20));
  });

  it('counts the lessons finished in it', () => {
    const finished = [day(26, 23), day(27, 0), day(30)];
    expect(goalState(finished, 3, now)).toMatchObject({ done: 2, reached: false, streak: 0 });
  });

  it('keeps the weeks in a row while this one is open, and adds it once it is reached', () => {
    const before = [day(20), day(21), day(14), day(15)];
    expect(goalState(before, 2, now).streak).toBe(2);
    expect(goalState([...before, day(28), day(29)], 2, now)).toMatchObject({
      reached: true,
      streak: 3,
    });
    // A week that missed the goal ends the row before it.
    expect(goalState([day(20), day(14), day(15)], 2, now).streak).toBe(0);
  });

  it('counts a lesson placed in two chapters once, and no recap', () => {
    const outline = sampleOutline();
    const once = finishedAt(outline).length;
    expect(once).toBeGreaterThan(0);
    expect(finishedAt({ ...outline, books: [...outline.books, ...outline.books] })).toHaveLength(
      once,
    );
  });
});

it('says what is done, and the row from the second week on', async () => {
  const state = { goal: 3, done: 1, reached: false, streak: 1 };
  await render(<GoalCell state={state} onOpen={jest.fn()} />);
  expect(screen.getByText(words.count(1, 3))).toBeTruthy();
  expect(screen.getByLabelText(`${words.title}. ${words.done(1, 3)}`)).toBeTruthy();
  await screen.rerender(<GoalCell state={{ ...state, streak: 2 }} onOpen={jest.fn()} />);
  expect(screen.getByLabelText(new RegExp(words.streak(2)))).toBeTruthy();
});

it('changes the goal at once, and puts it back when it was not saved', async () => {
  jest.mocked(fetchWeeklyGoal).mockResolvedValue(3);
  jest.mocked(saveWeeklyGoal).mockRejectedValue(new AppError('network'));
  await render(<GoalScreen />, { wrapper });
  await fireEvent.press(await screen.findByRole('tab', { name: '5' }));
  expect(jest.mocked(saveWeeklyGoal).mock.calls[0]?.[0]).toBe(5);
  expect(await screen.findByText(strings.errors.network)).toBeTruthy();
  await waitFor(() => expect(screen.getByRole('tab', { name: '3' })).toBeSelected());
});
