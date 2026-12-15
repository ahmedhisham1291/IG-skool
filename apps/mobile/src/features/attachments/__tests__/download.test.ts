// An attached file is read for the in-app viewer only: the request says that nothing may be
// stored, so no HTTP cache keeps a copy after the viewer closes (docs/adr/0084).
import { Platform } from 'react-native';
import { fetchFileBytes } from '../api/attachments';

const URL = 'https://x.co/storage/v1/object/sign/attachments/a.pdf?token=a signed link';
const fetchMock = jest.fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>();
const realFetch = globalThis.fetch;
const realOS = Platform.OS;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
  globalThis.fetch = fetchMock as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  Platform.OS = realOS;
});

describe('fetchFileBytes', () => {
  it('asks the phone not to store the file, and leaves the signed link as it is', async () => {
    Platform.OS = 'android';
    await expect(fetchFileBytes(URL)).resolves.toEqual(new Uint8Array([1, 2, 3]));
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(URL);
    expect(init?.cache).toBe('no-store');
    expect(new Headers(init?.headers).get('cache-control')).toBe('no-store');
  });

  it('in a browser, says it with the cache mode only, so no preflight is needed', async () => {
    Platform.OS = 'web';
    await fetchFileBytes(URL);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(URL);
    expect(init?.cache).toBe('no-store');
    expect(new Headers(init?.headers).has('cache-control')).toBe(false);
  });
});
