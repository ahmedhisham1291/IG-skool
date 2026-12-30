import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppError } from '@ig-skool/shared';
import * as Notifications from 'expo-notifications';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { planReminder } from '../api/device';
import { fetchReminder, saveReminder } from '../api/plan';
import { ReminderRow, reminderLine } from '../components/ReminderRow';
import { isStudyReminder, moved, timeLabel, withDay } from '../model/reminder';
import { ReminderHost } from '../screens/ReminderHost';

jest.mock('../api/plan', () => ({ fetchReminder: jest.fn(), saveReminder: jest.fn() }));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { WEEKLY: 'weekly' },
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
}));

const words = strings.reminder;
const plan = { days: [0, 2], minute: 18 * 60 + 30 };
const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const cancel = jest.mocked(Notifications.cancelScheduledNotificationAsync);
const planned = (...ids: string[]) =>
  jest
    .mocked(Notifications.getAllScheduledNotificationsAsync)
    .mockResolvedValue(ids.map((identifier) => ({ identifier })) as never);
const allow = (granted: boolean) =>
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue({ granted } as never);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.clearAllMocks();
  planned();
  allow(true);
  jest.mocked(fetchReminder).mockResolvedValue(plan);
});

it('reads as days and a time, inside the day', () => {
  expect(reminderLine(plan)).toBe('Sun, Tue at 6:30 pm');
  expect(reminderLine({ days: [0, 1, 2, 3, 4, 5, 6], minute: 720 })).toBe('Every day at 12:00 pm');
  expect(reminderLine({ days: [], minute: 720 })).toBe(words.off);
  expect(timeLabel(7 * 60)).toBe('7:00 am');
  expect([moved(420, -1), moved(1260, 1), moved(420, 1)]).toEqual([420, 1260, 450]);
  expect(withDay([4, 2], 0, true)).toEqual([0, 2, 4]);
  expect(isStudyReminder({ kind: 'study_reminder' })).toBe(true);
  expect(isStudyReminder({ kind: 'exam_result' })).toBe(false);
});

it('plans one weekly notification per day and replaces only its own', async () => {
  planned('study-reminder-5', 'someone-else');
  await planReminder(plan);
  expect(cancel.mock.calls).toEqual([['study-reminder-5']]);
  expect(schedule.mock.calls.map(([n]) => [n.identifier, n.trigger])).toEqual([
    ['study-reminder-0', expect.objectContaining({ weekday: 1, hour: 18, minute: 30 })],
    ['study-reminder-2', expect.objectContaining({ weekday: 3, hour: 18, minute: 30 })],
  ]);
});

it('plans nothing without the permission, and takes all away when it is off', async () => {
  allow(false);
  await planReminder(plan);
  expect(schedule).not.toHaveBeenCalled();
  planned('study-reminder-0');
  await planReminder(null);
  expect(cancel).toHaveBeenCalledWith('study-reminder-0');
});

it('follows the parent on the kid’s phone, and ends with the sign-out', async () => {
  const { unmount } = await render(<ReminderHost />, { wrapper });
  await waitFor(() => expect(schedule).toHaveBeenCalledTimes(2));
  planned('study-reminder-0', 'study-reminder-2');
  await unmount();
  await waitFor(() => expect(cancel).toHaveBeenCalledTimes(2));
  expect(schedule).toHaveBeenCalledTimes(2);
});

it('lets the parent change days and time, and keeps the sheet open on a failure', async () => {
  jest.mocked(saveReminder).mockRejectedValueOnce(new AppError('network')).mockResolvedValue();
  await render(<ReminderRow kidId="kid-2" name="Laila" />, { wrapper });
  await fireEvent.press(await screen.findByTestId('reminder-row'));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Thursday' }));
  await fireEvent.press(screen.getByRole('button', { name: words.later }));
  await fireEvent.press(screen.getByRole('button', { name: words.save }));
  expect(await screen.findByText(strings.errors.network)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: words.save }));
  expect(saveReminder).toHaveBeenLastCalledWith('kid-2', { days: [0, 2, 4], minute: 19 * 60 });
  expect(await screen.findByText('Sun, Tue, Thu at 7:00 pm')).toBeTruthy();
});
