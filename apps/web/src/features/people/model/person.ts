// What an admin may do with a person, worked out once for the page and its tests. The server
// refuses the same things (SQL functions and Edge Functions); this only decides what is shown.

import type { Person } from './types';

export interface PersonActions {
  deactivate: boolean;
  reactivate: boolean;
  /** A disabled parent who asked by email: the family is deleted for them. */
  deleteFamily: boolean;
  resendInvite: boolean;
  resetTwoStep: boolean;
  /** A child: a one-time code to sign in with. */
  signInCode: boolean;
  /** A child: made Pro by an admin, or that taken back. */
  setPro: boolean;
  /** A child of the admin's own account, whose device and account the admin looks after. */
  ownChild: boolean;
}

export type PersonStatus = 'active' | 'deactivated' | 'withParent' | 'invited';

export function personStatus(person: Person): PersonStatus {
  if (person.deactivatedAt) return 'deactivated';
  if (person.parentDisabled) return 'withParent';
  if (person.invitePending) return 'invited';
  return 'active';
}

/** What the panel can offer now: teachers and the website for parents have their own switches. */
export interface PeopleSwitches {
  teachersOn?: boolean;
  parentWebOn?: boolean;
}

export function personActions(
  person: Person,
  viewerId: string,
  { teachersOn = false, parentWebOn = false }: PeopleSwitches = {},
): PersonActions {
  const self = person.id === viewerId;
  const active = !person.deactivatedAt;
  const kid = person.role === 'kid';
  const invitable =
    (person.role === 'teacher' && teachersOn) || (person.role === 'parent' && parentWebOn);
  return {
    // The server refuses an admin as the target (docs/adr/0129).
    deactivate: person.role !== 'admin' && active,
    reactivate: !self && !active,
    deleteFamily: person.role === 'parent' && !active,
    resendInvite: invitable && active && person.invitePending && !!person.email,
    resetTwoStep: active && !self && !kid && person.secondSteps.length > 0,
    signInCode: kid && active && !person.parentDisabled,
    setPro: kid,
    ownChild: kid && person.parentId === viewerId,
  };
}

/** The name to show: the first name or display name, else the username, else the email. */
export function personName(person: Pick<Person, 'displayName' | 'username' | 'email'>): string {
  return person.displayName || person.username || person.email || '';
}
