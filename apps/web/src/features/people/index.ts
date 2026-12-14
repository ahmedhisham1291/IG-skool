// People: everyone with an account, one person's page with their family, and what an admin may
// change (invite a teacher, deactivate, resend an invite, reset a second step). Admins
// only. Server-side exports (queries, actions) are for route files; screens take data and
// actions as props, so the gallery can show them with mocks.

export { inviteTeacher, resendInvite, resetTwoStep, setDeactivated } from './api/actions';
export { getPerson, listPeople } from './api/queries';
export type { PeopleActions } from './model/actions';
export { parsePeopleFilters, type PeopleFilters } from './model/filters';
export type { Person, PersonDetail, PeopleState } from './model/types';
export { PeopleScreen } from './screens/people-screen';
export { PersonNotFound, PersonScreen } from './screens/person-screen';
export { peopleGallery } from './screens/gallery';
