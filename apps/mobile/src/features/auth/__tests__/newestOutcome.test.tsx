// D-35: a screen that sends codes and checks them shows the outcome of what was pressed last. The
// notice of a locked code stayed after a new code was sent, and hid that a new one was refused.
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { strings } from '@/strings';
import { confirmSignUp, resetPassword, sendEmailCode } from '../api/auth';
import { confirmEmailChange, startEmailChange } from '../api/recovery';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { SAMPLE_EMAIL, SAMPLE_PASSPHRASE } from '../model/samples';
import { ChangeEmailScreen } from '../screens/ChangeEmailScreen';
import { EmailCodeScreen } from '../screens/EmailCodeScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';

jest.mock('../api/auth', () => ({
  confirmSignUp: jest.fn(),
  sendEmailCode: jest.fn(),
  resetPassword: jest.fn(),
}));
jest.mock('../api/recovery', () => ({
  fetchWhatsappOffered: async () => false,
  startEmailChange: jest.fn(),
  confirmEmailChange: jest.fn(),
}));
jest.mock('expo-router', () => ({
  Redirect: () => null,
  useRouter: () => ({ canGoBack: () => true, back: jest.fn(), replace: jest.fn() }),
}));

const words = strings.auth;
const LOCKED = words.emailCode.locked(15);
const TOO_MANY = strings.errors.rate_limited;
const WRONG = strings.errors.code_invalid;
const locked = new AppError('email_code_locked', undefined, { retryAfterS: 900 });

const client = new QueryClient();
const wait = (ms = 10) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
const press = async (label: string) => {
  await fireEvent.press(screen.getByRole('button', { name: label }));
  await wait();
};
/** Past the wait between two codes, then "Send a new code". */
const askAgain = async () => {
  await wait(120_000);
  await press(words.emailCode.resend);
};
const type = async (label: string, value: string) => {
  await fireEvent.changeText(screen.getByLabelText(label), value);
  await wait();
};
async function open(ui: ReactElement) {
  await render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  await wait();
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  client.clear();
  jest.useRealTimers();
});

it('the sign-up code: a new code ends the notice of the lock, and a refused one is told', async () => {
  useAuthFlowStore.setState({
    pendingSignUp: { email: SAMPLE_EMAIL, password: SAMPLE_PASSPHRASE },
  });
  jest.mocked(confirmSignUp).mockRejectedValue(locked);
  jest
    .mocked(sendEmailCode)
    .mockResolvedValueOnce()
    .mockRejectedValue(new AppError('rate_limited'));
  await open(<EmailCodeScreen />);
  await type(words.emailCode.code, '111111');
  expect(screen.getByText(LOCKED)).toBeTruthy();
  await askAgain();
  expect(sendEmailCode).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(LOCKED)).toBeNull();
  await askAgain();
  expect(screen.getByText(TOO_MANY)).toBeTruthy();
});

it('the reset code: a refused new code does not hide what is wrong with the code typed', async () => {
  jest.mocked(sendEmailCode).mockReset();
  jest
    .mocked(sendEmailCode)
    .mockResolvedValueOnce()
    .mockRejectedValue(new AppError('rate_limited'));
  jest.mocked(resetPassword).mockRejectedValue(new AppError('code_invalid'));
  await open(<ResetPasswordScreen />);
  await type(words.reset.email, SAMPLE_EMAIL);
  await press(words.reset.send);
  await askAgain();
  expect(screen.getByText(TOO_MANY)).toBeTruthy();
  await type(words.reset.code, '222222');
  await type(words.reset.password, SAMPLE_PASSPHRASE);
  await type(strings.password.repeat, SAMPLE_PASSPHRASE);
  await press(words.reset.submit);
  expect(screen.getByText(WRONG)).toBeTruthy();
  expect(screen.queryByText(TOO_MANY)).toBeNull();
});

it('a new email: the same, both ways', async () => {
  const mine = strings.security.email;
  jest.mocked(startEmailChange).mockResolvedValueOnce().mockRejectedValue(new AppError('conflict'));
  jest.mocked(confirmEmailChange).mockRejectedValue(new AppError('code_invalid'));
  await open(<ChangeEmailScreen />);
  await type(mine.next, SAMPLE_EMAIL);
  await press(mine.send);
  await askAgain();
  expect(screen.getByText(mine.same)).toBeTruthy();
  await type(mine.code, '333333');
  expect(screen.getByText(WRONG)).toBeTruthy();
  expect(screen.queryByText(mine.same)).toBeNull();
});
