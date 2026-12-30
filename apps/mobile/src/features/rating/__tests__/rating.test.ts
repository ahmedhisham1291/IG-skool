import type { AttemptSummary } from '@ig-skool/shared';
import { act, renderHook } from '@testing-library/react-native';
import { keepAskedAt, lastAskedAt, requestRating } from '../api/store';
import { useRatingAfter } from '../hooks/useRatingAfter';
import { isGoodResult, mayAsk, PAUSE_MS } from '../model/moment';

jest.mock('../api/store', () => ({
  keepAskedAt: jest.fn(),
  lastAskedAt: jest.fn(),
  requestRating: jest.fn(),
}));

const exam = { kind: 'exam', status: 'submitted', percent: 85 } as AttemptSummary;
const last = jest.mocked(lastAskedAt);

/** The parent opens this result and goes back. */
async function visit(attempt: AttemptSummary | undefined) {
  const { unmount } = await renderHook(() => useRatingAfter(attempt));
  expect(requestRating).not.toHaveBeenCalled();
  await unmount();
  await act(async () => undefined);
}

beforeEach(() => {
  jest.resetAllMocks();
  last.mockReturnValue(null);
});

it('counts a good exam only', () => {
  expect(isGoodResult(exam)).toBe(true);
  expect(isGoodResult({ ...exam, percent: 79.99 })).toBe(false);
  expect(isGoodResult({ ...exam, percent: null })).toBe(false);
  expect(isGoodResult({ ...exam, kind: 'quiz' })).toBe(false);
  expect(isGoodResult({ ...exam, status: 'expired' })).toBe(false);
});

it('waits a long time before it asks again', () => {
  expect(mayAsk(null, 0)).toBe(true);
  expect(mayAsk(1000, 1000 + PAUSE_MS - 1)).toBe(false);
  expect(mayAsk(1000, 1000 + PAUSE_MS)).toBe(true);
  expect(mayAsk(5000, 1000)).toBe(false);
});

it('asks once the parent leaves a good result', async () => {
  await visit(exam);
  expect(keepAskedAt).toHaveBeenCalledTimes(1);
  expect(requestRating).toHaveBeenCalledTimes(1);
});

it('asks nobody after another result, too soon, or when it cannot keep that it asked', async () => {
  await visit({ ...exam, percent: 40 });
  await visit(undefined);
  last.mockReturnValue(Date.now() - 1000);
  await visit(exam);
  last.mockReturnValue(null);
  jest.mocked(keepAskedAt).mockImplementation(() => {
    throw new Error('no room');
  });
  await visit(exam);
  expect(requestRating).not.toHaveBeenCalled();
});
