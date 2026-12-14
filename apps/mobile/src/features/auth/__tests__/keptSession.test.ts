// A session waiting for its renewal stays signed in at start; a refused one does not
// (docs/adr/0073).
import { getSession } from '../api/auth';

const mockGetSession = jest.fn();
const mockKept = jest.fn();
jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: () => mockGetSession() } },
  keptSessionUserId: () => mockKept(),
}));

const KID = 'a kid id';

describe('getSession at start', () => {
  beforeEach(() => {
    mockKept.mockReset();
    mockKept.mockResolvedValue(KID);
  });

  it('keeps the person whose expired token could not be renewed for a passing reason', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: null },
      error: { name: 'AuthRetryableFetchError', status: 0, message: 'offline' },
    });
    await expect(getSession()).resolves.toEqual({ userId: KID });
  });

  it('answers signed out when nothing is kept', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: null },
      error: { name: 'AuthRetryableFetchError', status: 0, message: 'offline' },
    });
    mockKept.mockResolvedValue(null);
    await expect(getSession()).rejects.toMatchObject({ code: 'network' });
  });

  it('does not keep a session that Auth refused', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: null },
      error: { name: 'AuthApiError', status: 400, code: 'refresh_token_not_found' },
    });
    await expect(getSession()).rejects.toBeDefined();
    expect(mockKept).not.toHaveBeenCalled();
  });

  it('reads a live session as before', async () => {
    mockGetSession.mockResolvedValue({ data: { session: { user: { id: KID } } }, error: null });
    await expect(getSession()).resolves.toEqual({ userId: KID });
  });
});
