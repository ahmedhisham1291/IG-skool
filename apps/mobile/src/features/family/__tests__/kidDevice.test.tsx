// The child's device row keeps what it showed when a background refresh fails (D-5b).
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { fetchKidDevice, fetchKids } from '../api/kids';
import { familyKeys } from '../api/keys';
import { fetchAttempts, fetchLessons, fetchSections, fetchTimeSpent } from '../api/progress';
import { SAMPLE_KID_ID, sampleKids } from '../model/samples';
import { KidScreen } from '../screens/KidScreen';

jest.mock('../api/kids', () => ({
  fetchKids: jest.fn(),
  fetchKidDevice: jest.fn(),
  deleteKid: jest.fn(),
  signOutKidDevice: jest.fn(),
}));
jest.mock('../api/consent', () => ({ fetchKidConsent: jest.fn().mockResolvedValue(null) }));
jest.mock('../api/progress', () => ({
  ATTEMPTS_PAGE: 20,
  fetchSections: jest.fn(),
  fetchTimeSpent: jest.fn(),
  fetchLessons: jest.fn(),
  fetchAttempts: jest.fn(),
}));
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
  useFocusEffect: () => undefined,
}));

const words = strings.family.kid.device;

it('keeps the signed-in device when a refresh of it fails', async () => {
  jest.mocked(fetchKids).mockResolvedValue(sampleKids);
  jest.mocked(fetchSections).mockResolvedValue([]);
  jest.mocked(fetchLessons).mockResolvedValue([]);
  jest.mocked(fetchAttempts).mockResolvedValue([]);
  jest.mocked(fetchTimeSpent).mockResolvedValue({ video_s: 0, exam_s: 0, exams: 0 });
  jest
    .mocked(fetchKidDevice)
    .mockResolvedValueOnce(null)
    .mockRejectedValue(new AppError('network', 'offline'));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <KidScreen kidId={SAMPLE_KID_ID} />
    </QueryClientProvider>,
  );
  expect(await screen.findByText(words.none)).toBeTruthy();
  await act(async () => {
    await client.refetchQueries({ queryKey: familyKeys.device(SAMPLE_KID_ID) });
  });
  // Let the query's batched notification reach the screen.
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  expect(fetchKidDevice).toHaveBeenCalledTimes(2);
  expect(screen.queryByText(words.failed)).toBeNull();
  expect(screen.getByText(words.none)).toBeTruthy();
  client.clear();
});
