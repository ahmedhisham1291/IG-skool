import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppError } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { Alert } from 'react-native';
import { strings } from '@/strings';
import { fetchSaved, setSaved } from '../api/saved';
import { SaveButton } from '../components/SaveButton';
import { sampleId, sampleOutline } from '../model/samples';
import { savedHits, withSaved } from '../model/saved';
import { SavedView } from '../screens/SavedScreen';

jest.mock('../api/saved', () => ({ fetchSaved: jest.fn(), setSaved: jest.fn() }));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));

const words = strings.learn.saved;
const fetch = jest.mocked(fetchSaved);
const write = jest.mocked(setSaved);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => jest.clearAllMocks());

it('keeps the order of the list and leaves out a lesson the kid no longer sees', () => {
  const hits = savedHits(sampleOutline(), [sampleId(103), 'gone', sampleId(101)]);
  expect(hits.map((h) => h.lesson.id)).toEqual([sampleId(103), sampleId(101)]);
  expect(savedHits(undefined, [sampleId(101)])).toEqual([]);
  expect(withSaved(['a', 'b'], 'b', true)).toEqual(['b', 'a']);
  expect(withSaved(['a', 'b'], 'a', false)).toEqual(['b']);
});

it('saves a lesson and takes it off again', async () => {
  fetch.mockResolvedValueOnce([]).mockResolvedValueOnce(['l1']).mockResolvedValue([]);
  write.mockResolvedValue();
  await render(<SaveButton lessonId="l1" />, { wrapper });
  await fireEvent.press(await screen.findByRole('button', { name: words.save }));
  expect(write).toHaveBeenLastCalledWith('kid-1', 'l1', true);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  await fireEvent.press(await screen.findByRole('button', { name: words.remove }));
  expect(write).toHaveBeenLastCalledWith('kid-1', 'l1', false);
  expect(await screen.findByRole('button', { name: words.save })).toBeTruthy();
});

it('puts the bookmark back and says so when the change did not arrive', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  fetch.mockResolvedValue([]);
  write.mockRejectedValue(new AppError('network'));
  await render(<SaveButton lessonId="l1" />, { wrapper });
  await fireEvent.press(await screen.findByRole('button', { name: words.save }));
  await waitFor(() => expect(alert).toHaveBeenCalledWith(words.failed));
  expect(await screen.findByRole('button', { name: words.save })).toBeTruthy();
});

it('shows no bookmark until the list is known', async () => {
  fetch.mockRejectedValue(new AppError('network'));
  await render(<SaveButton lessonId="l1" />, { wrapper });
  await act(async () => undefined);
  expect(screen.queryByTestId('save-lesson')).toBeNull();
});

it('lists the saved lessons and opens one', async () => {
  const onOpen = jest.fn();
  const props = { onRetry: jest.fn(), onOpen, onBack: jest.fn() };
  const data = savedHits(sampleOutline(), [sampleId(103)]);
  await render(<SavedView state={{ status: 'ready', data }} {...props} />);
  await fireEvent.press(screen.getByTestId(`hit-${sampleId(103)}`));
  expect(onOpen).toHaveBeenCalledWith(sampleId(103));
  await screen.unmount();
  await render(<SavedView state={{ status: 'ready', data: [] }} {...props} />);
  expect(screen.getByText(words.empty.title)).toBeTruthy();
});
