// The Files tab of a lesson is there only when the lesson has a file or a link (docs/adr/0197).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text, clearSlots, registerSlots, useSlotHasContent } from '@/ui';
import { fetchAttachments } from '../api/attachments';
import { LESSON, sampleAttachments } from '../model/samples';
import { attachmentSlots } from '../screens/slots';

jest.mock('../api/attachments', () => ({ fetchAttachments: jest.fn() }));

function Probe({ lessonId }: { lessonId: string }) {
  return <Text>{useSlotHasContent('lessonFiles', { lessonId }) ? 'tab' : 'no tab'}</Text>;
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.clearAllMocks();
  registerSlots(attachmentSlots);
});
afterEach(() => clearSlots());

it('is there with a file', async () => {
  jest.mocked(fetchAttachments).mockResolvedValue([sampleAttachments[0]!]);
  await render(<Probe lessonId={LESSON} />, { wrapper });
  expect(await screen.findByText('tab')).toBeTruthy();
  expect(fetchAttachments).toHaveBeenCalledWith({ lessonId: LESSON });
});

it('is not there without one, nor when the files cannot be read', async () => {
  jest.mocked(fetchAttachments).mockResolvedValue([]);
  const view = await render(<Probe lessonId={LESSON} />, { wrapper });
  await waitFor(() => expect(fetchAttachments).toHaveBeenCalled());
  expect(screen.getByText('no tab')).toBeTruthy();
  await view.unmount();
  jest.mocked(fetchAttachments).mockRejectedValue(new Error('offline'));
  await render(<Probe lessonId={LESSON} />, { wrapper });
  await waitFor(() => expect(fetchAttachments).toHaveBeenCalledTimes(2));
  expect(screen.getByText('no tab')).toBeTruthy();
});

it('asks the server nothing while files are switched off', async () => {
  await render(<Probe lessonId="" />, { wrapper });
  expect(screen.getByText('no tab')).toBeTruthy();
  expect(fetchAttachments).not.toHaveBeenCalled();
});

it('is not there when nothing fills the slot', async () => {
  clearSlots();
  await render(<Probe lessonId={LESSON} />, { wrapper });
  expect(screen.getByText('no tab')).toBeTruthy();
});
