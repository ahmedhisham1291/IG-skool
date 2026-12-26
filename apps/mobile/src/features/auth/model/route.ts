// Where a person belongs, from their session: the redirect by role and by session strength.
// Pure, so every case is covered by tests. The server enforces the same rules (strong_session()).

import type { Role } from '@ig-skool/shared';
import { isAdultRole } from '@/lib/roles';
import type { Gate, RoleGroup } from './types';
import { whatsappOffered } from './whatsapp';

export const ROUTES = {
  welcome: '/welcome',
  signIn: '/sign-in',
  signUp: '/sign-up',
  emailCode: '/email-code',
  verifyWhatsapp: '/verify-whatsapp',
  addAuthenticator: '/add-authenticator',
  twoStep: '/two-step',
  resetPassword: '/reset-password',
  webOnly: '/web-only',
  kidHome: '/kid',
  parentHome: '/parent',
  teacherHome: '/teacher',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** The Security screens of a signed-in parent or teacher (W24), outside the tab groups. */
export const SECURITY_ROUTES = {
  security: '/security',
  addAuthenticator: '/security/add-authenticator',
  whatsapp: '/security/whatsapp',
  email: '/security/email',
} as const;

/** Whether a session may open the Security screens: a strong parent or teacher. */
export function canOpenSecurity(gate: Gate): boolean {
  if (gate.status !== 'signedIn' || (gate.role !== 'parent' && gate.role !== 'teacher')) {
    return false;
  }
  return routeFor(gate) === HOME[gate.role];
}

export function isAdult(role: Role): boolean {
  return isAdultRole(role);
}

/** The phone app's home group for a role; editors and admins work in the web panel. */
export function groupFor(role: Role): RoleGroup | null {
  if (role === 'kid') return 'kid';
  if (role === 'parent') return 'parent';
  if (role === 'teacher') return 'teacher';
  return null;
}

const HOME: Record<RoleGroup, AppRoute> = {
  kid: ROUTES.kidHome,
  parent: ROUTES.parentHome,
  teacher: ROUTES.teacherHome,
};

/** The one route a session should be on right now, or null while it is still loading. */
export function routeFor(gate: Gate): AppRoute | null {
  if (gate.status === 'loading') return null;
  if (gate.status === 'signedOut') return ROUTES.welcome;
  const { role, secondStep, whatsappAvailable } = gate;

  // A kid session exists only after kid-sign-in registered it; one that is no longer the
  // registered one is signed out by the gate (useSessionGate).
  if (role === 'kid') return ROUTES.kidHome;

  // A parent without a second step is let in by the session itself (docs/adr/0132).
  if (!secondStep.required) return secondStep.strong ? ROUTES.parentHome : null;

  const enrolled = secondStep.hasPhone || secondStep.hasTotp;
  if (!enrolled) {
    // Parents enrol right after sign-up, staff at their first sign-in. WhatsApp first for
    // parents when it is offered; the authenticator app keeps every flow working without it.
    const whatsappFirst = whatsappAvailable && (role === 'parent' || !secondStep.totpAvailable);
    return whatsappFirst ? ROUTES.verifyWhatsapp : ROUTES.addAuthenticator;
  }
  if (!secondStep.strong) return ROUTES.twoStep;

  const group = groupFor(role);
  return group ? HOME[group] : ROUTES.webOnly;
}

/** Whether a session may see the screens of a role group. */
export function canEnter(group: RoleGroup, gate: Gate): boolean {
  if (gate.status !== 'signedIn') return false;
  return routeFor(gate) === HOME[group];
}

/** Auth screens a signed-in session may still be on while it finishes its steps. */
export function isAllowedAuthRoute(route: string, gate: Gate): boolean {
  const target = routeFor(gate);
  if (target === null) return true;
  if (gate.status === 'signedOut') {
    const open: readonly string[] = [
      ROUTES.welcome,
      ROUTES.signIn,
      ROUTES.signUp,
      ROUTES.emailCode,
      ROUTES.resetPassword,
    ];
    return open.includes(route);
  }
  if (route === target) return true;
  // A parent who lost the phone proves a new number in place of the code to the old one.
  if (target === ROUTES.twoStep && route === ROUTES.verifyWhatsapp) {
    return gate.status === 'signedIn' && gate.secondStep.canReplaceNumber;
  }
  // While enrolling, a person may switch between the ways of adding a second step that are
  // offered: WhatsApp only while the server offers it (W170).
  const enrolling: readonly string[] = whatsappOffered(gate)
    ? [ROUTES.verifyWhatsapp, ROUTES.addAuthenticator]
    : [ROUTES.addAuthenticator];
  return enrolling.includes(target) && enrolling.includes(route);
}
