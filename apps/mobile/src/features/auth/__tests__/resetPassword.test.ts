import { AppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { changePassword, confirmSignUp, resetPassword, sendEmailCode } from '../api/auth';
import { authMessage } from '../model/messages';
import { SAMPLE_EASY_PASSWORD, SAMPLE_EMAIL, SAMPLE_PASSPHRASE } from '../model/samples';

const mockOwn = { setSession: jest.fn(), updateUser: jest.fn(), signOut: jest.fn() };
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
jest.mock('@/lib/supabase', () => ({
  supabase: {
    get auth() {
      return mockOwn;
    },
  },
  oneTimeClient: () => ({ auth: mockOnce }),
}));

describe('resetPassword', () => {
  it('keeps the proven code while Auth refuses the password, then signs in here', async () => {
    mockCall.mockResolvedValue({ access_token: 'a', refresh_token: 'b' });
    mockOnce.setSession.mockResolvedValue({ data: {}, error: null });
    mockOnce.signOut.mockResolvedValue({ error: null });
    const session = { access_token: 'a', refresh_token: 'b' };
    mockOnce.getSession.mockResolvedValue({ data: { session }, error: null });
    mockOwn.setSession.mockResolvedValue({ data: {}, error: null });
    mockOnce.updateUser.mockResolvedValueOnce({
      data: null,
      error: { code: 'weak_password', status: 422, reasons: ['pwned'] },
    });
    const refused = await resetPassword(SAMPLE_EMAIL, '123456', SAMPLE_EASY_PASSWORD).catch(
      (e: unknown) => e,
    );
    expect(authMessage(refused).message).toBe(strings.errors.password_leaked);
    expect(mockOwn.setSession).not.toHaveBeenCalled();

    mockOnce.updateUser.mockResolvedValue({ data: {}, error: null });
    await resetPassword(SAMPLE_EMAIL, '123456', SAMPLE_PASSPHRASE);
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOnce.signOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);

    // The next reset proves its own code again.
    await resetPassword(SAMPLE_EMAIL, '654321', SAMPLE_PASSPHRASE);
    expect(mockCall).toHaveBeenCalledTimes(2);
  });
});

describe('the password that is in use already (D-38)', () => {
  const session = { access_token: 'a', refresh_token: 'b' };
  const same = { data: null, error: { code: 'same_password', status: 422 } };
  beforeEach(() => {
    jest.clearAllMocks();
    mockCall.mockResolvedValue(session);
    mockOnce.setSession.mockResolvedValue({ data: {}, error: null });
    mockOnce.signOut.mockResolvedValue({ error: null });
    mockOnce.getSession.mockResolvedValue({ data: { session }, error: null });
    mockOnce.updateUser.mockResolvedValue(same);
    mockOwn.setSession.mockResolvedValue({ data: {}, error: null });
  });

  it('signs in after a reset to it: the mailbox is proven and it is set', async () => {
    await resetPassword(SAMPLE_EMAIL, '777777', SAMPLE_PASSPHRASE);
    expect(mockOnce.signOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });

  it('goes on after a reset whose sign-out of the others failed, with the same code', async () => {
    mockOnce.updateUser.mockResolvedValueOnce({ data: {}, error: null });
    mockOnce.signOut.mockResolvedValueOnce({
      error: { name: 'AuthRetryableFetchError', status: 0 },
    });
    const press = () => resetPassword(SAMPLE_EMAIL, '888888', SAMPLE_PASSPHRASE);
    await expect(press()).rejects.toMatchObject({ code: 'network' });
    expect(mockOwn.setSession).not.toHaveBeenCalled();
    await press();
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });

  it('is refused in words of its own when a signed-in parent changes to it', async () => {
    mockOwn.updateUser.mockResolvedValue(same);
    const refused = await changePassword(SAMPLE_PASSPHRASE, SAMPLE_PASSPHRASE).catch(
      (e: unknown) => e,
    );
    expect(authMessage(refused)).toEqual({
      message: 'This is your password already. Choose a different one.',
      code: 'PW-103',
    });
  });
});

describe('confirmSignUp', () => {
  const session = { access_token: 'a', refresh_token: 'b' };
  beforeEach(() => {
    jest.clearAllMocks();
    mockCall.mockResolvedValue({ access_token: 'a', refresh_token: 'b' });
    mockOnce.setSession.mockResolvedValue({ data: {}, error: null });
    mockOnce.signOut.mockResolvedValue({ error: null });
    mockOnce.getSession.mockResolvedValue({ data: { session }, error: null });
    mockOnce.updateUser.mockResolvedValue({ data: {}, error: null });
    mockOwn.setSession.mockResolvedValue({ data: {}, error: null });
  });

  it('sets the password just typed before this phone is signed in', async () => {
    await confirmSignUp(SAMPLE_EMAIL, '111111', SAMPLE_PASSPHRASE);
    const typed = { action: 'check', purpose: 'sign_up', email: SAMPLE_EMAIL, code: '111111' };
    expect(mockCall.mock.calls[0]?.slice(0, 2)).toEqual(['email-code', typed]);
    expect(mockOnce.setSession).toHaveBeenCalledWith(session);
    expect(mockOnce.updateUser).toHaveBeenCalledWith({ password: SAMPLE_PASSPHRASE });
    expect(mockOnce.signOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });

  it('goes on when Auth says it is the password already', async () => {
    mockOnce.updateUser.mockResolvedValue({ data: null, error: { code: 'same_password' } });
    await confirmSignUp(SAMPLE_EMAIL, '222222', SAMPLE_PASSPHRASE);
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });

  it('signs nobody in when it was not set, and keeps the spent code for the next try', async () => {
    mockOnce.updateUser.mockResolvedValueOnce({ data: null, error: { status: 500 } });
    await expect(confirmSignUp(SAMPLE_EMAIL, '333333', SAMPLE_PASSPHRASE)).rejects.toBeTruthy();
    expect(mockOwn.setSession).not.toHaveBeenCalled();
    await confirmSignUp(SAMPLE_EMAIL, '333333', SAMPLE_PASSPHRASE);
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });
});

describe('locked codes', () => {
  it('says how many minutes are left, and signs nobody in', async () => {
    jest.clearAllMocks();
    mockCall.mockRejectedValue(new AppError('email_code_locked', undefined, { retryAfterS: 845 }));
    for (const call of [
      () => confirmSignUp(SAMPLE_EMAIL, '444444', SAMPLE_PASSPHRASE, 'a pass'),
      () => resetPassword(SAMPLE_EMAIL, '444444', SAMPLE_PASSPHRASE),
      () => sendEmailCode('reset', SAMPLE_EMAIL),
    ]) {
      const refused = await call().catch((e: unknown) => e);
      expect(authMessage(refused).message).toBe(strings.auth.emailCode.locked(15));
    }
    expect(mockCall.mock.calls[0]?.[1]).toMatchObject({ turnstile_token: 'a pass' });
    expect(mockOwn.setSession).not.toHaveBeenCalled();
  });
});
