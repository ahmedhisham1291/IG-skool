// Screen states of the auth feature for the development gallery, with mock data only.
import { displayCode } from '@ig-skool/shared';
import { strings } from '@/strings';
import type { GalleryEntry } from '@/ui';
import { AddAuthenticatorView } from './AddAuthenticatorScreen';
import { EmailCodeView } from './EmailCodeScreen';
import { ResetPasswordView } from './ResetPasswordScreen';
import { SignInView } from './SignInScreen';
import { SignUpView } from './SignUpScreen';
import { TwoStepView } from './TwoStepScreen';
import { VerifyWhatsappView } from './VerifyWhatsappScreen';
import { WebOnlyView } from './WebOnlyScreen';
import { WelcomeView } from './WelcomeScreen';
import { CaptchaRetry } from '../components/CaptchaRetry';
import { Splash } from '../components/Splash';
import {
  SAMPLE_EASY_PASSWORD,
  SAMPLE_EMAIL,
  SAMPLE_MASKED_PHONE,
  SAMPLE_PASSPHRASE,
  SAMPLE_SETUP_KEY,
  SAMPLE_SHORT_PASSWORD,
} from '../model/samples';

const noop = () => undefined;

/** A made-up QR-like pattern: the gallery never shows a real secret. */
function sampleQr(): string {
  const cells: string[] = [];
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = finder
        ? x % 6 === 0 || y % 6 === 0 || (x % 7 > 1 && x % 7 < 5 && y % 7 > 1 && y % 7 < 5)
        : (x * 7 + y * 13 + x * y) % 3 === 0;
      if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" fill="#0F2542">${cells.join('')}</svg>`;
}

const totp = {
  qrSvg: sampleQr(),
  secret: SAMPLE_SETUP_KEY,
  uri: 'otpauth://totp/IG-Skool:sample',
};

const signIn = {
  onWhoChange: noop,
  onKidSubmit: noop,
  onAdultSubmit: noop,
  submitting: false,
  error: null,
  onForgot: noop,
  onCreateAccount: noop,
  onBack: noop,
};

const whatsapp = {
  onSendCode: noop,
  sending: false,
  onVerify: noop,
  verifying: false,
  onResend: noop,
  resending: false,
  resendIn: 0,
  onChangeNumber: noop,
  onUseAuthenticator: noop,
  error: null,
};

const twoStep = {
  methods: ['whatsapp', 'app'] as const,
  onMethodChange: noop,
  maskedPhone: SAMPLE_MASKED_PHONE,
  onSend: noop,
  sending: false,
  resendIn: 0,
  onVerify: noop,
  verifying: false,
  error: null,
  onSignOut: noop,
};

const reset = {
  onSendCode: noop,
  sending: false,
  onSave: noop,
  saving: false,
  resendIn: 0,
  error: null,
  onBack: noop,
};

const g = 'Sign-in';

const REPLACED = {
  message: strings.auth.signIn.replaced,
  code: displayCode('session_replaced'),
};
/** Faults on our side, with a sample reference. */
const ROBOT_CHECK_DOWN = {
  message: strings.errors.captcha_unavailable,
  help: strings.errorNotes.help,
  code: displayCode('captcha_unavailable', 'KTRWMX'),
};
const ROBOT_CHECK_STUCK = {
  message: strings.auth.captcha.stuck,
  code: displayCode('captcha_unavailable', 'KTRWMX'),
};
const SIGN_UP_DOWN = {
  message: strings.errorNotes.signUpDown,
  help: strings.errorNotes.help,
  code: displayCode('sign_up_unavailable', 'KTRWMX'),
};

export const authGallery: GalleryEntry[] = [
  { id: 'splash', title: 'Splash', group: g, render: () => <Splash /> },
  {
    id: 'welcome',
    title: 'Welcome',
    group: g,
    render: () => <WelcomeView configured onCreateAccount={noop} onSignIn={noop} />,
  },
  {
    id: 'sign-in-student',
    title: 'Sign in, student',
    group: g,
    render: () => <SignInView {...signIn} who="kid" />,
  },
  {
    id: 'sign-in-robot-check-failed',
    title: 'Sign in, the robot check did not load',
    group: g,
    render: () => (
      <SignInView
        {...signIn}
        who="kid"
        captcha={<CaptchaRetry error={ROBOT_CHECK_STUCK} onRetry={noop} />}
        captchaReady={false}
      />
    ),
  },
  {
    id: 'sign-in-student-filled',
    title: 'Sign in, student, code typed',
    group: g,
    render: () => <SignInView {...signIn} who="kid" initial={{ code: '48207153' }} />,
  },
  {
    id: 'sign-in-student-wrong',
    title: 'Sign in, student, code did not work',
    group: g,
    render: () => (
      <SignInView
        {...signIn}
        who="kid"
        initial={{ code: '48207153' }}
        error={{ message: strings.auth.signIn.codeInvalid, code: displayCode('code_invalid') }}
      />
    ),
  },
  {
    id: 'sign-in-student-incomplete',
    title: 'Sign in, student, code too short',
    group: g,
    render: () => <SignInView {...signIn} who="kid" initial={{ code: '482' }} validateOnMount />,
  },
  {
    id: 'sign-in-student-replaced',
    title: 'Sign in, student, signed out by another device',
    group: g,
    render: () => <SignInView {...signIn} who="kid" notice={REPLACED} />,
  },
  {
    id: 'sign-in-student-sending',
    title: 'Sign in, student, signing in',
    group: g,
    render: () => <SignInView {...signIn} who="kid" initial={{ code: '48207153' }} submitting />,
  },
  {
    id: 'sign-in-adult-robot-check-down',
    title: 'Sign in, adult, robot check broken on our side',
    group: g,
    render: () => <SignInView {...signIn} who="adult" error={ROBOT_CHECK_DOWN} />,
  },
  {
    id: 'sign-in-adult-error',
    title: 'Sign in, adult, wrong password',
    group: g,
    render: () => (
      <SignInView
        {...signIn}
        who="adult"
        initial={{ email: SAMPLE_EMAIL }}
        error={{
          message: strings.auth.signIn.failedAdult,
          code: displayCode('invalid_credentials'),
        }}
      />
    ),
  },
  {
    id: 'sign-in-adult-number',
    title: 'Sign in, adult, email or WhatsApp number',
    group: g,
    render: () => (
      <SignInView {...signIn} who="adult" whatsappOn initial={{ email: '+20 100 123 4821' }} />
    ),
  },
  {
    id: 'sign-up-number',
    title: 'Create a parent account, with a WhatsApp number',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={noop}
        onBack={noop}
        showApple={false}
        whatsappOn
        initial={{
          email: SAMPLE_EMAIL,
          phone: '+20 100 123 4821',
          password: SAMPLE_PASSPHRASE,
          confirm: SAMPLE_PASSPHRASE,
        }}
      />
    ),
  },
  {
    id: 'sign-up',
    title: 'Create a parent account',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={noop}
        onBack={noop}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_PASSPHRASE, confirm: SAMPLE_PASSPHRASE }}
        legalPages={['privacy', 'terms']}
        onLegal={noop}
      />
    ),
  },
  {
    id: 'sign-up-service-down',
    title: 'Create a parent account, sign-up service down',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={SIGN_UP_DOWN}
        onSignIn={noop}
        onBack={noop}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_PASSPHRASE, confirm: SAMPLE_PASSPHRASE }}
        legalPages={['privacy', 'terms']}
        onLegal={noop}
      />
    ),
  },
  {
    id: 'sign-up-providers',
    title: 'Create a parent account, with Apple and Google sign-in set up',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={noop}
        onBack={noop}
        showApple
        showGoogle
        legalPages={['privacy', 'terms']}
        onLegal={noop}
      />
    ),
  },
  {
    id: 'sign-up-errors',
    title: 'Create account, field errors',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={noop}
        onBack={noop}
        showApple={false}
        initial={{ email: 'mona@', password: SAMPLE_SHORT_PASSWORD }}
        validateOnMount
      />
    ),
  },
  {
    id: 'sign-up-easy',
    title: 'Create account, a password that is easy to guess, typed differently',
    group: g,
    render: () => (
      <SignUpView
        onSubmit={noop}
        onProvider={noop}
        submitting={false}
        providerBusy={null}
        error={null}
        onSignIn={noop}
        onBack={noop}
        showApple={false}
        initial={{ email: SAMPLE_EMAIL, password: SAMPLE_EASY_PASSWORD, confirm: 'summer' }}
        validateOnMount
      />
    ),
  },
  {
    id: 'email-code',
    title: 'Email code',
    group: g,
    render: () => (
      <EmailCodeView
        email={SAMPLE_EMAIL}
        onSubmit={noop}
        submitting={false}
        error={null}
        onResend={noop}
        resending={false}
        resendIn={42}
        onBack={noop}
        initialCode="482"
      />
    ),
  },
  {
    id: 'email-code-locked',
    title: 'Email code, locked',
    group: g,
    render: () => (
      <EmailCodeView
        email={SAMPLE_EMAIL}
        onSubmit={noop}
        submitting={false}
        error={{
          message: strings.auth.emailCode.locked(15),
          code: displayCode('email_code_locked'),
        }}
        onResend={noop}
        resending={false}
        resendIn={0}
        onBack={noop}
      />
    ),
  },
  {
    id: 'email-code-password',
    title: 'Email code, another password',
    group: g,
    render: () => (
      <EmailCodeView
        email={SAMPLE_EMAIL}
        onSubmit={noop}
        submitting={false}
        error={strings.errors.password_leaked}
        onResend={noop}
        resending={false}
        resendIn={0}
        onChoosePassword={noop}
      />
    ),
  },
  {
    id: 'whatsapp-number',
    title: 'WhatsApp number',
    group: g,
    render: () => <VerifyWhatsappView {...whatsapp} sentTo={null} />,
  },
  {
    id: 'whatsapp-code',
    title: 'WhatsApp code, expired',
    group: g,
    render: () => (
      <VerifyWhatsappView
        {...whatsapp}
        sentTo={SAMPLE_MASKED_PHONE}
        error="That code has expired or was already used. Ask for a new one."
      />
    ),
  },
  {
    id: 'authenticator',
    title: 'Add an authenticator app',
    group: g,
    render: () => (
      <AddAuthenticatorView
        state={{ status: 'ready', setup: totp }}
        onRetry={noop}
        onOpenApp={noop}
        onVerify={noop}
        verifying={false}
        error={null}
        onUseWhatsapp={noop}
      />
    ),
  },
  {
    id: 'authenticator-loading',
    title: 'Add an authenticator app, loading',
    group: g,
    render: () => (
      <AddAuthenticatorView
        state={{ status: 'loading' }}
        onRetry={noop}
        onOpenApp={noop}
        onVerify={noop}
        verifying={false}
        error={null}
      />
    ),
  },
  {
    id: 'authenticator-qr',
    title: 'Add an authenticator app, QR code',
    group: g,
    render: () => (
      <AddAuthenticatorView
        state={{ status: 'ready', setup: totp }}
        onRetry={noop}
        onOpenApp={noop}
        onVerify={noop}
        verifying={false}
        error={null}
        qrOpen
      />
    ),
  },
  {
    id: 'two-step-whatsapp',
    title: 'Second step, WhatsApp',
    group: g,
    render: () => <TwoStepView {...twoStep} method="whatsapp" codeSent={false} />,
  },
  {
    id: 'two-step-lost-number',
    title: 'Second step after an email code, the number is lost',
    group: g,
    render: () => (
      <TwoStepView
        {...twoStep}
        methods={['whatsapp']}
        method="whatsapp"
        codeSent={false}
        numberOnly
        onReplaceNumber={noop}
      />
    ),
  },
  {
    id: 'two-step-app',
    title: 'Second step, authenticator app',
    group: g,
    render: () => <TwoStepView {...twoStep} method="app" codeSent={false} />,
  },
  {
    id: 'two-step-locked',
    title: 'Second step, locked after wrong codes',
    group: g,
    render: () => (
      <TwoStepView
        {...twoStep}
        method="app"
        codeSent={false}
        error={strings.auth.twoStep.locked}
        locked
      />
    ),
  },
  {
    id: 'two-step-unavailable',
    title: 'Second step, method not available',
    group: g,
    render: () => (
      <TwoStepView
        {...twoStep}
        methods={['whatsapp']}
        method="whatsapp"
        codeSent={false}
        error={strings.auth.twoStep.unavailableOnly}
      />
    ),
  },
  {
    id: 'reset-email',
    title: 'Reset password, email',
    group: g,
    render: () => <ResetPasswordView {...reset} sentTo={null} />,
  },
  {
    id: 'reset-new-password',
    title: 'Reset password, new password',
    group: g,
    render: () => (
      <ResetPasswordView {...reset} sentTo={{ kind: 'email', email: SAMPLE_EMAIL }} resendIn={51} />
    ),
  },
  {
    id: 'reset-whatsapp',
    title: 'Reset password, code by WhatsApp',
    group: g,
    render: () => <ResetPasswordView {...reset} sentTo={null} whatsappOn initialChannel="phone" />,
  },
  {
    id: 'web-only',
    title: 'Editor or admin on the phone',
    group: g,
    render: () => <WebOnlyView onSignOut={noop} />,
  },
];
