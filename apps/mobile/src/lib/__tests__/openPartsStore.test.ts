// The open books and chapters kept on the device (docs/adr/0112): a tap made before the kept
// state is read is merged with it, and every entry is named in the index that the first-run
// check of a new iPhone install reads (docs/adr/0095).
import { keptKeys } from '../keptKeys';
import { useOpenStore } from '../openPartsStore';

const mockKept = new Map<string, string>();
let mockHold: Promise<void> | null = null;
jest.mock('../secureStorage', () => ({
  secureStorage: {
    getItem: async (key: string) => {
      if (mockHold) await mockHold;
      return mockKept.get(key) ?? null;
    },
    setItem: async (key: string, value: string) => {
      mockKept.set(key, value);
    },
    removeItem: async (key: string) => {
      mockKept.delete(key);
    },
  },
}));

const KID = '7d0c8a52-3f1e-4a55-9b1e-0c2b5e6f7a81';
const A = 'c:a0000000-0000-4000-8000-000000000001';
const B = 'c:a0000000-0000-4000-8000-000000000002';

/** Lets the queued writes of the store finish. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  mockKept.clear();
  mockHold = null;
  useOpenStore.setState({ byKid: {}, ready: {}, early: {} });
});

describe('the open parts kept on the device', () => {
  it('keeps what was open when a part is tapped before the kept state is read', async () => {
    mockKept.set(keptKeys.openParts(KID), JSON.stringify([A]));
    let release: () => void = () => undefined;
    mockHold = new Promise<void>((resolve) => {
      release = () => resolve();
    });
    const loading = useOpenStore.getState().load(KID);
    useOpenStore.getState().toggle(KID, B);
    release();
    await loading;
    await settle();
    expect(useOpenStore.getState().byKid[KID]).toEqual({ [A]: true, [B]: true });
    expect(JSON.parse(mockKept.get(keptKeys.openParts(KID)) ?? '[]')).toEqual([A, B]);
  });

  it('names every owner it keeps in the index', async () => {
    await useOpenStore.getState().load(KID);
    await useOpenStore.getState().load(`parent-${KID}`);
    useOpenStore.getState().toggle(KID, A);
    useOpenStore.getState().toggle(`parent-${KID}`, B);
    await settle();
    expect(JSON.parse(mockKept.get(keptKeys.openPartsIndex) ?? '[]')).toEqual([
      KID,
      `parent-${KID}`,
    ]);
  });

  it('names an entry that an earlier version kept without an index once it is read', async () => {
    mockKept.set(keptKeys.openParts(KID), JSON.stringify([A]));
    await useOpenStore.getState().load(KID);
    await settle();
    expect(JSON.parse(mockKept.get(keptKeys.openPartsIndex) ?? '[]')).toEqual([KID]);
  });
});
