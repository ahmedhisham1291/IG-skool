import { strings } from '@/strings';
import { confirmSignUp, resetPassword } from '../api/auth';
import { authMessage } from '../model/messages';
import { SAMPLE_EASY_PASSWORD, SAMPLE_EMAIL, SAMPLE_PASSPHRASE } from '../model/samples';

const mockOwn = { setSession: jest.fn() };
const mockOnce = {
  verifyOtp: jest.fn(),
  updateUser: jest.fn(),
  signOut: jest.fn(),
  getSession: jest.fn(),
};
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
    mockOnce.verifyOtp.mockResolvedValue({ data: {}, error: null });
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
    expect(authMessage(refused)).toBe(strings.errors.password_leaked);
    expect(mockOwn.setSession).not.toHaveBeenCalled();

    mockOnce.updateUser.mockResolvedValue({ data: {}, error: null });
    await resetPassword(SAMPLE_EMAIL, '123456', SAMPLE_PASSPHRASE);
    expect(mockOnce.verifyOtp).toHaveBeenCalledTimes(1);
    expect(mockOnce.signOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);

    // The next reset proves its own code again.
    await resetPassword(SAMPLE_EMAIL, '654321', SAMPLE_PASSPHRASE);
    expect(mockOnce.verifyOtp).toHaveBeenCalledTimes(2);
  });
});

describe('confirmSignUp', () => {
  const session = { access_token: 'a', refresh_token: 'b' };
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnce.verifyOtp.mockResolvedValue({ data: {}, error: null });
    mockOnce.signOut.mockResolvedValue({ error: null });
    mockOnce.getSession.mockResolvedValue({ data: { session }, error: null });
    mockOnce.updateUser.mockResolvedValue({ data: {}, error: null });
    mockOwn.setSession.mockResolvedValue({ data: {}, error: null });
  });

  it('sets the password just typed before this phone is signed in', async () => {
    await confirmSignUp(SAMPLE_EMAIL, '111111', SAMPLE_PASSPHRASE);
    expect(mockOnce.verifyOtp).toHaveBeenCalledWith({
      email: SAMPLE_EMAIL,
      token: '111111',
      type: 'email',
    });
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
    expect(mockOnce.verifyOtp).toHaveBeenCalledTimes(1);
    expect(mockOwn.setSession).toHaveBeenCalledWith(session);
  });
});
