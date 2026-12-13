import { QueryClient } from '@tanstack/react-query';
import { resultsChanged } from '@/lib/resultsChanged';
import { learnKeys } from '../api/keys';

describe('learn after a submitted attempt', () => {
  it('makes the outline and lesson pages stale, so completion and grades show', async () => {
    const client = new QueryClient();
    client.setQueryData(learnKeys.outline('kid one'), { done: false });
    client.setQueryData(learnKeys.lesson('kid one', 'lesson one'), { done: false });
    client.setQueryData(['other'], 1);
    client.setQueryData(learnKeys.playback('kid one', 'lesson one'), { token: 'x' });
    await resultsChanged(client);
    expect(client.getQueryState(learnKeys.outline('kid one'))?.isInvalidated).toBe(true);
    expect(client.getQueryState(learnKeys.lesson('kid one', 'lesson one'))?.isInvalidated).toBe(
      true,
    );
    expect(client.getQueryState(['other'])?.isInvalidated).toBe(false);
    expect(client.getQueryState(learnKeys.playback('kid one', 'lesson one'))?.isInvalidated).toBe(
      false,
    );
  });
});
