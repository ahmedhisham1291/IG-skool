import { QueryClient } from '@tanstack/react-query';
import { resultsChanged } from '@/lib/resultsChanged';
import { progressKeys } from '../api/keys';

describe('progress after a submitted attempt', () => {
  it('makes the attempt history stale', async () => {
    const client = new QueryClient();
    client.setQueryData(progressKeys.history('kid one'), []);
    await resultsChanged(client);
    expect(client.getQueryState(progressKeys.history('kid one'))?.isInvalidated).toBe(true);
  });
});
