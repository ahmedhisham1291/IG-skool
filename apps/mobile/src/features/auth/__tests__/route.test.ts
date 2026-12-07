import { canEnter, isAllowedAuthRoute, routeFor, ROUTES } from '../model/route';
import type { Gate, SecondStep } from '../model/types';

const noFactor: SecondStep = {
  strong: false,
  hasPhone: false,
  hasTotp: false,
  maskedPhone: null,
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
