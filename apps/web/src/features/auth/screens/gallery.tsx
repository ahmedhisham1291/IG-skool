// The sign-in, second-step and security screens in the gallery, with mock data and mock actions.
import {
  GalleryPanelTable,
  PanelShell,
  allNavItems,
  navFor,
  mockSignOut,
  mockUsers,
} from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import {
  mockChangePassword,
  mockConfirmLink,
  mockRemoveMethod,
  mockSendCode,
  mockProvePhone,
  mockSetPassword,
  mockSignIn,
  mockStartPhone,
  mockStartTotp,
  mockVerify,
} from '../api/mock-actions';
import { IdleCover, IdleWarning } from '../components/idle-guard';
import { type Method } from '../model/factors';
import { type SecurityActions, SecurityScreen } from './security-screen';
import { ConfirmLinkScreen } from './confirm-link-screen';
import { ResetPasswordScreen } from './reset-password-screen';
import { SetPasswordScreen } from './set-password-screen';
import { SetupScreen } from './setup-screen';
import { SignInScreen } from './sign-in-screen';
import { SignUpScreen } from './sign-up-screen';
import { VerifyScreen } from './verify-screen';
import { mockPhoneEnrolment, mockTotpEnrolment } from '../model/gallery-mocks';

const totp: Method = { kind: 'totp' };
const whatsapp: Method = {
  kind: 'whatsapp',
  maskedPhone: mockPhoneEnrolment.maskedPhone,
};
const phoneReset = {
  request: mockSetPassword,
  verify: mockProvePhone,
  finish: mockSetPassword,
};
const resetActions = { request: mockSetPassword, verify: mockVerify };
const sentTo = { step: 'code' as const, email: mockUsers.teacher.email };
const acceptedInOutage = {
  ok: false as const,
  failure: 'unavailable' as const,
  ref: 'KTRWMX',
  goOn: '/gallery/set-password',
};
const signUpActions = { signUp: mockSetPassword, confirm: mockVerify, resend: mockSetPassword };
const signUpSent = { step: 'code' as const, email: 'nadia@family.example' };
const setupActions = { startTotp: mockStartTotp, startPhone: mockStartPhone, finish: mockVerify };

const actions: SecurityActions = {
  changePassword: mockChangePassword,
  authenticator: setupActions,
  number: setupActions,
  removeMethod: mockRemoveMethod,
  signOutEverywhere: mockSignOut,
};

/** The Security page with mock data: both second steps, or one with a dialog open. */
function GallerySecurity({ state }: { state: 'both' | 'remove' | 'one' }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell items={items} user={mockUsers.admin} signOut={mockSignOut} activeHref="">
      <SecurityScreen
        state={{
          methods: state === 'one' ? [totp] : [totp, whatsapp],
          whatsappOn: true,
          totpOn: true,
        }}
        passwordContext={{ email: mockUsers.admin.email, firstName: 'Mona' }}
        actions={actions}
        initialOpen={state === 'remove' ? { remove: whatsapp } : null}
      />
    </PanelShell>
  );
}

export const authGallery: GalleryEntry[] = [
  galleryEntry('sign-in', () => <SignInScreen action={mockSignIn} configured parents />),
  galleryEntry('sign-in-failed', () => (
    <SignInScreen action={mockSignIn} configured initialFailure="invalid_credentials" />
  )),
  galleryEntry('sign-in-robot-check-down', () => (
    <SignInScreen
      action={mockSignIn}
      configured
      parents
      initialFailure={{ ok: false, failure: 'captcha_unavailable', ref: 'KTRWMX' }}
    />
  )),
  galleryEntry('sign-in-idle', () => <SignInScreen action={mockSignIn} configured reason="idle" />),
  galleryEntry('verify-totp', () => (
    <VerifyScreen
      methods={[totp, whatsapp]}
      sendCode={mockSendCode}
      verifyCode={mockVerify}
      signOut={mockSignOut}
    />
  )),
  galleryEntry('verify-whatsapp', () => (
    <VerifyScreen
      methods={[whatsapp, totp]}
      sendCode={mockSendCode}
      verifyCode={mockVerify}
      signOut={mockSignOut}
      autoSend={false}
    />
  )),
  galleryEntry('verify-wrong', () => (
    <VerifyScreen
      methods={[totp]}
      sendCode={mockSendCode}
      verifyCode={mockVerify}
      signOut={mockSignOut}
      initialFailure="code_wrong"
    />
  )),
  galleryEntry('verify-locked', () => (
    <VerifyScreen
      methods={[totp, whatsapp]}
      sendCode={mockSendCode}
      verifyCode={mockVerify}
      signOut={mockSignOut}
      initialFailure="code_locked"
    />
  )),
  galleryEntry('setup-choose', () => (
    <SetupScreen actions={setupActions} whatsappOn signOut={mockSignOut} />
  )),
  galleryEntry('setup-totp', () => (
    <SetupScreen
      actions={setupActions}
      whatsappOn
      signOut={mockSignOut}
      initial={{ step: 'totp', totp: mockTotpEnrolment }}
    />
  )),
  galleryEntry('setup-phone', () => (
    <SetupScreen
      actions={setupActions}
      whatsappOn
      signOut={mockSignOut}
      initial={{ step: 'phone' }}
    />
  )),
  galleryEntry('setup-phone-code', () => (
    <SetupScreen
      actions={setupActions}
      whatsappOn
      signOut={mockSignOut}
      initial={{ step: 'phone-code', phone: mockPhoneEnrolment }}
    />
  )),
  galleryEntry('set-password', () => (
    <SetPasswordScreen
      action={mockSetPassword}
      email={mockUsers.teacher.email}
      context={{ email: mockUsers.teacher.email, firstName: 'Karim' }}
      initialPassword="Long walk by the Nile!"
    />
  )),
  galleryEntry('confirm-link', () => (
    <ConfirmLinkScreen
      link={{ tokenHash: 'gallery-invite-link', type: 'invite' }}
      action={mockConfirmLink}
    />
  )),
  galleryEntry('confirm-link-go-on', () => (
    <ConfirmLinkScreen
      link={{ tokenHash: 'gallery-invite-link', type: 'invite' }}
      action={mockConfirmLink}
      initialFailure={acceptedInOutage}
    />
  )),
  galleryEntry('sign-up', () => <SignUpScreen actions={signUpActions} configured siteKey={null} />),
  galleryEntry('sign-up-service-down', () => (
    <SignUpScreen
      actions={signUpActions}
      configured
      siteKey={null}
      initialFailure={{ ok: false, failure: 'sign_up_unavailable', ref: 'KTRWMX' }}
    />
  )),
  galleryEntry('sign-up-code', () => (
    <SignUpScreen actions={signUpActions} configured siteKey={null} initial={signUpSent} />
  )),
  galleryEntry('sign-up-code-wrong', () => (
    <SignUpScreen
      actions={signUpActions}
      configured
      siteKey={null}
      initial={signUpSent}
      initialFailure="code_wrong"
    />
  )),
  galleryEntry('sign-up-code-locked', () => (
    <SignUpScreen
      actions={signUpActions}
      configured
      siteKey={null}
      initial={signUpSent}
      initialFailure="email_code_locked"
    />
  )),
  galleryEntry('reset-email', () => <ResetPasswordScreen actions={resetActions} configured />),
  galleryEntry('reset-whatsapp', () => (
    <ResetPasswordScreen
      actions={{ ...resetActions, phone: phoneReset }}
      configured
      initialChannel="whatsapp"
    />
  )),
  galleryEntry('sign-in-number', () => (
    <SignInScreen action={mockSignIn} configured numberAction={mockSignIn} />
  )),
  galleryEntry('reset-code', () => (
    <ResetPasswordScreen actions={resetActions} configured initial={sentTo} />
  )),
  galleryEntry('reset-code-wrong', () => (
    <ResetPasswordScreen
      actions={resetActions}
      configured
      initial={sentTo}
      initialFailure="code_wrong"
    />
  )),
  galleryEntry('reset-code-go-on', () => (
    <ResetPasswordScreen
      actions={resetActions}
      configured
      initial={sentTo}
      initialFailure={acceptedInOutage}
    />
  )),
  galleryEntry('reset-code-locked', () => (
    <ResetPasswordScreen
      actions={resetActions}
      configured
      initial={sentTo}
      initialFailure="email_code_locked"
    />
  )),
  galleryEntry('idle-warning', () => (
    <>
      <GalleryPanelTable state="table" />
      <IdleWarning open remainingMs={84_000} warningMs={120_000} />
    </>
  )),
  galleryEntry('idle-expired', () => (
    <>
      <GalleryPanelTable state="table" />
      <IdleCover />
    </>
  )),
  galleryEntry('security', () => <GallerySecurity state="both" />),
  galleryEntry('security-one', () => <GallerySecurity state="one" />),
  galleryEntry('security-remove', () => <GallerySecurity state="remove" />),
];
