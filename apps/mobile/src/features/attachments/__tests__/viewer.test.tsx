// Files open inside the app, under its screenshot block; only links leave it (docs/adr/0084).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { ReactNode } from 'react';
import * as api from '../api/attachments';
import { attachmentKeys } from '../api/keys';
import { LessonFiles } from '../screens/AttachmentsView';
import { LESSON, sampleAttachments } from '../model/samples';

jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-linking', () => ({ openURL: jest.fn(() => Promise.resolve(true)) }));
jest.mock('../api/attachments', () => ({
  fetchAttachments: jest.fn(),
  fetchOpenLink: jest.fn(),
  fetchFileBytes: jest.fn(),
}));

const mocked = jest.mocked(api);
const [pdf, link, image] = sampleAttachments as [
  (typeof sampleAttachments)[number],
  (typeof sampleAttachments)[number],
  (typeof sampleAttachments)[number],
];
const PDF = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);

let client: QueryClient;
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function openList() {
  await render(<LessonFiles lessonId={LESSON} />, { wrapper });
  await screen.findByTestId('attachments-list');
}

beforeEach(() => {
  jest.clearAllMocks();
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  mocked.fetchAttachments.mockResolvedValue(sampleAttachments);
  mocked.fetchOpenLink.mockResolvedValue('https://x.co/sign/a.pdf?token=t&download=a.pdf');
  mocked.fetchFileBytes.mockResolvedValue(PDF);
});

afterEach(() => client.clear());

describe('opening a file', () => {
  it('shows a PDF in the in-app viewer and never in the system browser sheet', async () => {
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${pdf.id}`));
    const page = await screen.findByTestId('pdf-view');
    expect(screen.getByTestId('file-viewer')).toBeTruthy();
    expect(mocked.fetchFileBytes).toHaveBeenCalledWith('https://x.co/sign/a.pdf?token=t');
    expect(page.props.source.html).toContain('id="file">JVBERi0xLjc=</script>');
    fireEvent(page, 'message', { nativeEvent: { data: '{"type":"shown","pages":2}' } });
    expect(await screen.findByText('2 pages')).toBeTruthy();
    expect(WebBrowser.openBrowserAsync).not.toHaveBeenCalled();
    expect(Linking.openURL).not.toHaveBeenCalled();
  });

  it('shows an image in the app’s own image view', async () => {
    mocked.fetchOpenLink.mockResolvedValue('https://x.co/sign/b.jpg?token=t');
    mocked.fetchFileBytes.mockResolvedValue(JPEG);
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${image.id}`));
    const picture = await screen.findByRole('image');
    expect(picture.props.source.uri).toMatch(/^data:image\/jpeg;base64,/);
    expect(WebBrowser.openBrowserAsync).not.toHaveBeenCalled();
  });

  it('says so, with a retry, when the file does not match its type', async () => {
    mocked.fetchFileBytes.mockResolvedValue(JPEG);
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${pdf.id}`));
    expect(await screen.findByText('This file did not open. Try again.')).toBeTruthy();
    expect(screen.queryByTestId('pdf-view')).toBeNull();
  });

  it('drops the file from memory when the viewer closes', async () => {
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${pdf.id}`));
    await screen.findByTestId('pdf-view');
    expect(client.getQueryData(attachmentKeys.file(pdf.id))).toBeDefined();
    fireEvent.press(screen.getByLabelText('Close the file'));
    await waitFor(() => expect(screen.queryByTestId('file-viewer')).toBeNull());
    await waitFor(() =>
      expect(
        client.getQueryCache().find({ queryKey: attachmentKeys.file(pdf.id) }),
      ).toBeUndefined(),
    );
  });
});

describe('opening a link', () => {
  it('still opens outside the app, after the https check', async () => {
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${link.id}`));
    await waitFor(() =>
      expect(Linking.openURL).toHaveBeenCalledWith('https://www.desmos.com/calculator'),
    );
    expect(screen.queryByTestId('file-viewer')).toBeNull();
    expect(mocked.fetchOpenLink).not.toHaveBeenCalled();
  });

  it('refuses a link that is not https', async () => {
    mocked.fetchAttachments.mockResolvedValue([{ ...link, url: 'javascript:alert(1)' }]);
    await openList();
    fireEvent.press(screen.getByTestId(`attachment-${link.id}`));
    await waitFor(() => expect(mocked.fetchOpenLink).not.toHaveBeenCalled());
    expect(Linking.openURL).not.toHaveBeenCalled();
  });
});
