// What an admin may do with a person, worked out once for the page and its tests. The server
// refuses the same things (SQL functions and Edge Functions); this only decides what is shown.

import type { Person } from './types';

export interface PersonActions {
  deactivate: boolean;
  reactivate: boolean;
  resendInvite: boolean;
  resetPassword: boolean;
  resetTwoStep: boolean;
}

export type PersonStatus = 'active' | 'deactivated' | 'invited';

export function personStatus(person: Person): PersonStatus {
  if (person.deactivatedAt) return 'deactivated';
  if (person.invitePending) return 'invited';
  return 'active';
}

export function personActions(person: Person, viewerId: string): PersonActions {
  const self = person.id === viewerId;
  const active = !person.deactivatedAt;
  const kid = person.role === 'kid';
  return {
    deactivate: !self && active,
    reactivate: !self && !active,
    resendInvite: active && person.role === 'teacher' && person.invitePending && !!person.email,
    resetPassword: active && kid,
    resetTwoStep: active && !self && !kid && person.secondSteps.length > 0,
  };
}

/** The name to show: the first name or display name, else the username, else the email. */
export function personName(person: Pick<Person, 'displayName' | 'username' | 'email'>): string {
  return person.displayName || person.username || person.email || '';
}
