// The server actions the person page calls, passed in as props so the gallery and the tests can
// use stand-ins.

import type { ActionResult } from '@/lib/action-result';
import type { PersonIdInput, ResetPasswordInput, SetDeactivatedInput } from './schemas';

export interface PeopleActions {
  setDeactivated: (input: SetDeactivatedInput) => Promise<ActionResult>;
  resendInvite: (input: PersonIdInput) => Promise<ActionResult>;
  resetKidPassword: (input: ResetPasswordInput) => Promise<ActionResult>;
  resetTwoStep: (input: PersonIdInput) => Promise<ActionResult>;
}
