// A person as the admin's people pages show them.

import type { Role } from '@ig-skool/shared';

/** The published guardian consent (`consent.guardian`). */
export interface GuardianConsentText {
  version: string;
  text: string;
}

export type SecondStep = 'totp' | 'phone';

export interface Person {
  id: string;
  role: Role;
  displayName: string;
  /** Kids only. */
  username: string | null;
  parentId: string | null;
  parentName: string | null;
  deactivatedAt: string | null;
  createdAt: string;
  /** Adults only; a kid's internal address is never read. */
  email: string | null;
  lastSignInAt: string | null;
  /** Invited and has not signed in yet. */
  invitePending: boolean;
  secondSteps: SecondStep[];
  kidCount: number;
}

export interface PeoplePage {
  rows: Person[];
  total: number;
}

/** A parent with their kids, for the family part of a person's page. */
export interface Family {
  parent: Person | null;
  kids: Person[];
}

export interface PersonDetail {
  person: Person;
  family: Family | null;
}

export type PeopleState =
  { kind: 'ready'; page: PeoplePage } | { kind: 'loading' } | { kind: 'error'; code?: string };
