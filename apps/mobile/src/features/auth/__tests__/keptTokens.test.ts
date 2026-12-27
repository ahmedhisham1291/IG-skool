// D-34: the server spends a code before it answers the tokens, and `setSession` makes a request of
// its own after that. When that one fails, the tokens are kept, so the code is not wasted.
import { confirmSignUp, signOut } from '../api/auth';
import { signInWithKidCode } from '../api/kidSignIn';
import { SAMPLE_EMAIL, SAMPLE_PASSPHRASE } from '../model/samples';

const mockOwn = { setSession: jest.fn(), signOut: jest.fn() };
const mockOnce = {
  setSession: jest.fn(),
  updateUser: jest.fn(),
  signOut: jest.fn(),
  getSession: jest.fn(),
};
const mockCall = jest.fn();
jest.mock('@/lib/functions', () => ({
  ...jest.requireActual('@/lib/functions'),
  callFunction: (...args: unknown[]) => mockCall(...args),
}));
jest.mock('@/lib/deviceId', () => ({ getDeviceId: async () => 'device-1234567890abcdef' }));
jest.mock('@/lib/supabase', () => ({
  supabase: {
    get auth() {
      return mockOwn;
    },
  },
  oneTimeClient: () => ({ auth: mockOnce }),
}));

const session = { access_token: 'first pass', refresh_token: 'second pass' };
const ok = { data: { session }, error: null };
const noSignal = { data: null, error: { name: 'AuthRetryableFetchError', status: 0 } };

beforeEach(async () => {
  jest.spyOn(Math, 'random').mockReturnValue(0);
  for (const auth of [mockOwn, mockOnce])
    for (const call of Object.values(auth)) call.mockReset().mockResolvedValue(ok);
  await signOut(); // Nothing kept by the test before.
  mockCall.mockReset().mockResolvedValue(session);
});
afterEach(() => jest.mocked(Math.random).mockRestore());

describe('the code of a kid', () => {
  it('is spent once when the request after it fails once', async () => {
    mockOwn.setSession.mockResolvedValueOnce(noSignal);
    await signInWithKidCode('48207153');
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOwn.setSession.mock.calls).toEqual([[session], [session]]);
  });

  it('still signs in at the next press after the signal was gone for longer', async () => {
    mockOwn.setSession.mockResolvedValue(noSignal);
    await expect(signInWithKidCode('48207153')).rejects.toMatchObject({ code: 'network' });
    expect(mockOwn.setSession).toHaveBeenCalledTimes(3);
    mockOwn.setSession.mockResolvedValue(ok);
    await signInWithKidCode('48207153');
    expect(mockCall).toHaveBeenCalledTimes(1);
    // Used: the same digits are a new question to the server.
    await signInWithKidCode('48207153');
    expect(mockCall).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['another code is typed', () => signInWithKidCode('11112222')],
    ['this phone signs out', () => signOut()],
  ])('keeps nothing once %s', async (_, leave) => {
    mockOwn.setSession.mockResolvedValue(noSignal);
    await signInWithKidCode('48207153').catch(() => undefined);
    await leave().catch(() => undefined);
    mockCall.mockClear();
    mockOwn.setSession.mockResolvedValue(ok);
    await signInWithKidCode('48207153');
    expect(mockCall).toHaveBeenCalledTimes(1);
  });
});

describe('the code of an email', () => {
  it('is spent once when the request after it fails, now or until the next press', async () => {
    mockOnce.setSession.mockResolvedValueOnce(noSignal);
    await confirmSignUp(SAMPLE_EMAIL, '111111', SAMPLE_PASSPHRASE);
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOnce.updateUser).toHaveBeenCalledWith({ password: SAMPLE_PASSPHRASE });

    mockOnce.setSession.mockResolvedValue(noSignal);
    const again = () => confirmSignUp(SAMPLE_EMAIL, '222222', SAMPLE_PASSPHRASE);
    await expect(again()).rejects.toMatchObject({ code: 'network' });
    mockOnce.setSession.mockResolvedValue(ok);
    await again();
    expect(mockCall).toHaveBeenCalledTimes(2);
    expect(mockOwn.setSession).toHaveBeenCalledTimes(2);
  });

  it('is not asked for again when a step after the password failed', async () => {
    mockOnce.signOut.mockResolvedValueOnce(noSignal);
    const press = () => confirmSignUp(SAMPLE_EMAIL, '333333', SAMPLE_PASSPHRASE);
    await expect(press()).rejects.toMatchObject({ code: 'network' });
    mockOnce.updateUser.mockResolvedValue({ data: null, error: { code: 'same_password' } });
    await press();
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });
});
