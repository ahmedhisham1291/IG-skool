import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { strings } from '@/strings';
import { SignInView } from '../screens/SignInScreen';
import { SignUpView } from '../screens/SignUpScreen';
import { TwoStepView } from '../screens/TwoStepScreen';
import { ResetPasswordView } from '../screens/ResetPasswordScreen';
import { EmailCodeView } from '../screens/EmailCodeScreen';
import { SAMPLE_EMAIL, SAMPLE_PASSPHRASE, SAMPLE_SHORT_PASSWORD } from '../model/samples';

const words = strings.auth;

function signInProps() {
  return {
    who: 'kid' as const,
    onWhoChange: jest.fn(),
    onKidSubmit: jest.fn(),
    onAdultSubmit: jest.fn(),
    submitting: false,
    error: null,
    onForgot: jest.fn(),
    onCreateAccount: jest.fn(),
  };
}

describe('SignInView', () => {
  it('asks a student for one code only, with no username or password', async () => {
    const props = signInProps();
    await render(<SignInView {...props} />);
    expect(screen.queryByLabelText(words.signIn.password)).toBeNull();
    expect(screen.getByText(words.signIn.kidCodeHelp)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.signIn.submit }));
    expect(await screen.findByText(words.validation.kidCode)).toBeTruthy();
    expect(props.onKidSubmit).not.toHaveBeenCalled();
  });

  it('takes a pasted code with a space and signs in when the last digit arrives', async () => {
    const props = signInProps();
    await render(<SignInView {...props} />);
    await fireEvent.changeText(screen.getByLabelText(words.signIn.kidCode), '4820 7153');
    expect(props.onKidSubmit).toHaveBeenCalledWith('48207153');
  });

  it('waits for the Turnstile pass before sending a code', async () => {
    const props = signInProps();
    await render(<SignInView {...props} captchaReady={false} initial={{ code: '48207153' }} />);
    await fireEvent.press(screen.getByRole('button', { name: words.signIn.submit }));
    expect(props.onKidSubmit).not.toHaveBeenCalled();
  });

  it('says why this device was signed out', async () => {
    await render(<SignInView {...signInProps()} notice={words.signIn.replaced} />);
    expect(screen.getByText(words.signIn.replaced)).toBeTruthy();
  });

  it('switches to the adult form and shows a failed sign-in', async () => {
    const props = signInProps();
    await render(<SignInView {...props} who="adult" error={words.signIn.failedAdult} />);
    expect(screen.getByLabelText(words.signIn.email)).toBeTruthy();
    expect(screen.getByText(words.signIn.failedAdult)).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: words.signIn.student }));
    expect(props.onWhoChange).toHaveBeenCalledWith('kid');
  });
});

describe('ways by WhatsApp (docs/adr/0131)', () => {
  const reset = {
    sentTo: null,
    onSendCode: jest.fn(),
    sending: false,
    onSave: jest.fn(),
    saving: false,
    resendIn: 0,
    error: null,
  };

  it('names WhatsApp nowhere while it is not offered', async () => {
    await render(<ResetPasswordView {...reset} />);
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.getByLabelText(words.reset.email)).toBeTruthy();
  });

  it('signs up and signs in by email alone while it is not offered', async () => {
    const props = { submitting: false, providerBusy: null, error: null, onSignIn: jest.fn() };
    const view = await render(
      <SignUpView {...props} onSubmit={jest.fn()} onProvider={jest.fn()} />,
    );
    expect(screen.getByLabelText(words.signUp.email)).toBeTruthy();
    expect(screen.queryByLabelText(words.whatsapp.number)).toBeNull();
    expect(screen.queryByText(/whatsapp/i)).toBeNull();
    await view.unmount();
    await render(<SignInView {...signInProps()} who="adult" />);
    expect(screen.getByLabelText(words.signIn.email)).toBeTruthy();
    expect(screen.queryByText(/whatsapp/i)).toBeNull();
  });

  it('sends the reset code where the parent chooses', async () => {
    await render(<ResetPasswordView {...reset} whatsappOn />);
    await fireEvent.press(screen.getByRole('tab', { name: words.reset.whatsapp }));
    await fireEvent.changeText(screen.getByLabelText(words.whatsapp.number), '+20 100 123 4821');
    await fireEvent.press(screen.getByRole('button', { name: words.reset.send }));
    await waitFor(() =>
      expect(reset.onSendCode).toHaveBeenCalledWith({ kind: 'phone', phone: '+201001234821' }),
    );
  });

  it('signs in with a number in the one field', async () => {
    const props = signInProps();
    await render(<SignInView {...props} who="adult" whatsappOn />);
    await fireEvent.changeText(
      screen.getByLabelText(words.signIn.emailOrNumber),
      '+20 100 123 4821',
    );
    await fireEvent.changeText(screen.getByLabelText(words.signIn.password), 'x');
    await fireEvent.press(screen.getByRole('button', { name: words.signIn.submit }));
    await waitFor(() =>
      expect(props.onAdultSubmit.mock.calls[0]?.[0]).toEqual({
        identifier: { kind: 'phone', phone: '+201001234821' },
        password: 'x',
      }),
    );
  });
});

describe('SignUpView', () => {
  it('applies the password policy and fills the meter', async () => {
    const onSubmit = jest.fn();
    await render(
      <SignUpView
        onSubmit={onSubmit}
        onProvider={jest.fn()}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={jest.fn()}
        showApple={false}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_SHORT_PASSWORD }}
      />,
    );
    expect(screen.queryByRole('button', { name: words.signUp.apple })).toBeNull();
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(1);
    await fireEvent.press(screen.getByRole('button', { name: words.signUp.submit }));
    expect(await screen.findByText(strings.password.too_short)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('wants the same password twice, both fields open to password managers', async () => {
    const onSubmit = jest.fn();
    await render(
      <SignUpView
        onSubmit={onSubmit}
        onProvider={jest.fn()}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={jest.fn()}
        showApple={false}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_PASSPHRASE }}
      />,
    );
    const repeat = screen.getByLabelText(strings.password.repeat);
    expect(repeat.props.autoComplete).toBe('new-password');
    expect(screen.getByLabelText(words.signUp.password).props.autoComplete).toBe('new-password');
    await fireEvent.press(screen.getByRole('button', { name: words.signUp.submit }));
    expect(await screen.findByText(strings.password.mismatch)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    await fireEvent.changeText(repeat, SAMPLE_PASSPHRASE);
    await fireEvent.press(screen.getByRole('button', { name: words.signUp.submit }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});

describe('the Go key of the keyboard', () => {
  const flush = () => act(async () => new Promise((done) => setTimeout(done, 0)));
  const slots = [
    { captchaReady: false, submitting: false, sent: 0 },
    { captchaReady: true, submitting: true, sent: 0 },
    { captchaReady: true, submitting: false, sent: 1 },
  ];

  it.each(slots)('signs up only with an unused pass (%o)', async ({ sent, ...slot }) => {
    const onSubmit = jest.fn();
    await render(
      <SignUpView
        {...slot}
        onSubmit={onSubmit}
        onProvider={jest.fn()}
        providerBusy={null}
        error={null}
        onSignIn={jest.fn()}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_PASSPHRASE, confirm: SAMPLE_PASSPHRASE }}
      />,
    );
    await fireEvent(screen.getByLabelText(strings.password.repeat), 'submitEditing');
    await flush();
    expect(onSubmit).toHaveBeenCalledTimes(sent);
  });

  it.each(slots)('signs an adult in only with an unused pass (%o)', async ({ sent, ...slot }) => {
    const props = signInProps();
    await render(<SignInView {...props} {...slot} who="adult" />);
    await fireEvent.changeText(screen.getByLabelText(words.signIn.email), SAMPLE_EMAIL);
    const password = screen.getByLabelText(words.signIn.password);
    await fireEvent.changeText(password, SAMPLE_PASSPHRASE);
    await fireEvent(password, 'submitEditing');
    await flush();
    expect(props.onAdultSubmit).toHaveBeenCalledTimes(sent);
  });
});

describe('EmailCodeView', () => {
  it('submits by itself when the sixth digit arrives', async () => {
    const onSubmit = jest.fn();
    await render(
      <EmailCodeView
        email={SAMPLE_EMAIL}
        onSubmit={onSubmit}
        submitting={false}
        error={null}
        onResend={jest.fn()}
        resending={false}
        resendIn={30}
      />,
    );
    expect(screen.getByRole('button', { name: words.emailCode.resendIn(30) })).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText(words.emailCode.code), '123456');
    expect(onSubmit).toHaveBeenCalledWith('123456');
  });

  it('asks for another password when the one typed at sign-up was refused', async () => {
    const onChoosePassword = jest.fn();
    await render(
      <EmailCodeView
        email={SAMPLE_EMAIL}
        onSubmit={jest.fn()}
        submitting={false}
        error={strings.errors.password_leaked}
        onResend={jest.fn()}
        resending={false}
        resendIn={0}
        onChoosePassword={onChoosePassword}
      />,
    );
    expect(screen.queryByLabelText(words.emailCode.code)).toBeNull();
    await fireEvent.changeText(screen.getByLabelText(words.reset.password), SAMPLE_PASSPHRASE);
    await fireEvent.changeText(screen.getByLabelText(strings.password.repeat), SAMPLE_PASSPHRASE);
    await fireEvent.press(screen.getByRole('button', { name: words.emailCode.savePassword }));
    await waitFor(() => expect(onChoosePassword).toHaveBeenCalledWith(SAMPLE_PASSPHRASE));
  });
});

describe('TwoStepView', () => {
  const base = {
    onMethodChange: jest.fn(),
    maskedPhone: '+20 ••• ••• 4821',
    codeSent: false,
    onSend: jest.fn(),
    sending: false,
    resendIn: 0,
    onVerify: jest.fn(),
    verifying: false,
    error: null,
    onSignOut: jest.fn(),
  };

  it('offers a choice only when both methods exist', async () => {
    await render(<TwoStepView {...base} methods={['app']} method="app" />);
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.getByLabelText(words.twoStep.code)).toBeTruthy();
  });

  it('sends the WhatsApp code before asking for it', async () => {
    await render(<TwoStepView {...base} methods={['whatsapp', 'app']} method="whatsapp" />);
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    expect(screen.queryByLabelText(words.twoStep.code)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: words.twoStep.send }));
    expect(base.onSend).toHaveBeenCalled();
  });

  it('offers only the way back once the method is locked', async () => {
    await render(
      <TwoStepView
        {...base}
        methods={['whatsapp', 'app']}
        method="app"
        error={words.twoStep.locked}
        locked
      />,
    );
    expect(screen.queryByLabelText(words.twoStep.code)).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: words.twoStep.backToSignIn }));
    expect(base.onSignOut).toHaveBeenCalled();
  });
});
