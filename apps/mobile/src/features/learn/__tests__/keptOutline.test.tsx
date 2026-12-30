// The app opens with the kid's last lesson list and replaces it with the fresh one (docs/adr/0153).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { useSessionStore } from '@/lib/session';
import { KEPT_OUTLINE_MAX_AGE_MS, readKeptOutline } from '../api/keptOutline';
import { useOutline, useOutlineAhead } from '../hooks/useLearn';
import { sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';

let mockFile: string | null = null;
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: class {
    get exists() {
      return mockFile !== null;
    }
    create() {
      mockFile = '';
    }
    writeSync(text: string) {
      mockFile = text;
    }
    textSync() {
      return mockFile;
    }
    delete() {
      mockFile = null;
    }
  },
}));
const mockRpc = jest.fn();
jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({ rpc: (...args: unknown[]) => mockRpc(...args) }),
}));
jest.mock('@/features/auth', () => ({
  useCurrentUserId: jest.requireActual('@/lib/session').useCurrentUserId,
}));

const answer = (lessons = sampleLessonRows) => ({
  subjects: sampleSubjectRows,
  sections: sampleSectionRows,
  lessons,
  placements: [],
  unit_tests: [],
  labs: [],
  covers: [],
  free_lessons: [],
  free_period: true,
});
const kidSignsIn = (userId = 'the kid') =>
  act(() => useSessionStore.getState().set({ userId, kid: true }));

/** A start of the app: a new query cache over whatever the phone kept. */
function start<T>(hook: () => T) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(hook, { wrapper });
}

beforeEach(async () => {
  mockFile = null;
  mockRpc.mockReset().mockResolvedValue({ data: answer(), error: null });
  await kidSignsIn();
});

async function keepOne() {
  const { result, unmount } = await start(() => useOutline());
  await waitFor(() => expect(result.current.data).toBeDefined());
  expect(mockFile).not.toBeNull();
  await unmount();
}

it('shows the kept list at once and then the fresh one', async () => {
  await keepOne();
  let arrive: (value: unknown) => void = () => undefined;
  mockRpc.mockReturnValue(new Promise((resolve) => (arrive = resolve)));
  const { result } = await start(() => useOutline());
  expect(result.current.data?.lessonCount).toBe(sampleLessonRows.length);
  expect(result.current.isFetching).toBe(true);
  await act(async () => arrive({ data: answer(sampleLessonRows.slice(0, 1)), error: null }));
  await waitFor(() => expect(result.current.data?.lessonCount).toBe(1));
});

it('keeps showing it while there is no connection', async () => {
  await keepOne();
  mockRpc.mockRejectedValue(new TypeError('Network request failed'));
  const { result } = await start(() => useOutline());
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.data?.lessonCount).toBe(sampleLessonRows.length);
});

it('is read for its own kid only, and not when old or damaged', async () => {
  await keepOne();
  expect(readKeptOutline('the kid')).not.toBeNull();
  expect(readKeptOutline('another kid')).toBeNull();
  const now = jest.spyOn(Date, 'now').mockReturnValue(Date.now() + KEPT_OUTLINE_MAX_AGE_MS + 1000);
  expect(readKeptOutline('the kid')).toBeNull();
  now.mockRestore();
  mockFile = '{"kid":"the kid","at":1';
  expect(readKeptOutline('the kid')).toBeNull();
});

it('is deleted at sign-out, and an empty answer never takes its place', async () => {
  await keepOne();
  const kept = mockFile;
  mockRpc.mockResolvedValue({ data: answer([]), error: null });
  const { result } = await start(() => useOutline());
  await waitFor(() => expect(result.current.data?.lessonCount).toBe(0));
  expect(mockFile).toBe(kept);
  await act(() => useSessionStore.getState().set(null));
  expect(mockFile).toBeNull();
});

it('keeps nothing of a kid a parent looks at', async () => {
  const { result } = await start(() => useOutline('a child'));
  await waitFor(() => expect(result.current.data).toBeDefined());
  expect(mockFile).toBeNull();
});

it("asks ahead for a kid's list only", async () => {
  await start(() => useOutlineAhead());
  expect(mockRpc).toHaveBeenCalledTimes(1);
  await act(() => useSessionStore.getState().set({ userId: 'a parent' }));
  expect(mockRpc).toHaveBeenCalledTimes(1);
});
