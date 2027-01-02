// A new install on an iPhone starts signed out: the keychain outlives the app, so the store
// removes what it keeps about a person when the install marker is positively absent
// (docs/adr/0095). Android removes its keystore with the app and is left as it is.
import { Platform } from 'react-native';
import { storeForPlatform, type InstallMarker } from '../firstRun';
import { keptKeys } from '../keptKeys';
import { chunkedStore, memoryRaw } from '../secureStorage';

jest.mock('../env', () => ({
  env: {
    supabase: { url: 'https://project.example', anonKey: 'sample publishable value' },
    turnstile: null,
    webUrl: null,
    gallery: false,
    sentry: null,
  },
}));

// The marker file. Like the native module, `exists` may answer false for a file it cannot read
// (`hidden`), and `create()` may return without creating anything (`creates: 'nothing'`).
const mockMarker = {
  state: false as boolean | 'unreadable' | 'hidden',
  creates: 'file' as 'file' | 'nothing' | 'throws',
  reads: 0,
};
jest.mock('expo-file-system', () => ({
  Paths: { document: 'documents' },
  File: class {
    get exists() {
      mockMarker.reads += 1;
      if (mockMarker.state === 'unreadable') throw new Error('unreadable');
      return mockMarker.state === true;
    }
    create() {
      if (mockMarker.creates === 'throws') throw new Error('not created');
      if (mockMarker.creates === 'file') mockMarker.state = true;
    }
  },
}));

const SESSION_KEY = 'sb-project-auth-token';
const KID = '7d0c8a52-3f1e-4a55-9b1e-0c2b5e6f7a81';
const OTHER_KID = '7d0c8a52-3f1e-4a55-9b1e-0c2b5e6f7a82';
const ATTEMPT = '70000000-0000-4000-8000-000000000001';
const DEVICE_KEY = 'igskool.device_id';
const session = JSON.stringify({
  access_token: 'sample access value',
  refresh_token: 'sample refresh value',
  user: { id: KID },
});

/** What an earlier install left in the keychain, written straight into it (one part each). */
const left: Record<string, string> = {
  [SESSION_KEY]: session,
  [`${SESSION_KEY}-code-verifier`]: 'sample verifier value',
  [keptKeys.examSubmitIndex]: JSON.stringify([ATTEMPT]),
  [keptKeys.examSubmit(ATTEMPT)]: '{"v":1}',
  // The kid who queued it, by the name phones hold (docs/adr/0054, addendum).
  ['exam-submit.owners']: JSON.stringify({ [ATTEMPT]: KID }),
  [keptKeys.examAnswersIndex]: JSON.stringify([
    { id: ATTEMPT, at: '2026-12-14T08:00:00.000Z', deadline: '2026-12-14T08:30:00.000Z' },
  ]),
  [keptKeys.examAnswers(ATTEMPT)]: '{"v":1}',
  [keptKeys.videoProgress(KID)]: '[]',
  [keptKeys.tours]: '{}',
  // The open books and chapters, by the names phones already hold: the signed-in kid's own
  // (found by the session), and a parent's page of a kid (found by the index).
  [`learn-open-${KID}`]: '["c:a"]',
  [`learn-open-parent-${OTHER_KID}`]: '["c:b"]',
  ['learn-open.index']: JSON.stringify([`parent-${OTHER_KID}`]),
  [DEVICE_KEY]: 'sample device value',
};

type SecureStoreMock = { setItemAsync(key: string, value: string): Promise<void> };

/** The app's secureStorage, loaded fresh over a keychain that holds what was left. */
async function appStorage() {
  let storage: typeof import('../secureStorage').secureStorage | undefined;
  await jest.isolateModulesAsync(async () => {
    const raw = jest.requireMock<SecureStoreMock>('expo-secure-store');
    for (const [key, value] of Object.entries(left)) {
      await raw.setItemAsync(`${key}.n`, '1');
      await raw.setItemAsync(`${key}.0`, value);
    }
    storage =
      jest.requireActual<typeof import('../secureStorage')>('../secureStorage').secureStorage;
  });
  if (!storage) throw new Error('not loaded');
  return storage;
}

describe('the first run of an install on an iPhone', () => {
  beforeEach(() => {
    mockMarker.state = false;
    mockMarker.creates = 'file';
    mockMarker.reads = 0;
  });

  /** The session and an exam entry are still there: nothing was removed. */
  async function expectNothingRemoved(storage: Awaited<ReturnType<typeof appStorage>>) {
    expect(await storage.getItem(SESSION_KEY)).toBe(session);
    expect(await storage.getItem(keptKeys.examAnswers(ATTEMPT))).toBe('{"v":1}');
  }

  it('runs on iOS in these tests', () => {
    expect(Platform.OS).toBe('ios');
  });

  it('gives no session and removes what an earlier install kept, except the device id', async () => {
    const storage = await appStorage();
    expect(await storage.getItem(SESSION_KEY)).toBeNull();
    for (const key of Object.keys(left).filter((k) => k !== DEVICE_KEY))
      expect(await storage.getItem(key)).toBeNull();
    expect(await storage.getItem(DEVICE_KEY)).toBe('sample device value');
    expect(mockMarker.state).toBe(true);
  });

  it('keeps the session when the marker is there', async () => {
    mockMarker.state = true;
    const storage = await appStorage();
    expect(await storage.getItem(SESSION_KEY)).toBe(session);
    expect(await storage.getItem(keptKeys.examAnswers(ATTEMPT))).toBe('{"v":1}');
  });

  it('keeps everything when the marker cannot be read, and writes no marker', async () => {
    mockMarker.state = 'unreadable';
    const storage = await appStorage();
    expect(await storage.getItem(SESSION_KEY)).toBe(session);
    expect(await storage.getItem(keptKeys.examSubmit(ATTEMPT))).toBe('{"v":1}');
    expect(mockMarker.state).toBe('unreadable');
  });

  it('removes nothing when writing the marker fails', async () => {
    mockMarker.creates = 'throws';
    await expectNothingRemoved(await appStorage());
  });

  it('removes nothing at any start while the marker is not kept, though writing it seemed to work', async () => {
    mockMarker.creates = 'nothing';
    for (let start = 0; start < 3; start += 1) await expectNothingRemoved(await appStorage());
  });

  it('removes nothing when the native check answers false for a marker it cannot read', async () => {
    mockMarker.state = 'hidden';
    mockMarker.creates = 'nothing';
    await expectNothingRemoved(await appStorage());
  });

  it('waits for the check before the first read, and checks once', async () => {
    const storage = await appStorage();
    const [first, second] = await Promise.all([
      storage.getItem(SESSION_KEY),
      storage.getItem(keptKeys.videoProgress(KID)),
    ]);
    expect([first, second]).toEqual([null, null]);
    await storage.setItem(SESSION_KEY, 'new session value');
    expect(await storage.getItem(SESSION_KEY)).toBe('new session value');
    // One check: the marker read once, then read back once after it was written.
    expect(mockMarker.reads).toBe(2);
  });
});

describe('on Android', () => {
  it('removes nothing, also without a marker', async () => {
    const inner = chunkedStore(memoryRaw());
    await inner.setItem(SESSION_KEY, session);
    const absent: InstallMarker = { present: async () => false, write: jest.fn() };
    const store = storeForPlatform('android', inner, absent, [SESSION_KEY]);
    expect(await store.getItem(SESSION_KEY)).toBe(session);
    expect(absent.write).not.toHaveBeenCalled();
  });
});
