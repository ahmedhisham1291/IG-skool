import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { shareAsync, isAvailableAsync } from 'expo-sharing';
import Svg from 'react-native-svg';
import { strings } from '@/strings';
import { sharePicture } from '../api/share';
import { CertificateSheet } from '../components/CertificateSheet';
import { latest, linesOf } from '../model/certificate';
import { certificateSample } from '../model/samples';

const mockWrite = jest.fn((_text: string, _options: object) => Promise.resolve());
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: class {
    uri: string;
    constructor(folder: string, name: string) {
      this.uri = `file:///${folder}/${name}`;
    }
    create() {}
    write(text: string, options: object) {
      return mockWrite(text, options);
    }
  },
}));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(() => Promise.resolve()),
}));

const words = strings.rewards.certificate;
const drawn = {
  toDataURL: (done: (png: string) => void) => done('cGljdHVyZQ=='),
} as unknown as Svg;

it('breaks a long title into lines and finds the last day', () => {
  expect(linesOf('Shapes and symmetry in two dimensions', 20)).toEqual([
    'Shapes and symmetry',
    'in two dimensions',
  ]);
  expect(linesOf('Trigonometry', 5)).toEqual(['Trigonometry']);
  expect(latest(['2026-01-02', null, '2026-03-01', '2026-02-01'])).toBe('2026-03-01');
  expect(latest([null])).toBeNull();
});

it('writes the picture and opens the share sheet of the phone', async () => {
  await sharePicture(drawn, words.title);
  expect(mockWrite).toHaveBeenCalledWith('cGljdHVyZQ==', { encoding: 'base64' });
  expect(shareAsync).toHaveBeenCalledWith(
    'file:///cache/certificate.png',
    expect.objectContaining({ mimeType: 'image/png' }),
  );
});

it('says so when the phone cannot share', async () => {
  jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
  await expect(sharePicture(drawn, words.title)).rejects.toMatchObject({ code: 'internal' });
});

it('lets a parent share and says when it did not work', async () => {
  jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: 0 } } });
  await render(
    <QueryClientProvider client={client}>
      <CertificateSheet data={certificateSample} onClose={jest.fn()} />
    </QueryClientProvider>,
  );
  expect(
    screen.getByLabelText(words.spoken(certificateSample.name, certificateSample.chapter)),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: words.share }));
  await waitFor(() => expect(screen.getByText(words.failed)).toBeTruthy());
});
