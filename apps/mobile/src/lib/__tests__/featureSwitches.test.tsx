// useFeature answers the default until the switches are read; useFeatureConfirmed answers on only
// after a successful read says so.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { useFeature, useFeatureConfirmed } from '../featureSwitches';
import { useSessionStore } from '../session';

const mockRead = jest.fn<Promise<{ data: unknown; error: unknown }>, []>();
jest.mock('../supabase', () => ({
  supabase: { from: () => ({ select: () => ({ like: () => mockRead() }) }) },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const useBoth = () => ({
  feature: useFeature('notifications'),
  confirmed: useFeatureConfirmed('notifications'),
});

beforeEach(() => {
  useSessionStore.setState({ session: { userId: 'a parent id' } });
});

describe('feature switches', () => {
  it('confirms a switch only after a successful read', async () => {
    let answer: (value: { data: unknown; error: unknown }) => void = () => undefined;
    mockRead.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result } = await renderHook(useBoth, { wrapper });
    expect(result.current).toEqual({ feature: true, confirmed: false });
    answer({ data: [{ key: 'feature.notifications', value: true }], error: null });
    await waitFor(() => expect(result.current).toEqual({ feature: true, confirmed: true }));
  });

  it('does not confirm a switch whose read failed, nor one that is off', async () => {
    mockRead.mockResolvedValue({ data: null, error: { code: 'XX000' } });
    const failed = await renderHook(useBoth, { wrapper });
    await waitFor(() => expect(failed.result.current).toEqual({ feature: true, confirmed: false }));
    mockRead.mockResolvedValue({
      data: [{ key: 'feature.notifications', value: false }],
      error: null,
    });
    const off = await renderHook(useBoth, { wrapper });
    await waitFor(() => expect(off.result.current).toEqual({ feature: false, confirmed: false }));
  });
});
