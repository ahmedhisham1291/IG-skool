// People: everyone with an account, one person's page with their family, and what an admin may
// change (invite a parent or a teacher, add a child, make a sign-in code, disable an account, resend an invite, reset a second step). Admins
// only. Server-side exports (queries, actions) are for route files; screens take data and
// actions as props, so the gallery can show them with mocks.

export {
  deleteFamily,
  inviteTeacher,
  resendInvite,
  resetTwoStep,
  setDeactivated,
} from './api/actions';
export {
  addChild,
  deleteChild,
  inviteParent,
  makeChildCode,
  setPro,
  signOutChild,
} from './api/family-actions';
export { getGuardianConsent, getPerson, listPeople } from './api/queries';
export type { PeopleActions } from './model/actions';
export { parsePeopleFilters, type PeopleFilters } from './model/filters';
export type { Person, PersonDetail, PeopleState } from './model/types';
export { PeopleScreen } from './screens/people-screen';
export { PersonNotFound, PersonScreen } from './screens/person-screen';
export { peopleGallery } from './screens/gallery';
