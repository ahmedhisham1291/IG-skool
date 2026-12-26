import { strings } from '@/strings';
import { resetPassword } from '../api/auth';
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
