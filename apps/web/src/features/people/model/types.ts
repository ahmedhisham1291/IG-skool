// A person as the admin's people pages show them.

import type { Role } from '@ig-skool/shared';

/** The published guardian consent (`consent.guardian`). */
export interface GuardianConsentText {
  version: string;
  text: string;
}

export type SecondStep = 'totp' | 'phone';

/** What an admin did to an account: who, when and why, from the audit log. */
export interface AdminRecord {
  by: string;
  at: string;
  reason: string | null;
}

/** What opens a child's Pro lessons now; null for an adult. */
export type ChildAccessKind = 'grant' | 'pro' | 'trial' | 'none';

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
  access: ChildAccessKind | null;
  /** Null: no end. */
  accessEndsAt: string | null;
  /** The family pays for this child. */
  paid: boolean;
  /** A child who is stopped because the parent's account is disabled. */
  parentDisabled: boolean;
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
  /** The record of the Pro this child has from an admin. */
  grant?: AdminRecord | null;
  /** Who disabled this account, when and why. */
  disabled?: AdminRecord | null;
  /** `app_settings.free_period`: every lesson is open to everyone now, so Pro shows no effect. */
  freePeriod?: boolean;
  person: Person;
  family: Family | null;
}

export type PeopleState =
  { kind: 'ready'; page: PeoplePage } | { kind: 'loading' } | { kind: 'error' };
