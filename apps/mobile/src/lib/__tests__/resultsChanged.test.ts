import { QueryClient } from '@tanstack/react-query';
import { onResultsChanged, resultsChanged } from '../resultsChanged';

describe('results changed', () => {
  it('runs every listener, and a failing one does not stop the others', async () => {
    const client = new QueryClient();
    const seen: string[] = [];
    const stops = [
      onResultsChanged(() => Promise.reject(new Error('offline'))),
      onResultsChanged(async () => {
        seen.push('b');
      }),
    ];
    await resultsChanged(client);
    expect(seen).toEqual(['b']);
    stops.forEach((stop) => stop());
  });
});
