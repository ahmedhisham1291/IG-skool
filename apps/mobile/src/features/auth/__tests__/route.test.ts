import { canEnter, isAllowedAuthRoute, routeFor, ROUTES } from '../model/route';
import { whatsappNamed, whatsappOffered } from '../model/whatsapp';
import type { Gate, SecondStep } from '../model/types';

const noFactor: SecondStep = {
  strong: false,
  required: true,
  hasPhone: false,
  hasTotp: false,
  maskedPhone: null,
  canReplaceNumber: false,
  whatsappAvailable: true,
  totpAvailable: true,
};
const weak: SecondStep = { ...noFactor, hasPhone: true };
const strong: SecondStep = { ...weak, strong: true };

function signedIn(partial: Partial<Extract<Gate, { status: 'signedIn' }>>): Gate {
  return {
    status: 'signedIn',
    role: 'parent',
    secondStep: strong,
    whatsappAvailable: true,
    ...partial,
  };
}

describe('routeFor', () => {
  it('waits while loading and welcomes a signed-out person', () => {
    expect(routeFor({ status: 'loading' })).toBeNull();
    expect(routeFor({ status: 'signedOut' })).toBe(ROUTES.welcome);
  });

  it('sends a signed-in kid home: there is no second step and no device step', () => {
    expect(routeFor(signedIn({ role: 'kid', secondStep: noFactor }))).toBe(ROUTES.kidHome);
  });

  it('enrols a parent on WhatsApp when it is offered, else with an authenticator app', () => {
    expect(routeFor(signedIn({ secondStep: noFactor }))).toBe(ROUTES.verifyWhatsapp);
    expect(routeFor(signedIn({ secondStep: noFactor, whatsappAvailable: false }))).toBe(
      ROUTES.addAuthenticator,
    );
  });

  it('enrols staff on WhatsApp when the authenticator app is not offered', () => {
    const noApp = { ...noFactor, totpAvailable: false };
    expect(routeFor(signedIn({ role: 'teacher', secondStep: noApp }))).toBe(ROUTES.verifyWhatsapp);
  });

  it('enrols staff with an authenticator app at their first sign-in', () => {
    expect(routeFor(signedIn({ role: 'teacher', secondStep: noFactor }))).toBe(
      ROUTES.addAuthenticator,
    );
    expect(routeFor(signedIn({ role: 'admin', secondStep: noFactor }))).toBe(
      ROUTES.addAuthenticator,
    );
  });

  it('asks for the second step until the server records the session as strong', () => {
    expect(routeFor(signedIn({ secondStep: weak }))).toBe(ROUTES.twoStep);
    expect(
      routeFor(
        signedIn({ role: 'teacher', secondStep: { ...weak, hasPhone: false, hasTotp: true } }),
      ),
    ).toBe(ROUTES.twoStep);
  });

  it('lets a parent without a second step in by the password alone (docs/adr/0132)', () => {
    const none = { ...noFactor, required: false, totpAvailable: false, whatsappAvailable: false };
    const gate = (partial: Partial<SecondStep>) =>
      signedIn({ secondStep: { ...none, ...partial }, whatsappAvailable: false });
    expect(routeFor(gate({ strong: true }))).toBe(ROUTES.parentHome);
    // Also with an authenticator app from before: it is not asked for.
    expect(routeFor(gate({ strong: true, hasTotp: true }))).toBe(ROUTES.parentHome);
    expect(routeFor(gate({ hasTotp: true }))).toBeNull();
    expect(canEnter('parent', gate({}))).toBe(false);
  });

  it('keeps a parent on the authenticator app when WhatsApp is switched on later', () => {
    const app = { ...noFactor, hasTotp: true };
    for (const whatsappAvailable of [false, true]) {
      expect(routeFor(signedIn({ secondStep: app, whatsappAvailable }))).toBe(ROUTES.twoStep);
      const passed = { ...app, strong: true };
      expect(routeFor(signedIn({ secondStep: passed, whatsappAvailable }))).toBe(ROUTES.parentHome);
    }
  });

  it('sends a strong session to the home of its role', () => {
    expect(routeFor(signedIn({ role: 'parent' }))).toBe(ROUTES.parentHome);
    expect(routeFor(signedIn({ role: 'teacher' }))).toBe(ROUTES.teacherHome);
    expect(routeFor(signedIn({ role: 'editor' }))).toBe(ROUTES.webOnly);
    expect(routeFor(signedIn({ role: 'admin' }))).toBe(ROUTES.webOnly);
  });
});

describe('canEnter', () => {
  it('lets only a strong session of the role into its group', () => {
    expect(canEnter('parent', signedIn({}))).toBe(true);
    expect(canEnter('parent', signedIn({ secondStep: weak }))).toBe(false);
    expect(canEnter('kid', signedIn({}))).toBe(false);
    expect(canEnter('teacher', signedIn({}))).toBe(false);
    expect(canEnter('kid', { status: 'signedOut' })).toBe(false);
    expect(canEnter('kid', signedIn({ role: 'kid' }))).toBe(true);
  });
});

describe('isAllowedAuthRoute', () => {
  it('keeps a signed-out person on the open sign-in screens', () => {
    const out: Gate = { status: 'signedOut' };
    expect(isAllowedAuthRoute(ROUTES.signIn, out)).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.resetPassword, out)).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.twoStep, out)).toBe(false);
  });

  it('keeps a weak session on its step, and lets enrolment switch method', () => {
    expect(isAllowedAuthRoute(ROUTES.twoStep, signedIn({ secondStep: weak }))).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.signIn, signedIn({ secondStep: weak }))).toBe(false);
    const enrolling = signedIn({ secondStep: noFactor });
    expect(isAllowedAuthRoute(ROUTES.addAuthenticator, enrolling)).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.verifyWhatsapp, enrolling)).toBe(true);
  });

  it('moves a strong session out of the auth screens', () => {
    expect(isAllowedAuthRoute(ROUTES.welcome, signedIn({}))).toBe(false);
  });

  it('allows anything while loading', () => {
    expect(isAllowedAuthRoute(ROUTES.signUp, { status: 'loading' })).toBe(true);
  });
});

// W170: a parent's whole sign-in path with the Twilio variables missing (WhatsApp not offered).
describe('a parent with WhatsApp codes off', () => {
  const off: SecondStep = { ...noFactor, whatsappAvailable: false };
  const parent = (secondStep: SecondStep): Gate =>
    signedIn({ role: 'parent', secondStep, whatsappAvailable: false });

  it('signs up, adds an authenticator app, and signs in again with it alone', () => {
    expect(routeFor({ status: 'signedOut' })).toBe(ROUTES.welcome);
    expect(isAllowedAuthRoute(ROUTES.signUp, { status: 'signedOut' })).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.emailCode, { status: 'signedOut' })).toBe(true);
    // Email confirmed: a weak session with no second step goes to the authenticator app.
    const enrolling = parent(off);
    expect(routeFor(enrolling)).toBe(ROUTES.addAuthenticator);
    expect(isAllowedAuthRoute(ROUTES.addAuthenticator, enrolling)).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.verifyWhatsapp, enrolling)).toBe(false);
    expect(whatsappOffered(enrolling)).toBe(false);
    expect(whatsappNamed(enrolling)).toBe(false);
    // The app's code is accepted: the server records the session as strong.
    const done = parent({ ...off, hasTotp: true, strong: true });
    expect(routeFor(done)).toBe(ROUTES.parentHome);
    expect(whatsappNamed(done)).toBe(false);
    // The next sign-in asks for the app's code.
    expect(routeFor(parent({ ...off, hasTotp: true }))).toBe(ROUTES.twoStep);
  });

  it('names WhatsApp again when it is on, or while a number is still held', () => {
    const on = signedIn({ secondStep: noFactor, whatsappAvailable: true });
    expect(whatsappOffered(on)).toBe(true);
    expect(isAllowedAuthRoute(ROUTES.verifyWhatsapp, on)).toBe(true);
    const held = parent({ ...off, hasPhone: true, strong: true });
    expect(whatsappOffered(held)).toBe(false);
    expect(whatsappNamed(held)).toBe(true);
    expect(whatsappNamed({ status: 'signedOut' })).toBe(false);
  });
});

describe('a lost WhatsApp number (docs/adr/0131)', () => {
  it('opens the number screen in place of the code only when the server allows it', () => {
    const lost = signedIn({ role: 'parent', secondStep: { ...weak, canReplaceNumber: true } });
    expect(routeFor(lost)).toBe(ROUTES.twoStep);
    expect(isAllowedAuthRoute(ROUTES.verifyWhatsapp, lost)).toBe(true);
    const usual = signedIn({ role: 'parent', secondStep: weak });
    expect(isAllowedAuthRoute(ROUTES.verifyWhatsapp, usual)).toBe(false);
  });
});
