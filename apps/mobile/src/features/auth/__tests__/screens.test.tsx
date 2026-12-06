import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { KidDeviceView } from '../screens/KidDeviceScreen';
import { SignInView } from '../screens/SignInScreen';
import { SignUpView } from '../screens/SignUpScreen';
import { TwoStepView } from '../screens/TwoStepScreen';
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
  it("checks the fields and sends a kid's username lower-cased", async () => {
    const props = signInProps();
    await render(<SignInView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.signIn.submit }));
    expect(await screen.findByText(words.validation.username)).toBeTruthy();
    expect(props.onKidSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText(words.signIn.username), 'Omar.K');
    await fireEvent.changeText(screen.getByLabelText(words.signIn.password), SAMPLE_PASSPHRASE);
    await fireEvent.press(screen.getByRole('button', { name: words.signIn.submit }));
    await screen.findByRole('button', { name: words.signIn.submit });
    expect(props.onKidSubmit).toHaveBeenCalledWith(
      { username: 'omar.k', password: SAMPLE_PASSPHRASE },
      undefined,
    );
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
});

describe('KidDeviceView', () => {
  const base = {
    onSubmit: jest.fn(),
    submitting: false,
    onSendWhatsapp: jest.fn(),
    sending: false,
    sentTo: null,
    error: null,
    onSignOut: jest.fn(),
  };

  it('offers WhatsApp only when the parent can get it', async () => {
    await render(<KidDeviceView {...base} whatsappAvailable={false} />);
    expect(screen.queryByRole('button', { name: words.kidDevice.sendWhatsapp })).toBeNull();
  });

  it('asks for the code to be sent to the parent', async () => {
    await render(<KidDeviceView {...base} whatsappAvailable />);
    await fireEvent.press(screen.getByRole('button', { name: words.kidDevice.sendWhatsapp }));
    expect(base.onSendWhatsapp).toHaveBeenCalled();
  });
});
