// The route guard as a pure function: given the path and what we know of the session, allow the
// request or send the user somewhere else. src/proxy.ts runs it on every request.

import type { Role } from '@ig-skool/shared';

import { safeNextPath, withNext } from './next-path';
import { ROUTES, canReach, classifyPath, homeFor, isWebRole, type WebRole } from './routes';

export interface SessionState {
  /** The server recorded this session as having passed the second step (strong_session()). */
  strong: boolean;
  /** The user has a confirmed second step (authenticator app or WhatsApp). */
  hasSecondStep: boolean;
  /** The profile's role; null when there is no active profile. Undefined when it could not be read. */
  role: Role | null | undefined;
  /** The server found the session quiet past the limit (panel_access(), adr 0049). */
  idleExpired: boolean;
  /** False for a parent while parents have no second step (docs/adr/0132). */
  secondStepRequired: boolean;
  /** A parent's session that a sign-in somewhere else has ended. */
  replaced: boolean;
}

export type SignInReason = 'idle' | 'refused' | 'replaced';

export type Decision = { kind: 'allow' } | { kind: 'redirect'; to: string; signOut: boolean };

const allow = (): Decision => ({ kind: 'allow' });
const go = (to: string, signOut = false): Decision => ({ kind: 'redirect', to, signOut });
const signInWith = (reason: SignInReason) => `${ROUTES.signIn}?reason=${reason}`;

export function decideAccess(path: string, search: string, session: SessionState | null): Decision {
  const kind = classifyPath(path);
  const here = `${path}${search}`;
  const nextParam = new URLSearchParams(search).get('next');

  if (kind === 'open') return allow();

  if (!session) {
    // The front page is public (docs/adr/0122).
    if (kind === 'sign-in' || kind === 'root') return allow();
    if (kind === 'panel') return go(withNext(ROUTES.signIn, here));
    return go(ROUTES.signIn);
  }

  if (session.idleExpired) return go(signInWith('idle'), true);
  // The role could not be read (a network fault): let the page load and show its error state.
  if (session.role === undefined) return allow();
  if (!isWebRole(session.role)) return go(signInWith('refused'), true);

  const role = session.role;

  if (!session.strong) {
    if (session.replaced) return go(signInWith('replaced'), true);
    // Nothing more can be asked of this parent: a session that never became the one session
    // (parent-session failed) signs in again. After a reset code the new password comes first.
    if (!session.secondStepRequired)
      return kind === 'set-password' ? allow() : go(withNext(ROUTES.signIn, nextParam), true);
    if (session.hasSecondStep) {
      if (path === ROUTES.verify) return allow();
      return go(
        withNext(ROUTES.verify, kind === 'panel' || kind === 'set-password' ? here : nextParam),
      );
    }
    // No second step yet: a newly invited teacher sets a password first, then everyone enrols.
    if (path === ROUTES.setup || kind === 'set-password') return allow();
    return go(withNext(ROUTES.setup, kind === 'panel' ? here : nextParam));
  }

  if (kind === 'sign-in' || kind === 'second-step' || kind === 'root') {
    return go(destinationAfterSignIn(role, nextParam));
  }
  if (kind === 'set-password') return allow();
  return canReach(role, path) ? allow() : go(homeFor(role));
}

/** Where a fully signed-in user goes: the page they asked for if they may see it, else home. */
export function destinationAfterSignIn(role: WebRole, next: string | null | undefined): string {
  const safe = safeNextPath(next);
  if (safe && safe !== ROUTES.root && canReach(role, safe.split('?')[0] ?? safe)) return safe;
  return homeFor(role);
}
