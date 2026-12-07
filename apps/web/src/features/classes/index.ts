// Classes (W15): the admin's class pages (create, teacher, members) and the teacher's dashboard
// (classes, the class table with averages and CSV export, a kid's detail, attempt review).
// Server-side exports (reads, actions, the export) are for route files; screens take data and
// actions as props, so the gallery can show them with mocks.

export {
  addMember,
  createClass,
  deleteClass,
  findKids,
  removeMember,
  updateClass,
} from './api/actions';
export { getClassForAdmin, getClassFormOptions, listClassesForAdmin } from './api/admin';
export { exportClassCsv } from './api/export';
export {
  getAttemptReview,
  getClassProgress,
  getClassRoster,
  getKidDetail,
  listTeacherClasses,
} from './api/progress';
export { TEACHING_ROLES, featureOn, staffClient, type StaffClient } from './api/client';
export { CLASS_ROUTES } from './model/routes';
export { kidLabel } from './model/names';
export type {
  AdminClassDetail,
  ClassAdminActions,
  ClassInfo,
  ClassListItem,
  ClassProgress,
  KidDetail,
  KidMatch,
  Member,
  Option,
  TeacherClassCard,
} from './model/types';
export { AdminClassScreen } from './screens/admin-class-screen';
export { AdminClassesScreen, type AdminClassesState } from './screens/admin-classes-screen';
export { AttemptReviewScreen } from './screens/attempt-review-screen';
export { ClassNotFound, ClassSkeleton } from './screens/class-states';
export { ClassScreen } from './screens/class-screen';
export { KidScreen } from './screens/kid-screen';
export { TeacherClassesScreen, type TeacherClassesState } from './screens/teacher-classes-screen';
