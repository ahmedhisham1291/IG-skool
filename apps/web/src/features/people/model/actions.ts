// The server actions the people pages call, passed in as props so the gallery and the tests can
// use stand-ins.

import type { ActionResult } from '@/lib/results';
import type {
  AddChildInput,
  ChildIdInput,
  InvitePersonInput,
  PersonIdInput,
  SetDeactivatedInput,
  SetProInput,
} from './schemas';

/** A sign-in code, answered once and kept nowhere. */
export interface ChildCode {
  code: string;
  expiresAt: string;
}

export type AddChildAction = (input: AddChildInput) => Promise<ActionResult>;

export type SetProAction = (input: SetProInput) => Promise<ActionResult>;

export interface PeopleActions {
  setDeactivated: (input: SetDeactivatedInput) => Promise<ActionResult>;
  resendInvite: (input: PersonIdInput) => Promise<ActionResult>;
  resetTwoStep: (input: PersonIdInput) => Promise<ActionResult>;
  deleteFamily: (input: PersonIdInput) => Promise<ActionResult>;
  addChild: AddChildAction;
  setPro: SetProAction;
  makeChildCode: (input: ChildIdInput) => Promise<ActionResult<ChildCode>>;
  signOutChild: (input: ChildIdInput) => Promise<ActionResult>;
  deleteChild: (input: ChildIdInput) => Promise<ActionResult>;
}

/** "Invite a teacher" (review E-5) and "Invite a parent" on the People screen. */
export type InvitePersonAction = (
  input: InvitePersonInput,
) => Promise<ActionResult<{ userId: string }>>;
