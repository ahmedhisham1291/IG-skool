// The server actions the person page calls, passed in as props so the gallery and the tests can
// use stand-ins.

import type { ActionResult } from '@/lib/results';
import type { InviteTeacherInput, PersonIdInput, SetDeactivatedInput } from './schemas';

export interface PeopleActions {
  setDeactivated: (input: SetDeactivatedInput) => Promise<ActionResult>;
  resendInvite: (input: PersonIdInput) => Promise<ActionResult>;
  resetTwoStep: (input: PersonIdInput) => Promise<ActionResult>;
}

/** "Invite a teacher" on the People screen (review E-5). */
export type InviteTeacherAction = (
  input: InviteTeacherInput,
) => Promise<ActionResult<{ userId: string }>>;
